import { Headphones } from 'lucide-react';
import type { FC } from 'react';

const HeadphonesNotice: FC = () => (
	<div className="flex items-center gap-3 rounded-2xl border border-glass-edge bg-fishjam-blue-60/10 px-4 py-3 text-sm">
		<div className="grid size-10 flex-none place-items-center rounded-full bg-fishjam-blue-60/20 text-biolume">
			<Headphones className="size-5" aria-hidden />
		</div>
		<div>
			<div className="font-semibold text-foreground">
				Headphones recommended
			</div>
			<div className="text-muted-foreground">
				Keeps audio clear and echo-free.
			</div>
		</div>
	</div>
);

export default HeadphonesNotice;
