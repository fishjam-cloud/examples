import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';
import { DeepSeaLogo } from './DeepSeaLogo';

const TitleBar: FC = () => {
	const { t } = useI18n();

	return (
		<div className="w-full space-y-5 text-center">
			<DeepSeaLogo className="text-glow text-6xl leading-none md:text-7xl xl:text-8xl" />

			<h2 className="mx-auto max-w-2xl font-display text-xl text-soft lg:text-2xl">
				{t.home.tagline}
			</h2>
		</div>
	);
};

export default TitleBar;
