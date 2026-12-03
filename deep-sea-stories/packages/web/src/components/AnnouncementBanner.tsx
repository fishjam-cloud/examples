import { X } from 'lucide-react';
import { type PropsWithChildren, useState } from 'react';

// News on the home page: a small plaque at the top, in the page's flow.
export function AnnouncementBanner({ children }: PropsWithChildren) {
	const [isVisible, setIsVisible] = useState(true);

	if (!isVisible) return null;

	return (
		<aside className="chip gap-3 py-1.5 pr-1.5 pl-4 text-sm text-soft">
			<span className="size-1.5 flex-none rounded-full bg-lure shadow-[0_0_8px_var(--lure)]" />
			<div>{children}</div>
			<button
				type="button"
				onClick={() => setIsVisible(false)}
				className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-fishjam-blue-60/20 hover:text-foreground"
				aria-label="Dismiss announcement"
			>
				<X className="size-4" aria-hidden="true" />
			</button>
		</aside>
	);
}
