import { NARRATORS, type Narrator } from '@deep-sea-stories/common';
import { CircleX, LoaderCircle, Play, Square } from 'lucide-react';
import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';
import { useNarratorSample } from '@/hooks/useNarratorSample';
import { cn } from '@/lib/utils';
import { toast } from './toast';

type NarratorPickerProps = {
	value: Narrator;
	onChange: (narrator: Narrator) => void;
	// While the picker is shown, every sample is fetched ahead.
	active: boolean;
};

// Who tells the story: a card for each narrator, with a sample of its voice in
// the language of the page.
const NarratorPicker: FC<NarratorPickerProps> = ({
	value,
	onChange,
	active,
}) => {
	const { language, t } = useI18n();
	const sample = useNarratorSample(language, active, () =>
		toast(t.stories.sampleFailed, CircleX),
	);

	return (
		<fieldset className="flex-none">
			<legend className="mb-2 text-xs font-semibold tracking-[0.2em] text-lure uppercase">
				{t.stories.narratorTitle}
			</legend>
			<div className="grid grid-cols-2 gap-2 md:grid-cols-3">
				{NARRATORS.map((narrator) => {
					const { name, description } = t.narrators[narrator];
					const selected = value === narrator;
					const Icon =
						sample.loading === narrator
							? LoaderCircle
							: sample.playing === narrator
								? Square
								: Play;
					return (
						<div key={narrator} className="relative">
							<label
								className={cn(
									'flex h-full min-h-12 cursor-pointer flex-col justify-center gap-0.5 rounded-xl border py-2 pr-11 pl-3 transition-all',
									'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lure/60',
									selected
										? 'border-lure bg-lure/10 shadow-[0_0_20px_-10px_var(--lure)]'
										: 'border-glass-edge bg-fishjam-almost-black/30 hover:border-fishjam-blue-30/40 hover:bg-fishjam-blue-60/10',
								)}
							>
								<input
									type="radio"
									name="narrator"
									value={narrator}
									checked={selected}
									onChange={() => onChange(narrator)}
									className="sr-only"
								/>
								<span
									className={cn(
										'font-display text-sm leading-snug',
										selected && 'text-lure',
									)}
								>
									{name}
								</span>
								{/* On a phone the sample says more than the line would. */}
								<span className="line-clamp-2 text-xs text-muted-foreground max-sm:sr-only">
									{description}
								</span>
							</label>
							<button
								type="button"
								onClick={() => void sample.toggle(narrator)}
								aria-label={
									sample.playing === narrator
										? t.stories.stop
										: t.stories.listen(name)
								}
								title={
									sample.playing === narrator
										? t.stories.stop
										: t.stories.listen(name)
								}
								className={cn(
									'absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full border transition-colors',
									sample.playing === narrator
										? 'border-lure bg-lure text-fishjam-almost-black'
										: 'border-glass-edge bg-fishjam-almost-black/50 text-foreground hover:border-lure/60 hover:text-lure',
								)}
							>
								<Icon
									className={cn(
										'size-3.5',
										sample.loading === narrator && 'animate-spin',
										sample.loading !== narrator && 'fill-current',
									)}
									aria-hidden
								/>
							</button>
						</div>
					);
				})}
			</div>
		</fieldset>
	);
};

export default NarratorPicker;
