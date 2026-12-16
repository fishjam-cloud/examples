import assert from 'node:assert';
import { describe, test } from 'node:test';
import type { RoomEvent } from '@deep-sea-stories/common';
import type { FishjamClient, RoomId } from '@fishjam-cloud/js-server-sdk';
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
				return { peer, peerToken: `token of ${peer.id}` };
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
		const first = await room.addPlayer('Alex');
		const second = await room.addPlayer('Alex');

		room.postMessage(first.peerToken, 'Hello');
		room.postMessage(second.peerToken, 'Hi');

		assert.notStrictEqual(first.peer.id, second.peer.id);
		assert.deepStrictEqual(
			events.map((event) =>
				event.type === 'playerMessage'
					? [event.peerId, event.name, event.text]
					: [event.type],
			),
			[
				[first.peer.id, 'Alex', 'Hello'],
				[second.peer.id, 'Alex', 'Hi'],
			],
		);
	});

	test('only a player can write, and only as themselves', async () => {
		const { room, events } = setUp();
		const { peer } = await room.addPlayer('Alex');

		// The whole room knows a player's peer id, but not their token.
		for (const token of [peer.id, 'someone', '']) {
			assert.throws(
				() => room.postMessage(token, 'Hello'),
				PlayerNotFoundError,
			);
		}
		assert.deepStrictEqual(events, []);
	});
});
