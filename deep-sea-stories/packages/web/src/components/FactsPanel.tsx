import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';
import { useFacts } from '@/hooks/useFacts';
import { cn } from '@/lib/utils';
import FactsList from './FactsList';

// The crew's facts beside the Logbook, on a wide screen (from 1280px).
// Narrower, they are a tab of the Logbook.
const FactsPanel: FC<{ className?: string }> = ({ className }) => {
	const { t } = useI18n();
	const copy = t.logbook.facts;
	const facts = useFacts();

	return (
		<section
			aria-label={copy.title}
			className={cn(
				'panel hidden min-h-0 flex-col overflow-hidden xl:flex',
				className,
			)}
		>
			<header className="flex-none px-5 pt-4 pb-2">
				<h2 className="flex items-center gap-2 font-display text-lg">
					{copy.title}
					<FactCount count={facts.length} />
				</h2>
				<p className="text-xs text-muted-foreground">{copy.subtitle}</p>
			</header>
			<FactsList facts={facts} className="flex-1" />
		</section>
	);
};

// How many facts the crew has; it lights up while some are unread.
export const FactCount: FC<{ count: number; unseen?: boolean }> = ({
	count,
	unseen,
}) =>
	count > 0 ? (
		<span
			className={cn(
				'rounded-full px-1.5 py-px font-sans text-[11px] font-semibold tabular-nums',
				unseen
					? 'bg-lure text-fishjam-almost-black motion-safe:animate-pulse'
					: 'bg-lure/15 text-lure',
			)}
		>
			{count}
		</span>
	) : null;

export default FactsPanel;
