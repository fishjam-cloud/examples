import { GAME_TIME_LIMIT_MINUTES } from '@deep-sea-stories/common';
import type { ComponentProps, FC } from 'react';
import { Button } from './ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from './ui/dialog';

const HowToPlay: FC<ComponentProps<typeof Button>> = ({
	variant,
	children,
	...props
}) => (
	<Dialog>
		<DialogTrigger asChild>
			<Button variant={variant ?? 'outline'} {...props}>
				{children ?? 'Help'}
			</Button>
		</DialogTrigger>
		<DialogContent className="flex max-h-[85dvh] max-w-3xl flex-col gap-6 p-6 md:p-10">
			<DialogHeader className="gap-2 pr-8">
				<DialogTitle className="text-3xl">How to play</DialogTitle>
				<DialogDescription className="text-base text-soft">
					Deep Sea Stories is a loose adaptation of the well-known card game
					called Dark Stories. With an AI agent and a dedicated online room, you
					and your friends can play together fully online.
				</DialogDescription>
			</DialogHeader>

			<div className="-mr-4 flex flex-col gap-6 overflow-auto pr-4 text-base leading-relaxed text-fishjam-grey-30">
				<section className="space-y-3">
					<p>
						Choose one of the Deep Sea Stories and listen to the backstory,
						which gives you clues and directions to help you uncover the case.
						Then, you can start asking the Storyteller yes-or-no questions to
						gather more information.
					</p>
					<p>
						Once you figure out the Deep Sea Story solution, say,{' '}
						<em className="text-lure">"I'm guessing now..."</em> followed by
						your guess. If you're right, the Storyteller will stop the game and
						congratulate you. If not, you can keep playing until you piece
						everything together.
					</p>
				</section>

				<section>
					<h3 className="mb-3 font-display text-xl text-foreground">
						The Game
					</h3>
					<p>
						Dive into mysterious scenarios and solve them by asking the AI
						Storyteller yes-or-no questions. The mystery may seem unsolvable at
						first, but smart questions will reveal the truth about what
						happened.
					</p>
				</section>

				<section>
					<h3 className="mb-3 font-display text-xl text-foreground">
						Game Flow
					</h3>
					<ol className="list-decimal space-y-3 pl-6 marker:text-lure">
						<li>
							<strong className="text-foreground">Join:</strong> Create a room
							and share the link with friends, or join an existing game using a
							shared link.
						</li>
						<li>
							<strong className="text-foreground">Select Story:</strong> Choose
							a scenario for your gameplay.
						</li>
						<li>
							<strong className="text-foreground">Start:</strong> Press "Start
							the game" once your story is selected. The AI Storyteller will
							narrate your gameplay. You have {GAME_TIME_LIMIT_MINUTES} minutes
							to solve the mystery.
						</li>
						<li>
							<strong className="text-foreground">Discuss:</strong> Deafen the
							Storyteller so it can't hear you, allowing you to share ideas and
							debate theories privately with your team.
						</li>
						<li>
							<strong className="text-foreground">Ask Questions:</strong>{' '}
							Undeafen the Storyteller and ask yes-or-no questions to gather
							clues.
						</li>
						<li>
							<strong className="text-foreground">Solve:</strong> When you're
							ready, say <em className="text-lure">"I'm guessing now..."</em>{' '}
							and explain the mystery. Win if correct, or keep investigating!
						</li>
					</ol>
				</section>

				<section>
					<h3 className="mb-3 font-display text-xl text-foreground">Tips</h3>
					<ul className="list-disc space-y-2 pl-6 marker:text-lure">
						<li>Headphones recommended for the best audio experience</li>
						<li>
							Watch out for wordplay and double meanings used in the scenarios
							presented by the AI Storyteller
						</li>
						<li>Pay attention to unusual details</li>
						<li>Question your assumptions</li>
						<li>Work together – sharing different perspectives helps</li>
					</ul>
				</section>
			</div>
		</DialogContent>
	</Dialog>
);

export default HowToPlay;
