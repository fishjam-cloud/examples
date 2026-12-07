import type { ComponentProps, FC } from 'react';
import { useI18n } from '@/contexts/Language';
import ExternalLink from './ExternalLink';
import { Button } from './ui/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from './ui/dialog';

const HowItWorks: FC<ComponentProps<typeof Button>> = ({
	variant,
	children,
	...props
}) => {
	const { t } = useI18n();
	const copy = t.howItWorks;

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button variant={variant ?? 'outline'} {...props}>
					{children ?? t.common.howDoesItWork}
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
					<section>
						<h3 className="mb-3 font-display text-xl text-foreground">
							{copy.stackTitle}
						</h3>
						<ul className="list-disc space-y-2 pl-6">
							{copy.stack.map((item) => (
								<li key={item.name}>
									<ExternalLink href={item.href}>
										<strong>{item.name}</strong>
									</ExternalLink>{' '}
									- {item.text}
								</li>
							))}
						</ul>
					</section>

					<section>
						<h3 className="mb-3 font-display text-xl text-foreground">
							{copy.stepsTitle}
						</h3>
						<ol className="list-decimal pl-6 space-y-4">
							{copy.steps.map((step) => (
								<li key={step.term} className="leading-relaxed">
									<strong>{step.term}:</strong> {step.text}
								</li>
							))}
						</ol>
					</section>
				</div>
			</DialogContent>
		</Dialog>
	);
};

export default HowItWorks;
