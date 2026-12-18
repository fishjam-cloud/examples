import {
	DEFAULT_NARRATOR,
	LANGUAGES,
	MESSAGE_MAX_LENGTH,
	NARRATORS,
	PLAYER_NAME_MAX_LENGTH,
} from '@deep-sea-stories/common';
import z from 'zod';

// One rule wherever a name comes in.
const playerNameSchema = z.string().trim().min(1).max(PLAYER_NAME_MAX_LENGTH);

export const getRoomInputSchema = z.object({ roomId: z.string() });

export const createPeerInputSchema = z.object({
	roomId: z.string(),
	name: playerNameSchema,
});

export const selectStoryInputSchema = z.object({
	roomId: z.string(),
	storyId: z.number(),
	// The Storyteller tells the story in it.
	language: z.enum(LANGUAGES).default('en'),
	narrator: z.enum(NARRATORS).default(DEFAULT_NARRATOR),
	userName: playerNameSchema,
});

export const narratorSampleInputSchema = z.object({
	narrator: z.enum(NARRATORS),
	language: z.enum(LANGUAGES),
});

export const startStoryInputSchema = z.object({
	roomId: z.string(),
});

export const stopGameInputSchema = z.object({
	roomId: z.string(),
});

export const voiceAgentMuteInputSchema = z.object({
	roomId: z.string(),
	muted: z.boolean(),
});

export const postMessageInputSchema = z.object({
	roomId: z.string(),
	// Who writes, by the token they joined with: only they know it, while the
	// whole room knows their peer id.
	peerToken: z.string(),
	text: z.string().trim().min(1).max(MESSAGE_MAX_LENGTH),
});
