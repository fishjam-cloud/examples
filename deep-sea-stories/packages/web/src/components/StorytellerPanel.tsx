import { Check, CircleX } from 'lucide-react';
import type { FC } from 'react';
import { useRef, useState } from 'react';
import { useI18n } from '@/contexts/Language';
import { useLive } from '@/contexts/RoomEvents';
import { useTRPCClient } from '@/contexts/trpc';
import { useGameStatus } from '@/hooks/useGameStatus';
import { useGuess } from '@/hooks/useGuess';
import { cn } from '@/lib/utils';
import AgentModeToggle from './AgentModeToggle';
import AudioVisualizer from './AudioVisualizer';
import GameTimer from './GameTimer';
import { Lure } from './Lure';
import LureButton from './LureButton';
import StorySelectionPanel from './StorySelectionPanel';
import { waterButton } from './styles';
import { toast } from './toast';
import { Button } from './ui/button';
import VolumeSlider from './VolumeSlider';

type StorytellerPanelProps = {
	roomId: string;
	userName: string;
	localPeerId?: string;
	agentStream?: MediaStream | null;
	volume: number;
	onVolumeChange: (volume: number) => void;
	className?: string;
};

// The Storyteller: its lure, which swells with its voice, where the game
// stands, and the one thing to do next (choose a story, start, cancel).
// On a phone it is a compact grid; from 768px a column, in this order:
// lure, status, voice, deafen, action, volume, with the timer in the corner.
const StorytellerPanel: FC<StorytellerPanelProps> = ({
	roomId,
	userName,
	localPeerId,
	agentStream,
	volume,
	onVolumeChange,
	className,
}) => {
	const trpc = useTRPCClient();
	const { t } = useI18n();
	const copy = t.storyteller;
	const {
		isStorySelected,
		isGameActive,
		storyTitle,
		isAgentDeafened,
		isIntroduction,
		narrator,
	} = useGameStatus();
	const { storyteller } = useLive();
	const guess = useGuess();
	const [isStoryPanelOpen, setIsStoryPanelOpen] = useState(false);
	const [isCanceling, setIsCanceling] = useState(false);
	const [isStarting, setIsStarting] = useState(false);
	const lureRef = useRef<HTMLDivElement>(null);

	const handleStartGame = async () => {
		setIsStarting(true);
		try {
			await trpc.startStory.mutate({ roomId });
			toast(copy.started, Check);
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : copy.startFailed;
			toast(t.common.error(errorMessage), CircleX);
		} finally {
			setIsStarting(false);
		}
	};

	const handleCancelGame = async () => {
		setIsCanceling(true);
		try {
			await trpc.stopGame.mutate({ roomId });
			toast(copy.cancelled, Check);
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : copy.cancelFailed;
			toast(t.common.error(errorMessage), CircleX);
		} finally {
			setIsCanceling(false);
		}
	};

	const setLevel = (level: number) => {
		lureRef.current?.style.setProperty('--level', level.toFixed(3));
	};

	const status = !isStorySelected
		? copy.status.choose
		: !isGameActive
			? copy.status.ready
			: isIntroduction
				? copy.status.intro
				: isAgentDeafened
					? copy.status.deafened
					: guess?.phase === 'guessing'
						? guess.peerId === localPeerId
							? copy.status.youGuess
							: copy.status.guessing(guess.name ?? t.common.aPlayer)
						: guess?.phase === 'weighing'
							? copy.status.weighing
							: storyteller === 'thinking'
								? copy.status.thinking
								: storyteller === 'speaking'
									? copy.status.speaking
									: copy.status.listening;
	// A guess keeps it thinking until its verdict begins, however long it takes.
	const isThinking =
		isGameActive &&
		!isAgentDeafened &&
		(storyteller === 'thinking' || guess?.phase === 'weighing');
	const isGuessing = isGameActive && !isAgentDeafened && guess !== null;

	const action = 'h-10 flex-1 md:h-12 md:w-full md:flex-none';

	return (
		<section
			aria-label={t.common.storyteller}
			className={cn(
				'panel grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-2 overflow-hidden p-3',
				'md:relative md:flex md:min-h-0 md:flex-col md:items-stretch md:gap-3 md:p-5',
				className,
			)}
		>
			{/* From 768px the lure takes the room the column leaves it, up to 4rem. */}
			<div className="grid place-items-center md:order-1 md:min-h-0 md:flex-1 md:[container-type:size]">
				<Lure
					ref={lureRef}
					withStalk
					thinking={isThinking}
					className="size-9 md:size-[clamp(1.75rem,55cqh,4rem)]"
				/>
			</div>

			{/* Positioned, so it is drawn over the lure's glow. */}
			<div className="relative min-w-0 md:order-2 md:text-center">
				<p className="truncate text-[10px] font-semibold tracking-[0.2em] text-lure uppercase md:text-xs">
					{t.common.storyteller}
					{narrator && ` · ${t.narrators[narrator].name}`}
				</p>
				<p className="truncate font-display text-base md:text-xl md:whitespace-normal">
					{storyTitle ?? copy.noStory}
				</p>
				<p
					aria-live="polite"
					className={cn(
						'truncate text-xs md:text-sm md:whitespace-normal',
						isGuessing ? 'font-semibold text-lure' : 'text-muted-foreground',
					)}
				>
					{status}
				</p>
			</div>

			<div className="empty:hidden md:absolute md:top-4 md:left-4">
				<GameTimer />
			</div>

			<AgentModeToggle roomId={roomId} className="md:order-4" />

			<div className="col-span-4 h-6 md:order-3 md:h-10">
				<AudioVisualizer stream={agentStream} onLevel={setLevel} />
			</div>

			<div className="col-span-4 flex gap-2 md:order-5 md:flex-col">
				{!isStorySelected ? (
					<LureButton
						className={action}
						onClick={() => setIsStoryPanelOpen(true)}
					>
						{copy.chooseStory}
					</LureButton>
				) : isGameActive ? (
					<Button
						variant="outline"
						className={cn(waterButton, action)}
						onClick={handleCancelGame}
						disabled={isCanceling}
					>
						{isCanceling ? copy.cancelling : copy.cancel}
					</Button>
				) : (
					<>
						<LureButton
							className={action}
							onClick={handleStartGame}
							disabled={isStarting}
						>
							{isStarting ? copy.starting : copy.start}
						</LureButton>
						<Button
							variant="outline"
							className={cn(waterButton, action)}
							onClick={() => setIsStoryPanelOpen(true)}
						>
							{copy.changeStory}
						</Button>
					</>
				)}
			</div>

			<VolumeSlider
				volume={volume}
				onVolumeChange={onVolumeChange}
				label={copy.volume}
				className="hidden md:order-6 md:flex"
			/>

			<StorySelectionPanel
				isOpen={isStoryPanelOpen}
				onClose={() => setIsStoryPanelOpen(false)}
				roomId={roomId}
				userName={userName}
			/>
		</section>
	);
};

export default StorytellerPanel;
