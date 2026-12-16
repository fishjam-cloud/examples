import {
	DEFAULT_NARRATOR,
	type Narrator,
	type StoryData,
} from '@deep-sea-stories/common';
import { useQueryClient } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useI18n } from '@/contexts/Language';
import { useTRPC, useTRPCClient } from '@/contexts/trpc';
import { useGameStatus } from '@/hooks/useGameStatus';
import { storiesQuery } from '@/hooks/useStories';
import { cn } from '@/lib/utils';
import LureButton from './LureButton';
import NarratorPicker from './NarratorPicker';
import { waterButton } from './styles';
import { toast } from './toast';
import { Button } from './ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from './ui/dialog';

export type StorySelectionPanelProps = {
	isOpen: boolean;
	onClose: () => void;
	roomId: string;
	userName: string;
	onStorySelected?: (storyIndex: number) => void;
};

const StorySelectionPanel: FC<StorySelectionPanelProps> = ({
	isOpen,
	onClose,
	roomId,
	userName,
	onStorySelected,
}) => {
	const trpc = useTRPC();
	const trpcClient = useTRPCClient();
	const queryClient = useQueryClient();
	const { language, t } = useI18n();
	const { narrator: currentNarrator } = useGameStatus();
	const [selectedStoryId, setSelectedStoryId] = useState<number | null>(null);
	const [narrator, setNarrator] = useState<Narrator>(DEFAULT_NARRATOR);
	const [isStarting, setIsStarting] = useState(false);
	const [allStories, setStories] = useState<StoryData[]>([]);
	const [isLoadingStories, setIsLoadingStories] = useState(false);
	// The stories in the language of the page: the Storyteller tells them in it.
	const stories = allStories.filter((s) => s.language === language);
	const selectedStory = stories.find((s) => s.id === selectedStoryId);

	// Opened again to change the story: the narrator so far stays chosen.
	useEffect(() => {
		if (isOpen) setNarrator(currentNarrator ?? DEFAULT_NARRATOR);
	}, [isOpen, currentNarrator]);

	useEffect(() => {
		if (!isOpen) return;

		const fetchStories = async () => {
			setIsLoadingStories(true);
			try {
				const fetchedStories = await queryClient.fetchQuery(storiesQuery(trpc));
				setStories(fetchedStories);
			} catch (error) {
				console.error('Failed to fetch stories:', error);
				toast(t.stories.loadFailed, X);
			} finally {
				setIsLoadingStories(false);
			}
		};

		fetchStories();
	}, [isOpen, queryClient, trpc, t]);

	const handleStartStory = async () => {
		if (!selectedStoryId) return;

		setIsStarting(true);
		try {
			await trpcClient.selectStory.mutate({
				roomId,
				storyId: selectedStoryId,
				language,
				narrator,
				userName,
			});
			toast(t.stories.chosen, Check);
			onStorySelected?.(selectedStoryId);
			onClose();
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : t.stories.chooseFailed;
			toast(errorMessage, X);
		} finally {
			setIsStarting(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="flex max-h-[85dvh] max-w-2xl flex-col gap-3 p-5 sm:gap-4 sm:p-6 md:p-8">
				<DialogHeader className="gap-1 pr-8">
					<DialogTitle className="text-2xl sm:text-3xl">
						{t.stories.title}
					</DialogTitle>
					<DialogDescription className="text-soft">
						{t.stories.description} {t.stories.told}
					</DialogDescription>
				</DialogHeader>

				<div className="-mr-3 min-h-0 flex-1 overflow-y-auto pr-3">
					<div className="grid grid-cols-1 gap-3 py-1 md:grid-cols-2">
						{isLoadingStories ? (
							<div className="col-span-full py-8 text-center text-muted-foreground">
								{t.stories.loading}
							</div>
						) : (
							stories.map((story) => (
								<button
									type="button"
									key={story.id}
									onClick={() => setSelectedStoryId(story.id)}
									aria-pressed={selectedStoryId === story.id}
									className={cn(
										'rounded-2xl border p-3 text-left transition-all sm:p-4',
										selectedStoryId === story.id
											? 'border-lure bg-lure/10 shadow-[0_0_28px_-10px_var(--lure)]'
											: 'border-glass-edge bg-fishjam-almost-black/30 hover:border-fishjam-blue-30/40 hover:bg-fishjam-blue-60/10',
									)}
								>
									<h3
										className={cn(
											'font-display text-base sm:mb-1.5 sm:text-lg',
											selectedStoryId === story.id && 'text-lure',
										)}
									>
										{story.title}
									</h3>
									{/* On a phone the title is enough: the mystery shows below. */}
									<p className="line-clamp-2 text-sm text-soft max-sm:sr-only">
										{story.front}
									</p>
								</button>
							))
						)}
					</div>
				</div>

				{/* Outside the list, so it stays in view however far the list scrolls. */}
				{selectedStory && (
					<div className="max-h-28 flex-none overflow-y-auto rounded-2xl border border-glass-edge bg-fishjam-blue-60/10 p-3 sm:p-4 md:max-h-36">
						<h4 className="mb-1.5 text-xs font-semibold tracking-[0.2em] text-lure uppercase">
							{t.stories.mystery}
						</h4>
						<p className="text-fishjam-grey-30">{selectedStory.front}</p>
						<p className="mt-1.5 font-display text-lure">
							{selectedStory.question}
						</p>
					</div>
				)}

				<NarratorPicker
					value={narrator}
					onChange={setNarrator}
					active={isOpen}
				/>

				<div className="flex justify-end gap-3 border-t border-glass-edge pt-4">
					<Button
						variant="outline"
						className={waterButton}
						onClick={onClose}
						disabled={isStarting}
					>
						{t.common.cancel}
					</Button>
					<LureButton
						onClick={handleStartStory}
						disabled={!selectedStoryId || isStarting}
					>
						{isStarting ? t.stories.choosing : t.stories.choose}
					</LureButton>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default StorySelectionPanel;
