import type { StoryData } from '@deep-sea-stories/common';
import { Check, X } from 'lucide-react';
import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useTRPCClient } from '@/contexts/trpc';
import { cn } from '@/lib/utils';
import LureButton from './LureButton';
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
	const trpcClient = useTRPCClient();
	const [selectedStoryId, setSelectedStoryId] = useState<number | null>(null);
	const [isStarting, setIsStarting] = useState(false);
	const [stories, setStories] = useState<StoryData[]>([]);
	const [isLoadingStories, setIsLoadingStories] = useState(false);
	const selectedStory = stories.find((s) => s.id === selectedStoryId);

	useEffect(() => {
		if (!isOpen) return;

		const fetchStories = async () => {
			setIsLoadingStories(true);
			try {
				const fetchedStories = await trpcClient.getStories.query();
				setStories(fetchedStories);
			} catch (error) {
				console.error('Failed to fetch stories:', error);
				toast('Failed to load stories', X);
			} finally {
				setIsLoadingStories(false);
			}
		};

		fetchStories();
	}, [isOpen, trpcClient]);

	const handleStartStory = async () => {
		if (!selectedStoryId) return;

		setIsStarting(true);
		try {
			await trpcClient.selectStory.mutate({
				roomId,
				storyId: selectedStoryId,
				userName,
			});
			toast('Story selected successfully', Check);
			onStorySelected?.(selectedStoryId);
			onClose();
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : 'Failed to select story';
			toast(errorMessage, X);
		} finally {
			setIsStarting(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="flex max-h-[85dvh] max-w-2xl flex-col gap-4 p-6 md:p-8">
				<DialogHeader className="gap-1 pr-8">
					<DialogTitle className="text-3xl">Choose a story</DialogTitle>
					<DialogDescription className="text-soft">
						Everyone in the room plays the same mystery.
					</DialogDescription>
				</DialogHeader>

				<div className="-mr-3 min-h-0 flex-1 overflow-y-auto pr-3">
					<div className="grid grid-cols-1 gap-3 py-1 md:grid-cols-2">
						{isLoadingStories ? (
							<div className="col-span-full py-8 text-center text-muted-foreground">
								Loading stories...
							</div>
						) : (
							stories.map((story) => (
								<button
									type="button"
									key={story.id}
									onClick={() => setSelectedStoryId(story.id)}
									aria-pressed={selectedStoryId === story.id}
									className={cn(
										'rounded-2xl border p-4 text-left transition-all',
										selectedStoryId === story.id
											? 'border-lure bg-lure/10 shadow-[0_0_28px_-10px_var(--lure)]'
											: 'border-glass-edge bg-fishjam-almost-black/30 hover:border-fishjam-blue-30/40 hover:bg-fishjam-blue-60/10',
									)}
								>
									<h3
										className={cn(
											'mb-1.5 font-display text-lg',
											selectedStoryId === story.id && 'text-lure',
										)}
									>
										{story.title}
									</h3>
									<p className="line-clamp-2 text-sm text-soft">
										{story.front}
									</p>
								</button>
							))
						)}
					</div>
				</div>

				{/* Outside the list, so it stays in view however far the list scrolls. */}
				{selectedStory && (
					<div className="max-h-36 flex-none overflow-y-auto rounded-2xl border border-glass-edge bg-fishjam-blue-60/10 p-4">
						<h4 className="mb-1.5 text-xs font-semibold tracking-[0.2em] text-lure uppercase">
							The mystery
						</h4>
						<p className="text-fishjam-grey-30">{selectedStory.front}</p>
					</div>
				)}

				<div className="flex justify-end gap-3 border-t border-glass-edge pt-4">
					<Button
						variant="outline"
						className={waterButton}
						onClick={onClose}
						disabled={isStarting}
					>
						Cancel
					</Button>
					<LureButton
						onClick={handleStartStory}
						disabled={!selectedStoryId || isStarting}
					>
						{isStarting ? 'Selecting...' : 'Choose story'}
					</LureButton>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default StorySelectionPanel;
