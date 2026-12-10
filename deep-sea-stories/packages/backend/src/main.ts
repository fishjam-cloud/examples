import cors from '@fastify/cors';
import {
	type FastifyTRPCPluginOptions,
	fastifyTRPCPlugin,
} from '@trpc/server/adapters/fastify';
import { applyWSSHandler } from '@trpc/server/adapters/ws';
import Fastify from 'fastify';
import { WebSocketServer } from 'ws';
import { CONFIG } from './config.js';
import { createContext, createWSContext } from './context.js';
import { type AppRouter, appRouter } from './router.js';

const fastify = Fastify({
	logger: { transport: { target: 'pino-pretty' } },
	// tRPC batches calls into one path ("getEvents,getEvents,getStories,…"),
	// which grows past Fastify's default limit of 100 characters and gets a 404.
	routerOptions: { maxParamLength: 5000 },
});

await fastify.register(cors, {
	origin: true,
	credentials: true,
});

fastify.register(fastifyTRPCPlugin, {
	prefix: '/api/v1',
	trpcOptions: {
		router: appRouter,
		createContext,
		onError({ path, error }) {
			fastify.log.error('Error in tRPC handler on path %s: %O', path, error);
		},
	} satisfies FastifyTRPCPluginOptions<AppRouter>['trpcOptions'],
});

try {
	await fastify.ready();
	await fastify.listen({ port: CONFIG.PORT, host: '0.0.0.0' });

	const wss = new WebSocketServer({
		server: fastify.server,
		path: '/api/v1',
	});

	applyWSSHandler({
		wss,
		router: appRouter,
		createContext: createWSContext,
		keepAlive: {
			enabled: true,
			pingMs: 30000,
			pongWaitMs: 5000,
		},
	});

	wss.on('connection', (ws) => {
		fastify.log.info(`➕➕ WebSocket Connection (${wss.clients.size})`);
		ws.once('close', () => {
			fastify.log.info(`➖➖ WebSocket Connection (${wss.clients.size})`);
		});
	});

	fastify.log.info('WebSocket server started for tRPC subscriptions');
} catch (err) {
	fastify.log.error(err);
	process.exit(1);
}

export type { AppRouter };
