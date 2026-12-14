import type { FC } from 'react';
import { DeepSeaLogo } from './DeepSeaLogo';

const TitleBar: FC = () => {
	return (
		<div className="w-full space-y-5 text-center">
			<DeepSeaLogo className="text-glow text-6xl leading-none md:text-7xl xl:text-8xl" />

			<h2 className="mx-auto max-w-2xl font-display text-xl text-soft lg:text-2xl">
				Hear the most mysterious stories and try to deduce how they happened.
			</h2>
		</div>
	);
};

export default TitleBar;
