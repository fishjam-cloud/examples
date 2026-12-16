import assert from 'node:assert';
import { describe, test } from 'node:test';
import { PLAYER_NAME_MAX_LENGTH } from '@deep-sea-stories/common';
import {
	createPeerInputSchema,
	postMessageInputSchema,
} from '../src/schemas.js';

describe('Player names', () => {
	const join = (name: string) =>
		createPeerInputSchema.safeParse({ roomId: 'room', name });

	test('a player who joins can write under the same name', () => {
		for (const name of ['Ala', '  Ala ', 'a'.repeat(PLAYER_NAME_MAX_LENGTH)]) {
			const joined = join(name);
			assert(joined.success, name);
			const posted = postMessageInputSchema.parse({
				roomId: 'room',
				userName: joined.data.name,
				text: 'Hello',
			});
			assert.strictEqual(posted.userName, joined.data.name);
		}
	});

	test('a name that could not write cannot join', () => {
		for (const name of ['', '   ', 'a'.repeat(PLAYER_NAME_MAX_LENGTH + 1)]) {
			assert(!join(name).success, name);
		}
	});
});
