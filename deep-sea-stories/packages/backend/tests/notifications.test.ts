import assert from 'node:assert';
import { after, describe, test } from 'node:test';
import type { AgentEvent } from '@deep-sea-stories/common';
import type { RoomId } from '@fishjam-cloud/js-server-sdk';
import { Notifications } from '../src/controllers/notifications.js';
import { NotifierService } from '../src/service/notifier.js';
import { router } from '../src/trpc.js';

const room = 'room' as RoomId;
const other = 'other' as RoomId;
const controllers: AbortController[] = [];

// A page's subscription: next() is the type of the next event it gets, with
// the id of a kept one.
const subscribe = async (notifier: NotifierService, lastEventId?: string) => {
	const controller = new AbortController();
	controllers.push(controller);
	const events = await router({ Notifications })
		.createCaller({ notifierService: notifier } as never, {
			signal: controller.signal,
		})
		.Notifications({ roomId: room, lastEventId });
	const iterator = events[Symbol.asyncIterator]();
	return async () => {
		const { value } = await iterator.next();
		if (!Array.isArray(value)) return value as AgentEvent;
		return { id: value[0], ...(value[1] as AgentEvent) };
	};
};

describe('Notifications', () => {
	const notifier = new NotifierService('http://127.0.0.1:9', 'token');
	const speaking = {
		type: 'storytellerState' as const,
		state: 'speaking' as const,
		timestamp: 1,
	};
	after(() => {
		for (const controller of controllers) controller.abort();
	});

	test('a page that reconnects gets the latest state, not the events it missed', async () => {
		notifier.emitNotification(room, { type: 'gameStarted', timestamp: 1 });
		notifier.emitLive(room, { type: 'VAD', peerId: 'ala', timestamp: 2 });
		notifier.emitLive(room, speaking);
		notifier.emitLive(other, { type: 'VAD', peerId: 'ola', timestamp: 3 });
		notifier.emitLive(room, {
			type: 'caption',
			id: 'c',
			speaker: 'storyteller',
			text: 'Yes',
			timestamp: 4,
		});
		notifier.emitLive(room, { type: 'VAD', peerId: null, timestamp: 5 });

		const next = await subscribe(notifier, '1');
		assert.deepStrictEqual(await next(), {
			type: 'VAD',
			peerId: null,
			timestamp: 5,
		});
		assert.deepStrictEqual(await next(), speaking);
	});

	test('what happens while the history is being sent is not lost', async () => {
		const next = await subscribe(notifier);
		assert.strictEqual((await next()).type, 'gameStarted');

		// The page has only the first event so far.
		notifier.emitNotification(room, { type: 'gameEnded', timestamp: 6 });

		assert.strictEqual((await next()).type, 'VAD');
		assert.strictEqual((await next()).type, 'storytellerState');
		assert.deepStrictEqual(await next(), {
			id: '2',
			type: 'gameEnded',
			timestamp: 6,
		});
	});
});
