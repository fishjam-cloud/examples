import {
	isGuess,
	MESSAGE_MAX_LENGTH,
	type RoomEvent,
	type Verdict,
	verdictOf,
} from '@deep-sea-stories/common';
import {
	BookCheck,
	BookText,
	ChevronDown,
	CircleHelp,
	CircleX,
	EarOff,
	Headphones,
	Keyboard,
	LogIn,
	LogOut,
	type LucideIcon,
	OctagonMinus,
	SendHorizontal,
	Target,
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
import { useFacts } from '@/hooks/useFacts';
import { useGameStatus } from '@/hooks/useGameStatus';
import { useGuess } from '@/hooks/useGuess';
import { useStories } from '@/hooks/useStories';
import { cn } from '@/lib/utils';
import FactsList from './FactsList';
import { FactCount } from './FactsPanel';
import LureButton from './LureButton';
import { waterButton } from './styles';
import { toast } from './toast';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

type EventNotifierProps = {
	roomId: string;
	localPeerId?: string;
	peerToken: string;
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
// its story: shown as a stamp, in the language of the page. A guess gets a
// verdict of its own, louder than a yes or a no.
const verdictStyles: Record<Verdict, string> = {
	yes: 'border-lure/50 bg-lure/15 text-lure',
	no: 'border-destructive/50 bg-destructive/15 text-destructive',
	irrelevant: 'border-glass-edge bg-fishjam-blue-60/10 text-muted-foreground',
	correct: 'border-lure bg-lure text-fishjam-almost-black',
	close: 'border-biolume/60 bg-biolume/20 text-biolume',
	wrong: 'border-destructive bg-destructive/30 text-foreground',
};

const isGuessVerdict = (verdict: Verdict | undefined) =>
	verdict === 'correct' || verdict === 'close' || verdict === 'wrong';

const stamp =
	'rounded-full border px-2 py-px text-[10px] font-semibold tracking-[0.15em] uppercase';

type MessageProps = {
	who: 'storyteller' | 'self' | 'player';
	name: string;
	text: string;
	// Absent while the words are still being spoken.
	timestamp?: number;
	note?: ReactNode;
	// A player's guess at the solution.
	guess?: boolean;
};

// One message: the Storyteller's and other players' on the left, yours on the
// right. While it is being spoken, a caret follows the words. A guess, and the
// Storyteller's verdict on it, glow with the lure.
const Message: FC<MessageProps> = ({
	who,
	name,
	text,
	timestamp,
	note,
	guess,
}) => {
	const { t } = useI18n();
	const verdict = who === 'storyteller' ? verdictOf(text) : undefined;
	const live = timestamp === undefined;
	const glows = guess || isGuessVerdict(verdict);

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
					guess && 'border border-lure/70 bg-lure/10',
					glows && 'shadow-[0_0_28px_-10px_var(--lure)]',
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
					{guess && (
						<span
							className={cn(
								stamp,
								'inline-flex items-center gap-1 border-lure bg-lure/20 text-lure',
							)}
						>
							<Target className="size-3" aria-hidden />
							{t.logbook.guessStamp}
						</span>
					)}
					{verdict && (
						<span className={cn(stamp, verdictStyles[verdict])}>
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
						'wrap-anywhere',
						live ? 'live-caret text-fishjam-grey-30' : 'text-foreground',
					)}
				>
					{text}
				</p>
			</div>
		</div>
	);
};

// The Storyteller working on an answer; on a guess, it says so.
const Thinking: FC<{ label: string; shown?: boolean }> = ({ label, shown }) => (
	<div className="flex pr-10">
		<output
			aria-label={label}
			className="flex items-center gap-1 rounded-2xl rounded-tl-md border-l-2 border-lure/70 bg-lure/5 px-4 py-3"
		>
			<span className="thinking-dot size-1.5 rounded-full bg-lure" />
			<span className="thinking-dot size-1.5 rounded-full bg-lure" />
			<span className="thinking-dot size-1.5 rounded-full bg-lure" />
			{shown && <span className="ml-2 text-sm text-lure">{label}</span>}
		</output>
	</div>
);

const Tab: FC<
	PropsWithChildren<{
		selected: boolean;
		controls: string;
		onSelect: () => void;
	}>
> = ({ selected, controls, onSelect, children }) => (
	<button
		type="button"
		role="tab"
		aria-selected={selected}
		aria-controls={controls}
		onClick={onSelect}
		className={cn(
			'flex items-center gap-1.5 border-b-2 pb-0.5 font-display text-base transition-colors md:text-lg',
			selected
				? 'border-lure text-foreground'
				: 'border-transparent text-muted-foreground hover:text-foreground',
		)}
	>
		{children}
	</button>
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

// Read out by a screen reader as they come: the messages other players type.
// The rest of the conversation is heard. Only the new ones: not those from
// before the page opened.
const TypedMessages: FC<{ events: RoomEvent[]; localPeerId?: string }> = ({
	events,
	localPeerId,
}) => {
	const { t } = useI18n();
	const [openedAt] = useState(Date.now);

	const messages = events.flatMap((event) =>
		event.type === 'playerMessage' &&
		event.via !== 'voice' &&
		event.peerId !== localPeerId &&
		event.timestamp > openedAt
			? [event]
			: [],
	);

	return (
		<div role="log" aria-label={t.logbook.typedMessages} className="sr-only">
			{messages.slice(-3).map((message) => (
				<p key={`${message.timestamp}-${message.peerId}`}>
					{message.name}: {message.text}
				</p>
			))}
		</div>
	);
};

// The Logbook: the whole conversation with the Storyteller, live (what each
// player says, its answers in step with its voice) and the game around it.
// Above it, pinned, the mystery and the question to answer, with how to
// guess. Below it, a message can be typed: to the Storyteller while it
// listens, to the crew while it is deafened or between games. Below 1280px
// the crew's facts are a second tab; wider, a panel of their own (FactsPanel).
const EventNotifier: FC<EventNotifierProps> = ({
	roomId,
	localPeerId,
	peerToken,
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
	const facts = useFacts();
	const guess = useGuess();
	const viewportRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const stickToBottom = useRef(true);
	const [showMystery, setShowMystery] = useState(
		() => window.matchMedia('(min-width: 768px)').matches,
	);
	const [tab, setTab] = useState<'log' | 'facts'>('log');
	const [draft, setDraft] = useState('');
	const [isSending, setIsSending] = useState(false);

	// Facts that came in while the conversation was open are news; those from
	// before the page opened are not.
	const [factsSeenAt, setFactsSeenAt] = useState(Date.now);
	useEffect(() => {
		if (tab === 'facts') return () => setFactsSeenAt(Date.now());
	}, [tab]);
	const unseenFacts =
		tab === 'log' && facts.some((fact) => fact.timestamp > factsSeenAt);

	const isWeighing = guess?.phase === 'weighing';
	const isThinking =
		isGameActive &&
		!isAgentDeafened &&
		(storyteller === 'thinking' || isWeighing);
	const toStoryteller = isGameActive && !isAgentDeafened;

	// Puts "I'm guessing now: " in the box, to type the rest. What is written
	// there already stays as it is when the two do not fit in one message.
	const guessInWriting = () => {
		const input = inputRef.current;
		input?.focus();
		if (isGuess(draft)) return;

		const text = `${copy.guessPrefix}${draft.trimStart()}`;
		if (text.length > MESSAGE_MAX_LENGTH) {
			toast(copy.tooLongToGuess, CircleX);
			return;
		}
		setDraft(text);
		requestAnimationFrame(() =>
			input?.setSelectionRange(input.value.length, input.value.length),
		);
	};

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
				const self = event.peerId === localPeerId;
				return [
					<Message
						key={key}
						who={self ? 'self' : 'player'}
						name={self ? t.common.you : event.name}
						text={event.text}
						timestamp={event.timestamp}
						note={<ViaNote via={event.via} />}
						guess={event.via !== 'crew' && isGuess(event.text)}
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
		const self = caption.speaker === 'player' && caption.peerId === localPeerId;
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
				guess={caption.speaker === 'player' && isGuess(caption.text)}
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
			await trpc.postMessage.mutate({ roomId, peerToken, text });
			// Unless the next message is already being typed.
			setDraft((current) => (current === draft ? '' : current));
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
			<header className="flex flex-none items-center gap-4 px-4 pt-2.5 pb-1.5 md:px-5 md:pt-4">
				<div
					role="tablist"
					aria-label={copy.title}
					className="flex gap-4 xl:hidden"
				>
					<Tab
						selected={tab === 'log'}
						controls="logbook-log"
						onSelect={() => setTab('log')}
					>
						{copy.tabs.log}
					</Tab>
					<Tab
						selected={tab === 'facts'}
						controls="logbook-facts"
						onSelect={() => setTab('facts')}
					>
						{copy.tabs.facts}
						<FactCount count={facts.length} unseen={unseenFacts} />
						{unseenFacts && (
							<span className="sr-only">{copy.facts.unseen}</span>
						)}
					</Tab>
				</div>
				<h2 className="hidden font-display text-lg xl:block">{copy.title}</h2>
			</header>

			{story && (
				<div className="mx-3 mb-2 flex-none rounded-2xl border border-lure/25 bg-lure/5 px-3 py-2 md:mx-4">
					<button
						type="button"
						aria-expanded={showMystery}
						aria-controls="logbook-mystery"
						onClick={() => setShowMystery((shown) => !shown)}
						className="flex w-full min-w-0 items-center gap-1.5 text-left text-[10px] font-semibold tracking-[0.2em] text-lure uppercase md:text-xs"
					>
						<span className="truncate">
							{copy.mystery} · {story.title}
						</span>
						<ChevronDown
							className={cn(
								'size-3.5 flex-none transition-transform',
								showMystery && 'rotate-180',
							)}
							aria-hidden
						/>
					</button>
					{showMystery && (
						<p
							id="logbook-mystery"
							className="mt-1 max-h-16 overflow-y-auto text-sm text-fishjam-grey-30 md:max-h-24"
						>
							{story.front}
						</p>
					)}
					<p className="mt-1.5 flex gap-1.5 font-display text-sm leading-snug text-foreground md:text-lg">
						<CircleHelp
							className="mt-0.5 size-4 flex-none text-lure md:mt-1"
							aria-hidden
						/>
						<span className="line-clamp-2 md:line-clamp-none">
							{story.question}
						</span>
					</p>
					<div className="mt-1 flex items-center justify-between gap-x-3 text-[11px] text-muted-foreground md:text-xs">
						<span className="min-w-0">{copy.guessHint}</span>
						{toStoryteller && (
							<button
								type="button"
								onClick={guessInWriting}
								className="inline-flex flex-none items-center gap-1 rounded-full border border-lure/50 px-2 py-0.5 font-semibold text-lure transition-colors hover:bg-lure/15"
							>
								<Target className="size-3" aria-hidden />
								{copy.guessInWriting}
							</button>
						)}
					</div>
				</div>
			)}

			<ScrollArea
				id="logbook-log"
				role="tabpanel"
				viewportRef={viewportRef}
				className={cn('min-h-0 flex-1', tab === 'facts' && 'hidden xl:block')}
			>
				{isEmpty ? (
					<p className="px-6 py-6 text-center text-sm text-muted-foreground">
						{copy.empty}
					</p>
				) : (
					<div className="flex flex-col gap-1.5 px-2 pb-3 md:px-3">
						{entries}
						{liveEntries}
						{isThinking && (
							<Thinking
								label={isWeighing ? copy.weighing : copy.thinking}
								shown={isWeighing}
							/>
						)}
					</div>
				)}
			</ScrollArea>

			<TypedMessages events={events} localPeerId={localPeerId} />

			{tab === 'facts' && (
				<FactsList
					facts={facts}
					className="flex-1 xl:hidden"
					id="logbook-facts"
				/>
			)}

			<form
				onSubmit={send}
				className="flex flex-none items-center gap-2 border-t border-glass-edge p-2 md:p-3"
			>
				<Input
					ref={inputRef}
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
