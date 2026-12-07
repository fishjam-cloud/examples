import { postMessage } from './controllers/chat.js';
import { getNarratorSample } from './controllers/narrators.js';
import { getEvents, Notifications } from './controllers/notifications.js';
import { createPeer } from './controllers/peers.js';
import { createRoom } from './controllers/rooms.js';
import {
	getStories,
	selectStory,
	startStory,
	stopGame,
} from './controllers/stories.js';
import { muteVoiceAgent } from './controllers/voice-agent.js';
import { router } from './trpc.js';

export const appRouter = router({
	createRoom,
	createPeer,
	selectStory,
	startStory,
	stopGame,
	getStories,
	getNarratorSample,
	Notifications,
	getEvents,
	muteVoiceAgent,
	postMessage,
});

export type AppRouter = typeof appRouter;
