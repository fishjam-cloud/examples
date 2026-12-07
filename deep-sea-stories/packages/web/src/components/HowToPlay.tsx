import type { ComponentProps, FC } from 'react';
import { useI18n } from '@/contexts/Language';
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
}) => {
	const { t } = useI18n();
	const copy = t.howToPlay;

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant={variant ?? 'outline'} {...props}>
					{children ?? t.common.help}
				</Button>
			</DialogTrigger>
			<DialogContent className="flex max-h-[85dvh] max-w-3xl flex-col gap-6 p-6 md:p-10">
				<DialogHeader className="gap-2 pr-8">
					<DialogTitle className="text-3xl">{copy.title}</DialogTitle>
					<DialogDescription className="text-base text-soft">
						{copy.description}
					</DialogDescription>
				</DialogHeader>

				<div className="-mr-4 flex flex-col gap-6 overflow-auto pr-4 text-base leading-relaxed text-fishjam-grey-30">
					<section className="space-y-3">
						{copy.intro.map((paragraph, index) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed text
							<p key={index}>{paragraph}</p>
						))}
					</section>

					<section>
						<h3 className="mb-3 font-display text-xl text-foreground">
							{copy.gameTitle}
						</h3>
						<p>{copy.game}</p>
					</section>

					<section>
						<h3 className="mb-3 font-display text-xl text-foreground">
							{copy.flowTitle}
						</h3>
						<ol className="list-decimal space-y-3 pl-6 marker:text-lure">
							{copy.flow.map((step) => (
								<li key={step.term}>
									<strong className="text-foreground">{step.term}:</strong>{' '}
									{step.text}
								</li>
							))}
						</ol>
					</section>

					<section>
						<h3 className="mb-3 font-display text-xl text-foreground">
							{copy.tipsTitle}
						</h3>
						<ul className="list-disc space-y-2 pl-6 marker:text-lure">
							{copy.tips.map((tip) => (
								<li key={tip}>{tip}</li>
							))}
						</ul>
					</section>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default HowToPlay;
