import type { FC, Ref } from 'react';
import { cn } from '@/lib/utils';

type LureProps = {
	className?: string;
	// The element whose --level (0 to 1) swells the glow, set from outside on
	// every animation frame without a render.
	ref?: Ref<HTMLDivElement>;
	withStalk?: boolean;
	// Dims and pulses slowly while the Storyteller works out an answer.
	thinking?: boolean;
};

// The anglerfish's lure: the Storyteller's sign and the one warm light in the
// game. It breathes while waiting; its glow follows --level.
export const Lure: FC<LureProps> = ({
	className,
	ref,
	withStalk = false,
	thinking = false,
}) => (
	<div
		ref={ref}
		aria-hidden
		className={cn('relative grid size-16 place-items-center', className)}
	>
		{withStalk && (
			<svg
				aria-hidden="true"
				className="absolute bottom-1/2 left-1/2 h-[180%] w-[120%] overflow-visible text-fishjam-blue-30/25"
				viewBox="0 0 100 150"
				fill="none"
				preserveAspectRatio="none"
			>
				<path
					d="M0 150 C 0 60, 40 10, 100 6"
					stroke="currentColor"
					strokeWidth="3"
					strokeLinecap="round"
					vectorEffect="non-scaling-stroke"
				/>
			</svg>
		)}
		<div
			className="lure-glow absolute -inset-[140%] rounded-full"
			style={{
				background:
					'radial-gradient(circle, color-mix(in srgb, var(--lure) 55%, transparent) 0%, color-mix(in srgb, var(--lure) 18%, transparent) 30%, transparent 62%)',
			}}
		/>
		<div
			className={cn(
				'relative size-full',
				thinking ? 'lure-think' : 'lure-breathe',
			)}
		>
			<div
				className="size-full rounded-full"
				style={{
					background:
						'radial-gradient(circle at 38% 34%, var(--colors-white) 0%, var(--lure-soft) 22%, var(--lure) 58%, color-mix(in srgb, var(--lure) 70%, var(--colors-fishjam-orange-60)) 100%)',
					boxShadow:
						'0 0 18px 2px color-mix(in srgb, var(--lure) 70%, transparent)',
				}}
			/>
		</div>
	</div>
);
