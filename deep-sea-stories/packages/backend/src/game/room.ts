import {
	DEFAULT_NARRATOR,
	GAME_TIME_LIMIT_SECONDS,
	type Narrator,
	ROOM_PLAYERS_LIMIT,
} from '@deep-sea-stories/common';
import {
	type FishjamClient,
	type Peer,
	type PeerId,
	PeerNotFoundException,
	type RoomId,
} from '@fishjam-cloud/js-server-sdk';
import type { VoiceAgentApi } from '../agent/api.js';
import { GeminiApi } from '../agent/gemini/api.js';
import { FISHJAM_AGENT_OPTIONS, GEMINI_CLIENT_OPTIONS } from '../config.js';
import { GameRoomFullError, PlayerNotFoundError } from '../domain/errors.js';
import { AudioStreamingOrchestrator } from '../service/audio-streaming-orchestrator.js';
import type { NotifierService } from '../service/notifier.js';
import type { Story } from '../types.js';
import { FactLog } from './facts.js';
import { GameSession } from './session.js';

type Player = {
	name: string;
	// What the player joined with, known to no one else.
	token: string;
};

export class GameRoom {
	private fishjamClient: FishjamClient;
	private notifierService: NotifierService;
	private roomId: RoomId;
	private story?: Story;
	private narrator: Narrator = DEFAULT_NARRATOR;
	private players: Map<PeerId, Player>;
	private gameStarted: boolean = false;
	private gameSession: GameSession | null = null;
	private factLog: FactLog | null = null;
	private voiceAgentApi: VoiceAgentApi;
	private gameTimeoutId: NodeJS.Timeout | null = null;

	constructor(
		fishjamClient: FishjamClient,
		notifierService: NotifierService,
		roomId: RoomId,
	) {
		this.fishjamClient = fishjamClient;
		this.notifierService = notifierService;
		this.roomId = roomId;
		this.story = undefined;
		this.players = new Map();

		this.voiceAgentApi = new GeminiApi(GEMINI_CLIENT_OPTIONS);
	}

	getStory(): Story | undefined {
		return this.story;
	}

	setStory(story: Story | undefined, narrator: Narrator = DEFAULT_NARRATOR) {
		this.story = story;
		this.narrator = narrator;
	}

	getGameSession() {
		return this.gameSession ?? undefined;
	}

	async addPlayer(name: string): Promise<{ peer: Peer; peerToken: string }> {
		const roomPlayersCount = await this.getAndReconcilePlayersCount();
		if (roomPlayersCount >= ROOM_PLAYERS_LIMIT) {
			throw new GameRoomFullError();
		}
		const { peer, peerToken } = await this.fishjamClient.createPeer(
			this.roomId,
		);

		this.players.set(peer.id, { name, token: peerToken });

		this.connectPlayer(peer.id);

		return { peer, peerToken };
	}

	async removePlayer(peerId: PeerId): Promise<string | null> {
		const player = this.players.get(peerId);
		this.players.delete(peerId);

		if (this.gameSession) {
			this.gameSession.removePlayer(peerId);
		}

		try {
			await this.fishjamClient.deletePeer(this.roomId, peerId);
		} catch (e) {
			if (!(e instanceof PeerNotFoundException)) {
				throw e;
			}
		}

		console.log('Player %s removed from game room %s', peerId, this.roomId);

		if (this.players.size === 0) {
			await this.stopGame();
		}

		return player?.name ?? null;
	}

	connectPlayer(peerId: PeerId) {
		const player = this.players.get(peerId);
		if (!player) return null;

		this.gameSession?.addPlayer(peerId);

		return player.name;
	}

	getPlayerName(peerId: PeerId): string | undefined {
		return this.players.get(peerId)?.name;
	}

	// A message typed in the Logbook. While a game runs and the Storyteller
	// listens, it is a question for the Storyteller; otherwise (no game, or
	// the Storyteller deafened) it is for the crew only.
	postMessage(peerToken: string, text: string) {
		const writer = [...this.players].find(
			([, player]) => player.token === peerToken,
		);
		if (!writer) throw new PlayerNotFoundError();
		const [peerId, { name }] = writer;

		const session = this.gameSession;
		const toStoryteller = session !== null && !session.isAiAgentMut();

		this.notifierService.emitNotification(this.roomId, {
			type: 'playerMessage',
			peerId,
			name,
			text,
			via: toStoryteller ? 'text' : 'crew',
			timestamp: Date.now(),
		});
		if (toStoryteller) session.askStoryteller(name, text);

		return { toStoryteller };
	}

