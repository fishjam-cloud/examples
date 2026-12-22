import assert from 'node:assert';
import { describe, test } from 'node:test';
import type { LiveEvent, RoomEvent } from '@deep-sea-stories/common';
import type {
	FishjamAgent,
	PeerId,
	RoomId,
} from '@fishjam-cloud/js-server-sdk';
import VAD from 'node-vad';
import type {
	SpeechCallbacks,
	VoiceAgentSession,
} from '../src/agent/session.js';
import { AudioStreamingOrchestrator } from '../src/service/audio-streaming-orchestrator.js';
import type { NotifierService } from '../src/service/notifier.js';

const ala = 'ala' as PeerId;
const ola = 'ola' as PeerId;

// An orchestrator whose voice detector, agent and room are the test's own.
const setUp = (t: { mock: typeof import('node:test').mock }) => {
	const detectors: NodeJS.EventEmitter[] = [];
	const createStream = VAD.createStream;
	t.mock.method(VAD, 'createStream', () => {
		const stream = createStream();
		detectors.push(stream);
		return stream;
	});

	const sent: string[] = [];
	const live: LiveEvent[] = [];
	// The players' messages: whose they are, and what they say.
	const messages: [string | null, string, string][] = [];
	let speech: SpeechCallbacks | undefined;
	const orchestrator = new AudioStreamingOrchestrator(
		{
			sendAudio: (audio: Buffer) => sent.push(audio.toString()),
			ask: () => {},
			close: async () => {},
			registerSpeechCallbacks: (callbacks: SpeechCallbacks) => {
				speech = callbacks;
			},
			registerInterruptionCallback: () => {},
			registerAgentAudioCallback: () => {},
		} as unknown as VoiceAgentSession,
		{
			createTrack: () => ({ id: 'track' }),
			deleteTrack: () => {},
			on: () => {},
			removeAllListeners: () => {},
		} as unknown as FishjamAgent,
		{
			emitLive: (_: RoomId, event: LiveEvent) => live.push(event),
			emitNotification: (_: RoomId, event: RoomEvent) => {
				if (event.type !== 'playerMessage') return;
				messages.push([event.peerId, event.name, event.text]);
			},
		} as unknown as NotifierService,
		'room' as RoomId,
		(peerId) => (peerId === ala ? 'Ala' : 'Ola'),
	);
	orchestrator.addPeer(ala);
	orchestrator.addPeer(ola);

	const says = (words: string, heard: boolean, peer = ala) =>
		detectors[peer === ala ? 0 : 1].emit('data', {
			speech: { state: heard, end: heard, duration: 0 },
			audioData: Buffer.from(words),
		});
	return { orchestrator, says, sent, live, messages, speech: () => speech };
};

describe('AudioStreamingOrchestrator', () => {
	test('a question is sent with what came just before it was heard', (t) => {
		const { says, sent } = setUp(t as never);

		says('was ', false);
		says('it night?', true);

		assert.deepStrictEqual(sent, ['was ', 'it night?']);
	});

	test('what is said around a deafened Storyteller is never sent', (t) => {
		const { orchestrator, says, sent } = setUp(t as never);

		says('before ', false);
		orchestrator.setMuted(true);
		says('a secret ', false);
		says('a loud secret ', true);
		orchestrator.setMuted(false);
		says('was it night?', true);

		assert.deepStrictEqual(sent, ['was it night?']);
	});

	test('what came before a break in the audio is not sent after it', (t) => {
		t.mock.timers.enable({ apis: ['Date'] });
		const { says, sent } = setUp(t as never);

		says('was it ', true);
		// Ola talks over Ala, and is not heard, then mutes the microphone.
		says('an aside ', true, ola);
		says('night?', false);
		t.mock.timers.tick(60_000);
		says('was he alone?', true, ola);

		assert.deepStrictEqual(sent, ['was it ', 'night?', 'was he alone?']);
	});

	test('words are of the player who said them, whoever is heard by then', (t) => {
		t.mock.timers.enable({ apis: ['Date'] });
		const { says, messages, speech } = setUp(t as never);
		const tick = (ms: number) => t.mock.timers.tick(ms);
		const transcribed = (text: string) => {
			speech()?.onPlayerSpeech(text, false);
			speech()?.onPlayerSpeech(text, true);
		};
		const pause = '.';

		// Ola is heard as soon as Ala's turn is over. The transcript of what Ala
		// said comes just after that, and of what Ola says, later.
		says('was it night?', true);
		tick(800);
		says(pause, false);
		says('was he alone?', true, ola);
		tick(200);
		transcribed('Was it night?');
		tick(900);
		transcribed('Was he alone?');
		says(pause, false, ola);

		// Ala's transcript comes at once this time, and then Ola asks.
		says('was it dark?', true);
		tick(500);
		transcribed('Was it dark?');
		tick(300);
		says(pause, false);
		says('why?', true, ola);
		tick(600);
		transcribed('Why?');
		says(pause, false, ola);

		// Ala only coughs: there is no transcript.
		says('khm', true);
		tick(800);
		says(pause, false);
		says('was he a sailor?', true, ola);
		tick(1500);
		transcribed('Was he a sailor?');

		assert.deepStrictEqual(messages, [
			[ala, 'Ala', 'Was it night?'],
			[ola, 'Ola', 'Was he alone?'],
			[ala, 'Ala', 'Was it dark?'],
			[ola, 'Ola', 'Why?'],
			[ola, 'Ola', 'Was he a sailor?'],
		]);
	});

	test('a question asked while the Storyteller thinks gets its own time', (t) => {
		t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
		const { orchestrator, live } = setUp(t as never);
		const states = () =>
			live.flatMap((event) =>
				event.type === 'storytellerState' ? [event.state] : [],
			);

		orchestrator.askStoryteller('Ala', 'Was it night?');
		t.mock.timers.tick(4000);
		orchestrator.askStoryteller('Ola', 'Was he alone?');
		t.mock.timers.tick(4000);
		assert.deepStrictEqual(states(), ['thinking']);

		t.mock.timers.tick(1000);
		assert.deepStrictEqual(states(), ['thinking', 'listening']);
	});

	test('after the game the Storyteller is neither thinking nor speaking', async (t) => {
		const { orchestrator, live, speech } = setUp(t as never);

		speech()?.onAgentSpeaking(true);
		await orchestrator.shutdown();

		const states = live.flatMap((event) =>
			event.type === 'storytellerState' ? [event.state] : [],
		);
		assert.deepStrictEqual(states, ['speaking', 'listening']);
	});
});
