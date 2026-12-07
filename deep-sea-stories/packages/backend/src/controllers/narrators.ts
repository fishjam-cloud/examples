import { narratorSample } from '../agent/gemini/voice.js';
import { narratorSampleInputSchema } from '../schemas.js';
import { publicProcedure } from '../trpc.js';

// A few seconds of a narrator's voice, to choose who tells the story.
export const getNarratorSample = publicProcedure
	.input(narratorSampleInputSchema)
	.query(async ({ input }) => {
		const audio = await narratorSample(input.narrator, input.language);
		return { audio: audio.toString('base64') };
	});
