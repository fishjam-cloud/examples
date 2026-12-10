import {
	GAME_TIME_LIMIT_MINUTES,
	ROOM_PLAYERS_LIMIT,
} from '@deep-sea-stories/common';
import { CircleX } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import AnglerSilhouette from '@/components/AnglerSilhouette';
import { AnnouncementBanner } from '@/components/AnnouncementBanner';
import Footer from '@/components/Footer';
import { Lure } from '@/components/Lure';
import LureButton from '@/components/LureButton';
import TitleBar from '@/components/TitleBar';
import { toast } from '@/components/toast';
import { useTRPCClient } from '@/contexts/trpc';

const steps = [
	{
		title: 'Gather your crew',
		text: `Create a room and send its link to up to ${ROOM_PLAYERS_LIMIT - 1} friends.`,
	},
	{
		title: 'Pick a mystery',
		text: 'The Storyteller tells you how it ends. How it got there is for you to find out.',
	},
	{
		title: 'Ask yes-or-no questions',
		text: `Question the Storyteller until you can tell the whole story. You have ${GAME_TIME_LIMIT_MINUTES} minutes.`,
	},
];

export default function HomeView() {
	const navigate = useNavigate();
	const trpcClient = useTRPCClient();
	const [isLoading, setIsLoading] = useState(false);

	const handleCreateRoom = async () => {
		setIsLoading(true);
		try {
			const room = await trpcClient.createRoom.mutate();
			navigate(`/${room.id}`);
		} catch (error) {
			toast('Failed to create room', CircleX);
			console.error(error);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<section className="relative flex min-h-dvh w-full flex-col gap-10 py-6 md:py-8 lg:px-8">
			<div className="flex justify-center">
				<AnnouncementBanner>
					Deep Sea Stories is now powered by{' '}
					<a
						href="https://ai.google.dev/gemini-api/docs/models/gemini-3.8-live"
						target="_blank"
						rel="noreferrer"
						className="font-semibold text-foreground underline decoration-foreground/40 underline-offset-2 transition-colors hover:decoration-foreground"
					>
						Gemini 3.8 Live
					</a>
					.
				</AnnouncementBanner>
			</div>

			<div className="relative grid flex-1 place-items-center">
				{/* The fish keeps to the title rather than to the edge of the
				    screen, and grows with the screen's width and height, so that on
				    a large display it is not a corner of a fish. */}
				<div className="pointer-events-none absolute top-1/2 left-[calc(50%+20.5rem)] hidden w-[min(34vw,60dvh,46rem)] -translate-y-1/2 xl:block">
					<AnglerSilhouette className="angler-drift w-full" />
				</div>

				<div className="relative flex max-w-3xl flex-col items-center gap-8 py-6 text-center">
					<Lure withStalk className="mb-2 size-10 xl:hidden" />
					<TitleBar />
					<div className="flex flex-col items-center gap-3">
						<LureButton
							onClick={handleCreateRoom}
							disabled={isLoading}
							size="lg"
							className="px-8 text-lg"
						>
							{isLoading ? 'Creating room...' : 'Create a game room'}
						</LureButton>
						<p className="text-sm text-muted-foreground">
							Up to {ROOM_PLAYERS_LIMIT} players · {GAME_TIME_LIMIT_MINUTES}{' '}
							minutes a story · Headphones recommended
						</p>
					</div>
				</div>
			</div>

			<ol className="mx-auto grid w-full max-w-5xl gap-3 md:grid-cols-3 md:gap-4">
				{steps.map((step, index) => (
					<li key={step.title} className="panel flex gap-4 p-5">
						<span className="grid size-9 flex-none place-items-center rounded-full border border-lure/60 font-display text-lure shadow-[0_0_16px_-4px_var(--lure)]">
							{index + 1}
						</span>
						<div className="space-y-1">
							<h3 className="font-display text-lg">{step.title}</h3>
							<p className="text-sm text-soft">{step.text}</p>
						</div>
					</li>
				))}
			</ol>

			<Footer />
		</section>
	);
}
