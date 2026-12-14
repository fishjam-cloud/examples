import type { FC } from 'react';
import angler from '@/assets/angler.webp';
import { cn } from '@/lib/utils';
import { Lure } from './Lure';

// The anglerfish of the home page: the game's cartoon fish, turned to face the
// title and sunk into the dark, so that only its own lure shines.
const AnglerSilhouette: FC<{ className?: string }> = ({ className }) => (
	<div aria-hidden className={cn('relative aspect-[853/1280]', className)}>
		<img
			src={angler}
			alt=""
			draggable={false}
			className="size-full -scale-x-100 select-none"
			style={{
				filter:
					'hue-rotate(175deg) saturate(0.5) brightness(0.34) contrast(1.1)',
				maskImage:
					'radial-gradient(75% 60% at 45% 50%, black 55%, transparent 100%)',
			}}
		/>
		<div className="absolute top-[30.5%] left-[11.5%] aspect-square w-[11%] -translate-x-1/2 -translate-y-1/2">
			<Lure className="size-full" />
		</div>
	</div>
);

export default AnglerSilhouette;
