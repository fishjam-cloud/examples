import { LANGUAGES, type Language } from '@deep-sea-stories/common';
import type { FC } from 'react';
import { useI18n } from '@/contexts/Language';
import { cn } from '@/lib/utils';

// Each language by its own name.
const names: Record<Language, string> = { en: 'English', pl: 'Polski' };

// EN | PL: the language of the page, and of the stories chosen on it.
const LanguageSwitch: FC<{ className?: string }> = ({ className }) => {
	const { language, setLanguage, t } = useI18n();

	return (
		<fieldset
			aria-label={t.language}
			className={cn(
				'flex h-8 flex-none items-center rounded-full border border-glass-edge bg-fishjam-almost-black/40 p-0.5 text-xs font-semibold',
				className,
			)}
		>
			{LANGUAGES.map((option) => (
				<button
					key={option}
					type="button"
					lang={option}
					title={names[option]}
					aria-label={names[option]}
					aria-pressed={language === option}
					onClick={() => setLanguage(option)}
					className={cn(
						'h-full rounded-full px-2.5 tracking-wider uppercase transition-colors',
						language === option
							? 'bg-lure text-fishjam-almost-black'
							: 'text-muted-foreground hover:text-foreground',
					)}
				>
					{option}
				</button>
			))}
		</fieldset>
	);
};

export default LanguageSwitch;
