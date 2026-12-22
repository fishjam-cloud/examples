import { EventEmitter } from 'node:events';
import type { LiveEvent, RoomEvent } from '@deep-sea-stories/common';
import { FishjamWSNotifier, type RoomId } from '@fishjam-cloud/js-server-sdk';
import { roomService } from './room.js';

// Whom the Storyteller hears and what it does: the latest event of each.
type LiveState = {
	[Type in 'VAD' | 'storytellerState']?: Extract<LiveEvent, { type: Type }>;
};

export class NotifierService extends EventEmitter {
	private fishjamNotifier: FishjamWSNotifier | null = null;
	private eventHistories: Map<string, Array<{ id: number; event: RoomEvent }>> =
		new Map();
	private nextEventIdPerRoom: Map<RoomId, number> = new Map();
	private liveStates: Map<RoomId, LiveState> = new Map();
	// A long game is a few hundred messages; live events are not kept.
	private readonly MAX_HISTORY = 500;

	constructor(fishjamId: string, managementToken: string) {
		super();
		// Every open subscription listens here: a few per player, in every room.
		this.setMaxListeners(1000);

		this.fishjamNotifier = new FishjamWSNotifier(
			{
				fishjamId,
				managementToken,
			},
			(msg) => {
				console.log(`FishjamWSNotifier got error: ${msg}`);
			},
			(code, reason) => {
				console.log(
					`FishjamWSNotifier closed with code: ${code}, reason: ${reason}`,
				);
			},
		);

		this.setupEventHandlers();
	}

	// An event the room keeps: a page that joins later replays it.
	emitNotification(roomId: RoomId, event: RoomEvent) {
		const eventId = this.nextEventIdPerRoom.get(roomId) || 1;
		this.nextEventIdPerRoom.set(roomId, eventId + 1);

		const history = this.eventHistories.get(roomId) || [];
		history.push({ id: eventId, event });
		if (history.length > this.MAX_HISTORY) {
			history.shift();
		}
		this.eventHistories.set(roomId, history);

		console.log(`[NotifierService] Emitting notification #${eventId}:`, event);
		this.emit('notification', roomId, event, eventId);
	}

	// An event of the moment (who is talking, words as they are spoken): sent to
	// whoever is connected now, without an id, and not kept, but for the latest
	// state (see getLiveState).
	emitLive(roomId: RoomId, event: LiveEvent) {
		if (event.type !== 'caption') {
			this.liveStates.set(roomId, {
				...this.liveStates.get(roomId),
				[event.type]: event,
			});
		}
		this.emit('notification', roomId, event, null);
	}

	// What a page that joins or reconnects has to know about this moment.
	getLiveState(roomId: RoomId): LiveEvent[] {
		return Object.values(this.liveStates.get(roomId) ?? {});
	}

	getEventHistory(
		roomId: string,
		since?: number,
	): Array<{ id: number; event: RoomEvent }> {
		const history = this.eventHistories.get(roomId) || [];
		if (since === undefined) {
			return [...history];
		}
		return history.filter((item) => item.id > since);
	}

	private setupEventHandlers() {
		if (!this.fishjamNotifier) return;

		this.fishjamNotifier.on('peerConnected', async (msg) => {
			console.log(
				`Peer connected: ${msg.peerId} (type: ${msg.peerType}) in room ${msg.roomId}`,
			);
			this.emit('peerConnected', { roomId: msg.roomId, peerId: msg.peerId });

			const gameRoom = roomService.getGameRoom(msg.roomId);
			if (!gameRoom) {
				console.warn(
					`No game session found for room ${msg.roomId} when peer ${msg.peerId} connected.`,
				);
				return;
			}

			const playerName = gameRoom.connectPlayer(msg.peerId);
			if (!playerName) return;

			console.log(
				`Attempting to start game for newly connected peer ${msg.peerId}...`,
			);

			const playerJoinedEvent = {
				type: 'playerJoined' as const,
				name: playerName,
				timestamp: Date.now(),
			};
			this.emitNotification(msg.roomId, playerJoinedEvent);
		});

		this.fishjamNotifier.on('peerDisconnected', async (msg) => {
			console.log(`Peer disconnected: ${msg.peerId} from room ${msg.roomId}`);

			const gameRoom = roomService.getGameRoom(msg.roomId);

			if (!gameRoom) {
				console.warn('No game room with id %s', msg.roomId);
				return;
			}

			const playerName = await gameRoom.removePlayer(msg.peerId);
			if (!playerName) return;

			const playerLeftEvent = {
				type: 'playerLeft' as const,
				name: playerName,
				timestamp: Date.now(),
			};
			this.emitNotification(msg.roomId, playerLeftEvent);
		});
	}
}
