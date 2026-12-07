import { on } from 'node:events';
import type { AgentEvent } from '@deep-sea-stories/common';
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
		const history = opts.ctx.notifierService.getEventHistory(
			roomId,
			lastEventId,
		);
		console.log(`Replaying ${history.length} events from history`);
		for (const { id, event } of history) {
			yield tracked(id.toString(), event as AgentEvent);
		}

		for await (const [emittedRoomId, event, eventId] of on(
			opts.ctx.notifierService,
			'notification',
			{
				signal: opts.signal,
			},
		)) {
			if (emittedRoomId !== roomId) continue;
			// Live events have no id: a client that reconnects does not ask for them.
			yield eventId === null
				? (event as AgentEvent)
				: tracked(eventId.toString(), event as AgentEvent);
		}
	});
