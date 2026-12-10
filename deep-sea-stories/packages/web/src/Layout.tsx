import type { FC, PropsWithChildren } from 'react';
import Abyss from '@/components/Abyss';
import { Toaster } from '@/components/ui/sonner';

// The sea, the page and the toasts side by side: <main> makes no stacking
// context of its own, so the toasts stay above an open dialog.
const Layout: FC<PropsWithChildren> = (props) => {
	return (
		<>
			<Abyss />
			<main className="flex min-h-dvh w-full flex-col overflow-x-clip px-3 md:px-6 lg:px-8">
				{props.children}
			</main>
			<Toaster
				position="top-center"
				toastOptions={{
					classNames: { toast: 'flex w-full items-center justify-center' },
				}}
			/>
		</>
	);
};

export default Layout;
