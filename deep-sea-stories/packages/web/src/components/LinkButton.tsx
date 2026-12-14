import type { ComponentProps, FC, PropsWithChildren } from 'react';
import { Button } from './ui/button';

type LinkButtonProps = {
	to: string;
	newTab?: boolean;
} & ComponentProps<typeof Button>;

// A link that looks like a Button: the link itself takes the Button's classes,
// rather than holding a <button> inside an <a>.
const LinkButton: FC<PropsWithChildren<LinkButtonProps>> = ({
	to,
	newTab,
	children,
	...props
}) => (
	<Button asChild {...props}>
		<a
			href={to}
			target={newTab ? '_blank' : undefined}
			rel={newTab ? 'noreferrer' : undefined}
		>
			{children}
		</a>
	</Button>
);

export default LinkButton;
