import type { PeerId, RoomId } from '@fishjam-cloud/js-server-sdk';
import { GameRoomNotFoundError } from '../domain/errors.js';
import { postMessageInputSchema } from '../schemas.js';
import { roomService } from '../service/room.js';
import { publicProcedure } from '../trpc.js';

// A message typed in the Logbook: a question for the Storyteller while it
// listens, or a word to the crew.
export const postMessage = publicProcedure
	.input(postMessageInputSchema)
	.mutation(({ input }) => {
		const room = roomService.getGameRoom(input.roomId as RoomId);
		if (!room) throw new GameRoomNotFoundError();
		return room.postMessage(input.peerId as PeerId, input.text);
	});
