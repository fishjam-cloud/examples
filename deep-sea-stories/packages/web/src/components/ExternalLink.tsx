import type { FC, PropsWithChildren } from 'react';

// A link in running text that opens in a new tab.
const ExternalLink: FC<PropsWithChildren<{ href: string }>> = ({
	href,
	children,
}) => (
	<a
		href={href}
		target="_blank"
		rel="noopener noreferrer"
		className="text-lure underline underline-offset-2 hover:text-lure-soft"
	>
		{children}
	</a>
);

export default ExternalLink;
