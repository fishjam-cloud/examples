import { MESSAGE_MAX_LENGTH, type RoomEvent } from '@deep-sea-stories/common';
import {
	BookCheck,
	BookText,
	CircleX,
	EarOff,
	Headphones,
	Keyboard,
	LogIn,
	LogOut,
	type LucideIcon,
	OctagonMinus,
	ScrollText,
	SendHorizontal,
	Users,
} from 'lucide-react';
import {
	type FC,
	type FormEvent,
	type PropsWithChildren,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from 'react';
import { useI18n } from '@/contexts/Language';
import { useLive, useRoomEvents } from '@/contexts/RoomEvents';
import { useTRPCClient } from '@/contexts/trpc';
import { useGameStatus } from '@/hooks/useGameStatus';
import { useStories } from '@/hooks/useStories';
import { cn } from '@/lib/utils';
import LureButton from './LureButton';
import { waterButton } from './styles';
import { toast } from './toast';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

type EventNotifierProps = {
	roomId: string;
	userName: string;
	className?: string;
};

const clock = (timestamp: number, locale: string) =>
	new Date(timestamp).toLocaleTimeString(locale, {
		hour: '2-digit',
		minute: '2-digit',
	});

const Clock: FC<{ timestamp: number; className?: string }> = ({
	timestamp,
	className,
}) => {
	const { t } = useI18n();
	return (
		<time className={cn('tabular-nums', className)}>
			{clock(timestamp, t.locale)}
		</time>
	);
};

// A line about the game itself: who came and went, the story, the
// Storyteller's ears.
const SystemLine: FC<
	PropsWithChildren<{ icon: LucideIcon; timestamp: number }>
> = ({ icon: Icon, timestamp, children }) => (
	<div className="flex items-center justify-center gap-2 px-2 py-1 text-center text-xs text-muted-foreground md:text-sm">
		<Icon className="size-3.5 flex-none text-biolume md:size-4" aria-hidden />
		<span>{children}</span>
		<Clock timestamp={timestamp} className="opacity-70" />
	</div>
);

const Name: FC<PropsWithChildren> = ({ children }) => (
	<span className="font-semibold text-foreground">{children}</span>
);

// The Storyteller starts every answer with its verdict, in the language of
// its story: shown as a stamp, in the language of the page.
const verdictStyles = {
	yes: 'border-lure/50 bg-lure/15 text-lure',
	no: 'border-destructive/50 bg-destructive/15 text-destructive',
	irrelevant: 'border-glass-edge bg-fishjam-blue-60/10 text-muted-foreground',
} as const;

type Verdict = keyof typeof verdictStyles;

const verdictWords: Record<string, Verdict> = {
	yes: 'yes',
	no: 'no',
	irrelevant: 'irrelevant',
	tak: 'yes',
	nie: 'no',
	'bez znaczenia': 'irrelevant',
};

const verdictOf = (text: string): Verdict | undefined => {
	const match =
		/^[^\p{L}]*(yes|no|irrelevant|tak|nie|bez znaczenia)(?!\p{L})/iu.exec(text);
	return match ? verdictWords[match[1].toLowerCase()] : undefined;
};

type MessageProps = {
	who: 'storyteller' | 'self' | 'player';
	name: string;
	text: string;
	// Absent while the words are still being spoken.
	timestamp?: number;
	note?: ReactNode;
};

// One message: the Storyteller's and other players' on the left, yours on the
// right. While it is being spoken, a caret follows the words.
const Message: FC<MessageProps> = ({ who, name, text, timestamp, note }) => {
	const { t } = useI18n();
	const verdict = who === 'storyteller' ? verdictOf(text) : undefined;
	const live = timestamp === undefined;

	return (
		<div className={cn('flex', who === 'self' ? 'justify-end pl-10' : 'pr-10')}>
			<div
				className={cn(
					'min-w-0 rounded-2xl px-3 py-2 text-sm md:text-base',
					who === 'storyteller' &&
						'rounded-tl-md border-l-2 border-lure/70 bg-lure/5',
					who === 'player' &&
						'rounded-tl-md border border-glass-edge bg-fishjam-blue-60/10',
					who === 'self' && 'rounded-tr-md bg-fishjam-blue-60/25',
				)}
			>
				<div className="mb-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
					<span
						className={cn(
							'font-display text-sm',
							who === 'storyteller' && 'text-lure',
							who === 'player' && 'text-biolume',
						)}
					>
						{name}
					</span>
					{verdict && (
						<span
							className={cn(
								'rounded-full border px-2 py-px text-[10px] font-semibold tracking-[0.15em] uppercase',
								verdictStyles[verdict],
							)}
						>
							{t.logbook.verdicts[verdict]}
						</span>
					)}
					{note}
					{timestamp !== undefined && (
						<Clock
							timestamp={timestamp}
							className="ml-auto pl-2 text-muted-foreground"
						/>
					)}
				</div>
				<p
					className={cn(
						'break-words',
						live ? 'live-caret text-fishjam-grey-30' : 'text-foreground',
					)}
				>
					{text}
				</p>
			</div>
		</div>
	);
};

const Thinking: FC<{ label: string }> = ({ label }) => (
	<div className="flex pr-10">
		<output
			aria-label={label}
			className="flex items-center gap-1 rounded-2xl rounded-tl-md border-l-2 border-lure/70 bg-lure/5 px-4 py-3"
		>
			<span className="thinking-dot size-1.5 rounded-full bg-lure" />
			<span className="thinking-dot size-1.5 rounded-full bg-lure" />
			<span className="thinking-dot size-1.5 rounded-full bg-lure" />
		</output>
	</div>
);

// How a player's message came: typed, or for the crew only (spoken, it
// needs no note).
const ViaNote: FC<{ via: 'voice' | 'text' | 'crew' }> = ({ via }) => {
	const { t } = useI18n();
	return via === 'crew' ? (
		<span className="inline-flex items-center gap-1 text-muted-foreground">
			<Users className="size-3" aria-hidden />
			{t.logbook.crewOnly}
		</span>
	) : via === 'text' ? (
		<Keyboard
			className="size-3.5 text-muted-foreground"
			aria-label={t.logbook.typed}
		/>
	) : null;
};

// The Logbook: the whole conversation with the Storyteller, live (what each
// player says, its answers in step with its voice) and the game around it.
// Below it, a message can be typed: to the Storyteller while it listens, to
// the crew while it is deafened or between games.
const EventNotifier: FC<EventNotifierProps> = ({
	roomId,
	userName,
	className,
}) => {
	const trpc = useTRPCClient();
	const { t } = useI18n();
	const copy = t.logbook;
	const events = useRoomEvents();
	const { captions, storyteller } = useLive();
	const {
		isGameActive,
		isAgentDeafened,
		isIntroduction,
		storyId,
		storyLanguage,
	} = useGameStatus();
	// The mystery as the Storyteller tells it, in the language it was chosen in.
	const story = useStories().find(
		(s) => s.id === storyId && s.language === storyLanguage,
	);
	const viewportRef = useRef<HTMLDivElement>(null);
	const stickToBottom = useRef(true);
	const [showMystery, setShowMystery] = useState(
		() => window.matchMedia('(min-width: 768px)').matches,
	);
	const [draft, setDraft] = useState('');
	const [isSending, setIsSending] = useState(false);

	const isThinking =
		isGameActive && !isAgentDeafened && storyteller === 'thinking';
	const toStoryteller = isGameActive && !isAgentDeafened;

	const entries = events.flatMap((event, index): ReactNode[] => {
		const key = `${event.type}-${event.timestamp}-${index}`;
		const next: RoomEvent | undefined = events[index + 1];
		switch (event.type) {
			case 'transcription':
				return [
					<Message
						key={key}
						who="storyteller"
						name={t.common.storyteller}
						text={event.text}
						timestamp={event.timestamp}
					/>,
				];
			case 'playerMessage': {
				const self = event.name === userName;
				return [
					<Message
						key={key}
						who={self ? 'self' : 'player'}
						name={self ? t.common.you : event.name}
						text={event.text}
						timestamp={event.timestamp}
						note={<ViaNote via={event.via} />}
					/>,
				];
			}
			case 'playerJoined':
				return [
					<SystemLine key={key} icon={LogIn} timestamp={event.timestamp}>
						<Name>{event.name}</Name> {copy.joined}
					</SystemLine>,
				];
			case 'playerLeft':
				return [
					<SystemLine key={key} icon={LogOut} timestamp={event.timestamp}>
						<Name>{event.name}</Name> {copy.left}
					</SystemLine>,
				];
			case 'storySelected':
				return [
					<SystemLine key={key} icon={BookText} timestamp={event.timestamp}>
						<Name>{event.userName}</Name> {copy.chose}{' '}
						<Name>{event.storyTitle}</Name>
						{event.narrator && (
							<>
								{' · '}
								{copy.toldBy} <Name>{t.narrators[event.narrator].name}</Name>
							</>
						)}
					</SystemLine>,
				];
			case 'gameStarted':
				return [
					<SystemLine key={key} icon={BookCheck} timestamp={event.timestamp}>
						{copy.began}
					</SystemLine>,
				];
			case 'gameEnded':
				return [
					<SystemLine key={key} icon={OctagonMinus} timestamp={event.timestamp}>
						{copy.ended}
					</SystemLine>,
				];
			case 'aiAgentMutedStatusChanged':
				// The Storyteller is deafened for its introduction: not news.
				if (event.muted && next?.type === 'gameStarted') return [];
				return [
					<SystemLine
						key={key}
						icon={event.muted ? EarOff : Headphones}
						timestamp={event.timestamp}
					>
						{event.muted ? copy.deafened : copy.listening}
					</SystemLine>,
				];
			default:
				return [];
		}
	});

	const liveEntries = captions.map((caption) => {
		const self = caption.speaker === 'player' && caption.name === userName;
		return (
			<Message
				key={caption.id}
				who={
					caption.speaker === 'storyteller'
						? 'storyteller'
						: self
							? 'self'
							: 'player'
				}
				name={
					caption.speaker === 'storyteller'
						? t.common.storyteller
						: self
							? t.common.you
							: (caption.name ?? t.common.aPlayer)
				}
				text={caption.text}
			/>
		);
	});

	const isEmpty = entries.length === 0 && liveEntries.length === 0;

	// Follow the conversation, unless the reader has scrolled up to read.
	useEffect(() => {
		const viewport = viewportRef.current;
		if (!viewport) return;
		const onScroll = () => {
			stickToBottom.current =
				viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 64;
		};
		viewport.addEventListener('scroll', onScroll, { passive: true });
		return () => viewport.removeEventListener('scroll', onScroll);
	}, []);

	const captionLength = captions.reduce(
		(length, caption) => length + caption.text.length,
		0,
	);
	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll as the conversation grows
	useEffect(() => {
		const viewport = viewportRef.current;
		if (viewport && stickToBottom.current) {
			viewport.scrollTop = viewport.scrollHeight;
		}
	}, [events.length, captionLength, isThinking]);

	const send = async (event: FormEvent) => {
		event.preventDefault();
		const text = draft.trim();
		if (!text || isSending) return;

		setIsSending(true);
		stickToBottom.current = true;
		try {
			await trpc.postMessage.mutate({ roomId, userName, text });
			setDraft('');
		} catch {
			toast(copy.sendFailed, CircleX);
		} finally {
			setIsSending(false);
		}
	};

	const SendButton = toStoryteller ? LureButton : Button;

	return (
		<section
			aria-label={copy.title}
			className={cn('panel flex min-h-0 flex-col overflow-hidden', className)}
		>
			<header className="flex flex-none items-center justify-between gap-2 px-4 pt-2.5 pb-1 md:px-5 md:pt-4">
				<h2 className="font-display text-base md:text-lg">{copy.title}</h2>
				{story && (
					<Button
						variant="ghost"
						size="sm"
						aria-expanded={showMystery}
						aria-controls="logbook-mystery"
						onClick={() => setShowMystery((shown) => !shown)}
						className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:bg-fishjam-blue-60/20 hover:text-foreground"
					>
						<ScrollText className="size-3.5" aria-hidden />
						{copy.mystery}
					</Button>
				)}
			</header>

			{story && showMystery && (
				<div
					id="logbook-mystery"
					className="mx-3 mb-2 max-h-28 flex-none overflow-y-auto rounded-2xl border border-lure/25 bg-lure/5 px-3 py-2 md:mx-4"
				>
					<p className="text-[10px] font-semibold tracking-[0.2em] text-lure uppercase md:text-xs">
						{copy.mystery} · {story.title}
					</p>
					<p className="mt-1 text-sm text-fishjam-grey-30">{story.front}</p>
				</div>
			)}

			<ScrollArea viewportRef={viewportRef} className="min-h-0 flex-1">
				{isEmpty ? (
					<p className="px-6 py-6 text-center text-sm text-muted-foreground">
						{copy.empty}
					</p>
				) : (
					<div className="flex flex-col gap-1.5 px-2 pb-3 md:px-3">
						{entries}
						{liveEntries}
						{isThinking && <Thinking label={copy.thinking} />}
					</div>
				)}
			</ScrollArea>

			<form
				onSubmit={send}
				className="flex flex-none items-center gap-2 border-t border-glass-edge p-2 md:p-3"
			>
				<Input
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					maxLength={MESSAGE_MAX_LENGTH}
					autoComplete="off"
					aria-label={toStoryteller ? copy.ask : copy.message}
					placeholder={
						toStoryteller
							? copy.placeholders.ask
							: isIntroduction
								? copy.placeholders.intro
								: isGameActive
									? copy.placeholders.deafened
									: copy.placeholders.crew
					}
					className="h-9 rounded-full border-glass-edge bg-fishjam-almost-black/40 px-4 text-sm md:h-10"
				/>
				<SendButton
					type="submit"
					variant={toStoryteller ? undefined : 'outline'}
					size="icon"
					aria-label={copy.send}
					disabled={!draft.trim() || isSending}
					className={cn(
						'size-9 flex-none rounded-full md:size-10',
						!toStoryteller && waterButton,
					)}
				>
					<SendHorizontal />
				</SendButton>
			</form>
		</section>
	);
};

export default EventNotifier;
