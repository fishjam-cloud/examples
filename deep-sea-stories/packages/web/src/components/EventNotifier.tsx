import type { AgentEvent } from '@deep-sea-stories/common';
import {
	BookCheck,
	BookText,
	EarOff,
	Headphones,
	LogIn,
	LogOut,
	type LucideIcon,
	MessageSquare,
	OctagonMinus,
} from 'lucide-react';
import { type FC, type PropsWithChildren, useEffect, useRef } from 'react';
import { useAgentEvents } from '@/hooks/useAgentEvents';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

type EventNotifierProps = {
	roomId: string;
	className?: string;
};

type PanelEventProps = {
	icon: LucideIcon;
	timestamp: number;
	isStoryteller?: boolean;
};

const PanelEvent: FC<PropsWithChildren<PanelEventProps>> = ({
	icon: Icon,
	children,
	timestamp,
	isStoryteller,
}) => (
	<div
		className={cn(
			'flex items-start gap-3 rounded-xl px-2 py-1.5',
			isStoryteller && 'border-l-2 border-lure/70 bg-lure/5 py-2',
		)}
	>
		<Icon
			className={cn(
				'mt-0.5 size-4 flex-none md:size-5',
				isStoryteller ? 'text-lure' : 'text-biolume',
			)}
			aria-hidden
		/>
		<div className="flex grow flex-col text-sm md:text-base">{children}</div>
		<time className="flex-none pt-0.5 text-right text-xs text-muted-foreground tabular-nums md:pt-1">
			{new Date(timestamp).toLocaleTimeString([], {
				hour: '2-digit',
				minute: '2-digit',
			})}
		</time>
	</div>
);

const eventConfigMap: Record<
	Exclude<AgentEvent['type'], 'VAD'>,
	{
		icon: LucideIcon | ((event: AgentEvent) => LucideIcon);
		renderBody: (event: AgentEvent) => React.ReactElement;
	}
> = {
	playerJoined: {
		icon: LogIn,
		renderBody: (event) => (
			<div>
				<span className="font-bold">
					{event.type === 'playerJoined' ? event.name : ''}
				</span>
				<span className="text-muted-foreground"> has joined the game</span>
			</div>
		),
	},
	playerLeft: {
		icon: LogOut,
		renderBody: (event) => (
			<div>
				<span className="font-bold">
					{event.type === 'playerLeft' ? event.name : ''}
				</span>
				<span className="text-muted-foreground"> has left the game</span>
			</div>
		),
	},
	gameStarted: {
		icon: BookCheck,
		renderBody: () => (
			<div>
				<span className="text-muted-foreground">Game Started</span>
			</div>
		),
	},
	storySelected: {
		icon: BookText,
		renderBody: (event) => (
			<div>
				<span className="font-bold">
					{event.type === 'storySelected' ? event.userName : ''}
				</span>
				<span className="text-muted-foreground"> selected story </span>
				<span className="font-bold">
					{event.type === 'storySelected' ? event.storyTitle : ''}
				</span>
			</div>
		),
	},
	gameEnded: {
		icon: OctagonMinus,
		renderBody: () => (
			<div>
				<span className="text-muted-foreground">Game Ended</span>
			</div>
		),
	},
	transcription: {
		icon: MessageSquare,
		renderBody: (event) => (
			<>
				<div className="font-display text-sm text-lure">Storyteller</div>
				<p className="text-foreground">
					{event.type === 'transcription' ? event.text : ''}
				</p>
			</>
		),
	},
	aiAgentMutedStatusChanged: {
		icon: (event: AgentEvent) =>
			event.type === 'aiAgentMutedStatusChanged' && event.muted
				? EarOff
				: Headphones,
		renderBody: (event) => (
			<div>
				<span className="text-muted-foreground">
					{event.type === 'aiAgentMutedStatusChanged' && event.muted
						? 'Agent deafened'
						: 'Agent listening'}
				</span>
			</div>
		),
	},
};

// The Logbook: who came and went, the story chosen, and every word the
// Storyteller says. It follows the newest entry, but not each time someone
// merely starts talking (VAD events are not shown).
const EventNotifier: FC<EventNotifierProps> = ({ roomId, className }) => {
	const events = useAgentEvents(roomId);
	const viewportRef = useRef<HTMLDivElement>(null);
	const shownEvents = events.filter((event) => event.type !== 'VAD');

	// biome-ignore lint/correctness/useExhaustiveDependencies: Need to scroll when an entry is added
	useEffect(() => {
		if (viewportRef.current) {
			viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
		}
	}, [shownEvents.length]);

	return (
		<section
			aria-label="Logbook"
			className={cn('panel flex min-h-0 flex-col overflow-hidden', className)}
		>
			<h2 className="flex-none px-4 pt-3 pb-1 font-display text-base md:px-5 md:pt-4 md:text-lg">
				Logbook
			</h2>
			{shownEvents.length === 0 ? (
				<p className="grid flex-1 place-items-center px-6 pb-4 text-center text-sm text-muted-foreground">
					Nothing here yet. Choose a story, and the Storyteller's words will
					appear here.
				</p>
			) : (
				<ScrollArea viewportRef={viewportRef} className="min-h-0 flex-1">
					<div className="flex flex-col gap-1 px-2 pb-3 md:px-3">
						{shownEvents.map((event, index) => {
							const config =
								eventConfigMap[event.type as keyof typeof eventConfigMap];
							const icon = (
								typeof config.icon === 'function'
									? config.icon(event)
									: config.icon
							) as LucideIcon;
							return (
								<PanelEvent
									key={`${event.timestamp}-${index}`}
									icon={icon}
									timestamp={event.timestamp}
									isStoryteller={event.type === 'transcription'}
								>
									{config.renderBody(event)}
								</PanelEvent>
							);
						})}
					</div>
				</ScrollArea>
			)}
		</section>
	);
};

export default EventNotifier;