	async startGame() {
		if (!this.story) {
			console.warn(
				'Attempted to start game without selected story for room %s',
				this.roomId,
			);
			return;
		}

		if (this.gameStarted) {
			console.log(`Game is already starting or active for room ${this.roomId}`);
			return;
		}

		this.gameStarted = true;

		const voiceAgentSession = await this.voiceAgentApi.createAgentSession({
			story: this.story,
			narrator: this.narrator,
			onEndGame: () => this.stopGame(true),
			gameTimeLimitSeconds: GAME_TIME_LIMIT_SECONDS,
			onReadyForPlayerInput: () => {
				this.gameSession?.setAiAgentMuted(false);
			},
		});

		const { agent: fishjamAgent, agentId: fishjamAgentId } =
			await this.createFishjamAgent();

		const factLog = new FactLog(
			this.story,
			this.voiceAgentApi.createFactWriter(),
			(fact, verdict) =>
				this.notifierService.emitNotification(this.roomId, {
					type: 'factLearned',
					fact,
					verdict,
					timestamp: Date.now(),
				}),
		);
		this.factLog = factLog;

		const audioOrchestrator = new AudioStreamingOrchestrator(
			voiceAgentSession,
			fishjamAgent,
			this.notifierService,
			this.roomId,
			(peerId) => this.getPlayerName(peerId),
			(asked, answer) => factLog.answered(asked, answer),
		);

		this.gameSession = new GameSession(
			this.roomId,
			fishjamAgentId,
			this.story,
			audioOrchestrator,
			this.notifierService,
		);

		this.gameSession.setAiAgentMuted(true);

		console.log(
			`Starting game for ${this.players.size} players in room ${this.roomId}`,
		);

		console.log(`Creating shared AI session for room ${this.roomId}`);

		await this.gameSession.startGame();

		const promises = Array.from(this.players.keys()).map((peerId) =>
			this.gameSession?.addPlayer(peerId),
		);

		await Promise.all(promises);

		this.notifierService.emitNotification(this.roomId, {
			type: 'gameStarted' as const,
			timestamp: Date.now(),
		});
		this.gameTimeoutId = setTimeout(async () => {
			console.log(`⏰ Game time limit reached for room ${this.roomId}`);
			try {
				await this.gameSession?.announceTimeExpired();
				await this.stopGame(true);
			} catch (e) {
				console.error('Error announcing time expired:', e);
			}
		}, GAME_TIME_LIMIT_SECONDS * 1000);
	}

	async stopGame(wait: boolean = false) {
		if (!this.gameSession) return;

		const gameSession = this.gameSession;
		this.gameSession = null;
		this.factLog?.close();
		this.factLog = null;

		console.log('Stopping game room %s', this.roomId);
		if (this.gameTimeoutId) {
			clearTimeout(this.gameTimeoutId);
			this.gameTimeoutId = null;
		}

		try {
			await gameSession.stopGame(wait);

			this.notifierService.emitNotification(this.roomId, {
				type: 'gameEnded' as const,
				timestamp: Date.now(),
			});

			await this.fishjamClient.deletePeer(this.roomId, gameSession.agentId);
		} catch (e) {
			if (!(e instanceof PeerNotFoundException)) throw e;
		} finally {
			this.story = undefined;
			this.gameStarted = false;

			console.log(`Stopped game for room ${this.roomId}`);
		}
	}

	private async createFishjamAgent() {
		const { agent, peer } = await this.fishjamClient.createAgent(
			this.roomId,
			FISHJAM_AGENT_OPTIONS,
			{
				onError: (event: Event) => {
					console.log(
						`Fishjam Agent for room: ${this.roomId} encountered an error event:`,
						event,
					);
				},
			},
		);

		await new Promise((resolve) => setTimeout(resolve, 500));
		return { agent, agentId: peer.id };
	}

	private async getAndReconcilePlayersCount(): Promise<number> {
		try {
			const room = await this.fishjamClient.getRoom(this.roomId);
			const webrtcPlayers = room.peers.filter((peer) => peer.type === 'webrtc');
			this.reconcilePlayersCount(webrtcPlayers);
			return webrtcPlayers.length;
		} catch (e) {
			console.error(`Error fetching room info for room ${this.roomId}:`, e);
			return this.players.size;
		}
	}

	private async reconcilePlayersCount(webrtcPlayers: Peer[]) {
		try {
			if (webrtcPlayers.length === this.players.size) {
				return;
			}
			console.warn(
				`Discrepancy in player count for room ${this.roomId}: Fishjam reports ${webrtcPlayers.length}, local state has ${this.players.size}. This most probably means some peerDisconnected events were missed.`,
			);
			const webrtcPeerIds = new Set(webrtcPlayers.map((p) => p.id));
			for (const localPeerId of this.players.keys()) {
				if (!webrtcPeerIds.has(localPeerId)) {
					console.log(
						`Reconciling: removing peer ${localPeerId} from local state of room ${this.roomId}`,
					);
					this.players.delete(localPeerId);
					this.gameSession?.removePlayer(localPeerId);
				}
			}
			for (const fishjamPeer of webrtcPlayers) {
				if (!this.players.has(fishjamPeer.id)) {
					await this.fishjamClient.deletePeer(this.roomId, fishjamPeer.id);
					console.log(
						`Reconciling: removing unknown peer ${fishjamPeer.id} from Fishjam room ${this.roomId}`,
					);
				}
			}
		} catch (e) {
			console.error(
				`Error reconciling players count for room ${this.roomId}:`,
				e,
			);
		}
	}
}
