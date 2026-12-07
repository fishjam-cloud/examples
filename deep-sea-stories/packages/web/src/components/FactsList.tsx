import type { FactLearnedEvent } from '@deep-sea-stories/common';
import { type FC, useEffect, useRef } from 'react';
import { useI18n } from '@/contexts/Language';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

// A fact this recent lights up when it is shown.
const NEW_FACT_MS = 5000;

// The crew's facts, numbered, oldest first: each yes or no of the Storyteller,
// as a statement. The list follows the newest.
const FactsList: FC<{
	facts: FactLearnedEvent[];
	className?: string;
	// As the Logbook's tab panel.
	id?: string;
}> = ({ facts, className, id }) => {
	const { t } = useI18n();
	const viewportRef = useRef<HTMLDivElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll as facts come in
	useEffect(() => {
		const viewport = viewportRef.current;
		if (viewport) viewport.scrollTop = viewport.scrollHeight;
	}, [facts.length]);

	return (
		<ScrollArea
			id={id}
			role={id ? 'tabpanel' : undefined}
			viewportRef={viewportRef}
			className={cn('min-h-0', className)}
		>
			{facts.length === 0 ? (
				<p className="px-6 py-6 text-center text-sm text-muted-foreground">
					{t.logbook.facts.empty}
				</p>
			) : (
				<ol
					aria-live="polite"
					className="flex flex-col gap-1.5 px-2 pb-3 md:px-3"
				>
					{facts.map((fact, index) => (
						<li
							key={`${fact.timestamp}-${index}`}
							className={cn(
								'flex gap-2.5 rounded-xl border border-glass-edge bg-fishjam-blue-60/10 px-3 py-2 text-sm md:text-base',
								Date.now() - fact.timestamp < NEW_FACT_MS && 'fact-new',
							)}
						>
							<span className="w-4 flex-none text-right font-display text-lure tabular-nums">
								{index + 1}
							</span>
							<span className="min-w-0 break-words">{fact.fact}</span>
						</li>
					))}
				</ol>
			)}
		</ScrollArea>
	);
};

export default FactsList;
