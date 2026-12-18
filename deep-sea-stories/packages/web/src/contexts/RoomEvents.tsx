import type {
	AgentEvent,
	CaptionEvent,
	RoomEvent,
	StorytellerState,
} from '@deep-sea-stories/common';
import { X } from 'lucide-react';
import {
	createContext,
	type FC,
	type PropsWithChildren,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react';
import { toast } from '@/components/toast';
import { useTRPCClient } from '@/contexts/trpc';

// What is happening right now, from the live events (not kept by the room).
export type LiveState = {
	// The player the Storyteller hears (null: nobody).
	floorPeerId: string | null;
	storyteller: StorytellerState;
	// Words being spoken now, oldest first.
	captions: CaptionEvent[];
};

type State = LiveState & { events: RoomEvent[] };

const initialLive: LiveState = {
	floorPeerId: null,
	storyteller: 'listening',
	captions: [],
};
const initialState: State = { ...initialLive, events: [] };

const EventsContext = createContext<RoomEvent[]>([]);
const LiveContext = createContext<LiveState>(initialLive);

const apply = (state: State, event: AgentEvent): State => {
	switch (event.type) {
		case 'VAD':
			return { ...state, floorPeerId: event.peerId };
		case 'storytellerState':
			return { ...state, storyteller: event.state };
		case 'caption': {
			const known = state.captions.some((caption) => caption.id === event.id);
			const captions = known
				? state.captions.map((caption) =>
						caption.id === event.id ? event : caption,
					)
				: [...state.captions, event];
			return { ...state, captions };
		}
		default: {
			// A finished message replaces its live caption.
			const captionId = 'captionId' in event ? event.captionId : undefined;
			let { captions, storyteller } = state;
			if (captionId) {
				captions = captions.filter((caption) => caption.id !== captionId);
			}
			if (event.type === 'gameEnded') {
				captions = [];
				storyteller = 'listening';
			}
			return {
				...state,
				events: [...state.events, event],
				captions,
				storyteller,
			};
		}
	}
};

// The room's events, through one subscription for the whole game view: what
// the room keeps (joins, the story, the game, every message) and what is
// happening now (who is heard, the Storyteller's state, live captions).
export const RoomEventsProvider: FC<PropsWithChildren<{ roomId: string }>> = ({
	roomId,
	children,
}) => {
	const trpcClient = useTRPCClient();
	const [state, setState] = useState(initialState);

	useEffect(() => {
		if (!roomId) return;

		setState(initialState);

		let subscription:
			| ReturnType<typeof trpcClient.Notifications.subscribe>
			| undefined;
		let active = true;

		trpcClient.getEvents
			.query({ roomId })
			.then(({ events: pastEvents, lastEventId }) => {
				if (!active) return;

				setState({ ...initialState, events: pastEvents });
				let lastId = Number(lastEventId ?? 0);

				subscription = trpcClient.Notifications.subscribe(
					{ roomId, lastEventId },
					{
						onData: (data: unknown) => {
							// Live events come bare, kept ones with an id.
							if (!data || typeof data !== 'object' || !('data' in data)) {
								setState((current) => apply(current, data as AgentEvent));
								return;
							}
							const { id, data: event } = data as {
								id: string;
								data: AgentEvent;
							};
							// After a reconnect some come again: a live event makes the
							// tRPC client forget the last id it got.
							if (Number(id) <= lastId) return;
							lastId = Number(id);
							setState((current) => apply(current, event));
						},
						onError: (error: unknown) => {
							console.error('[RoomEvents] Subscription error:', error);
						},
					},
				);
			})
			.catch(() => toast('Failed to fetch events', X));

		return () => {
			active = false;
			subscription?.unsubscribe();
		};
	}, [trpcClient, roomId]);

	const { events, floorPeerId, storyteller, captions } = state;
	const live = useMemo(
		() => ({ floorPeerId, storyteller, captions }),
		[floorPeerId, storyteller, captions],
	);

	return (
		<EventsContext.Provider value={events}>
			<LiveContext.Provider value={live}>{children}</LiveContext.Provider>
		</EventsContext.Provider>
	);
};

export const useRoomEvents = () => useContext(EventsContext);

export const useLive = () => useContext(LiveContext);
