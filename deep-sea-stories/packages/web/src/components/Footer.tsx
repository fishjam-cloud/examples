import type { FC } from 'react';
import fishjam from '@/assets/fishjam.svg';
import gemini from '@/assets/gemini.svg';
import { useI18n } from '@/contexts/Language';
import HowItWorks from './HowItWorks';
import HowToPlay from './HowToPlay';
import LinkButton from './LinkButton';
import { waterButton } from './styles';

const Footer: FC = () => {
	const { t } = useI18n();

	return (
		<div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row-reverse md:gap-4">
			<div className="flex items-center gap-3">
				<HowToPlay size="sm" className={waterButton} />
				<HowItWorks size="sm" className={waterButton} />
			</div>

			<div className="flex flex-col items-center gap-3 sm:flex-row">
				<p className="shrink-0 text-sm text-muted-foreground">
					{t.home.createdWith}
				</p>
				<div className="flex items-center gap-2">
					<LinkButton
						to="https://fishjam.io"
						variant="outline"
						size="sm"
						className={waterButton}
						newTab
					>
						Fishjam
						<img src={fishjam} alt="" className="block size-5" />
					</LinkButton>

					<LinkButton
						to="https://gemini.google/overview/gemini-live/"
						variant="outline"
						size="sm"
						className={waterButton}
						newTab
					>
						Gemini
						<img src={gemini} alt="" className="block h-3.5" />
					</LinkButton>
				</div>
			</div>
		</div>
	);
};

export default Footer;
