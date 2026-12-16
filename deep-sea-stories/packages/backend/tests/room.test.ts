import assert from 'node:assert';
import { describe, test } from 'node:test';
import type { RoomEvent } from '@deep-sea-stories/common';
import type {
	FishjamClient,
	PeerId,
	RoomId,
} from '@fishjam-cloud/js-server-sdk';
import { PlayerNotFoundError } from '../src/domain/errors.js';
import { GameRoom } from '../src/game/room.js';
import type { NotifierService } from '../src/service/notifier.js';

// A room whose Fishjam and notifier are the test's own.
const setUp = () => {
	const peers: { id: string; type: string }[] = [];
	const events: RoomEvent[] = [];
	const room = new GameRoom(
		{
			getRoom: async () => ({ peers: [...peers] }),
			createPeer: async () => {
				const peer = { id: `peer-${peers.length + 1}`, type: 'webrtc' };
				peers.push(peer);
				return { peer, peerToken: 'token' };
			},
		} as unknown as FishjamClient,
		{
			emitNotification: (_: RoomId, event: RoomEvent) => events.push(event),
		} as unknown as NotifierService,
		'room' as RoomId,
	);
	return { room, events };
};

describe('GameRoom', () => {
	test('the messages of two players with one name can be told apart', async () => {
		const { room, events } = setUp();
		const { peer: first } = await room.addPlayer('Alex');
		const { peer: second } = await room.addPlayer('Alex');

		room.postMessage(first.id, 'Hello');
		room.postMessage(second.id, 'Hi');

		assert.notStrictEqual(first.id, second.id);
		assert.deepStrictEqual(
			events.map((event) =>
				event.type === 'playerMessage'
					? [event.peerId, event.name, event.text]
					: [event.type],
			),
			[
				[first.id, 'Alex', 'Hello'],
				[second.id, 'Alex', 'Hi'],
			],
		);
	});

	test('only a player of the room can write', async () => {
		const { room, events } = setUp();
		await room.addPlayer('Alex');

		assert.throws(
			() => room.postMessage('someone' as PeerId, 'Hello'),
			PlayerNotFoundError,
		);
		assert.deepStrictEqual(events, []);
	});
});
