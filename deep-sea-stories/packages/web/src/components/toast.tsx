import type { LucideIcon } from 'lucide-react';
import { toast as sonnerToast } from 'sonner';

export function toast(title: string, icon: LucideIcon) {
	return sonnerToast.custom(() => <Toast title={title} icon={icon} />);
}

type ToastProps = {
	icon: LucideIcon;
	title: string;
};

function Toast({ title, icon: Icon }: ToastProps) {
	return (
		<div className="flex items-center gap-2 rounded-xl border border-input bg-card px-4 py-3 text-card-foreground md:max-w-[364px]">
			<Icon size={24} />
			<p className="font-medium">{title}</p>
		</div>
	);
}
