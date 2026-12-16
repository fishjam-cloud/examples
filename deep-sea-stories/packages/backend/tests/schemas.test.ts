import assert from 'node:assert';
import { describe, test } from 'node:test';
import { PLAYER_NAME_MAX_LENGTH } from '@deep-sea-stories/common';
import { createPeerInputSchema } from '../src/schemas.js';

describe('Player names', () => {
	const join = (name: string) =>
		createPeerInputSchema.safeParse({ roomId: 'room', name });

	test('a name is trimmed, and can be up to the limit', () => {
		const longest = 'a'.repeat(PLAYER_NAME_MAX_LENGTH);
		assert.strictEqual(join('  Ala ').data?.name, 'Ala');
		assert.strictEqual(join(longest).data?.name, longest);
	});

	test('an empty or too long name cannot join', () => {
		for (const name of ['', '   ', 'a'.repeat(PLAYER_NAME_MAX_LENGTH + 1)]) {
			assert(!join(name).success, name);
		}
	});
});
