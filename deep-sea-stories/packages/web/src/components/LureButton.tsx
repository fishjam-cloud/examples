import type { ComponentProps, FC } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

// The design system's Button in the lure's yellow: the main action of a view.
// Its colours go in through className, as the Button itself is a copy.
const LureButton: FC<ComponentProps<typeof Button>> = ({
	className,
	...props
}) => (
	<Button
		className={cn(
			'bg-lure font-semibold text-fishjam-almost-black glow-lure',
			'hover:bg-lure-soft active:bg-lure-soft',
			className,
		)}
		{...props}
	/>
);

export default LureButton;
