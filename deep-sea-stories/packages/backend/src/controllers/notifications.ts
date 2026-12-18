import { on } from 'node:events';
import type { AgentEvent } from '@deep-sea-stories/common';
import type { RoomId } from '@fishjam-cloud/js-server-sdk';
import { tracked } from '@trpc/server';
import { z } from 'zod';
import { publicProcedure } from '../trpc.js';

export const getEvents = publicProcedure
	.input(z.object({ roomId: z.string() }))
	.query(({ ctx, input }) => {
		const history = ctx.notifierService.getEventHistory(input.roomId);
		const lastEventId =
			history.length > 0 ? history[history.length - 1].id.toString() : null;
		return {
			events: history.map(({ event }) => event),
			lastEventId,
		};
	});

export const Notifications = publicProcedure
	.input(
		z.object({
			lastEventId: z.string().nullish(),
			roomId: z.string(),
		}),
	)
	.subscription(async function* (opts) {
		const lastEventId = opts.input?.lastEventId
			? parseInt(opts.input.lastEventId, 10)
			: undefined;

		const roomId = opts.input.roomId;
		// Listens before it reads the history, so that nothing that happens
		// while the history is being sent is lost.
		const emitted = on(opts.ctx.notifierService, 'notification', {
			signal: opts.signal,
		});
		const liveState = opts.ctx.notifierService.getLiveState(roomId as RoomId);
		const history = opts.ctx.notifierService.getEventHistory(
			roomId,
			lastEventId,
		);
		console.log(`Replaying ${history.length} events from history`);
		for (const { id, event } of history) {
			yield tracked(id.toString(), event as AgentEvent);
		}

		// A page that reconnects may have missed that someone stopped talking.
		for (const event of liveState) yield event as AgentEvent;

		for await (const [emittedRoomId, event, eventId] of emitted) {
			if (emittedRoomId !== roomId) continue;
			// Live events have no id: a client that reconnects does not ask for them.
			yield eventId === null
				? (event as AgentEvent)
				: tracked(eventId.toString(), event as AgentEvent);
		}
	});
