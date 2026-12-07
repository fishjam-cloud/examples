import { LANGUAGES, type Language } from '@deep-sea-stories/common';
import {
	createContext,
	type FC,
	type PropsWithChildren,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react';
import { en, type Messages } from '@/i18n/en';
import { pl } from '@/i18n/pl';

const messages: Record<Language, Messages> = { en, pl };

const STORAGE_KEY = 'deep-sea-stories.language';

const isLanguage = (value: unknown): value is Language =>
	(LANGUAGES as readonly unknown[]).includes(value);

// The language chosen here before, or the first of the browser's we speak.
const initialLanguage = (): Language => {
	const saved = localStorage.getItem(STORAGE_KEY);
	if (isLanguage(saved)) return saved;
	for (const tag of navigator.languages) {
		const language = tag.slice(0, 2).toLowerCase();
		if (isLanguage(language)) return language;
	}
	return 'en';
};

type LanguageContextValue = {
	language: Language;
	setLanguage: (language: Language) => void;
	t: Messages;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

// The language of the page, for everyone on this browser. A story is told in
// the language of the page it was chosen on.
export const LanguageProvider: FC<PropsWithChildren> = ({ children }) => {
	const [language, setLanguage] = useState(initialLanguage);

	useEffect(() => {
		document.documentElement.lang = language;
		localStorage.setItem(STORAGE_KEY, language);
	}, [language]);

	const value = useMemo(
		() => ({ language, setLanguage, t: messages[language] }),
		[language],
	);

	return (
		<LanguageContext.Provider value={value}>
			{children}
		</LanguageContext.Provider>
	);
};

export const useI18n = () => {
	const value = useContext(LanguageContext);
	if (!value) throw new Error('useI18n must be used inside LanguageProvider');
	return value;
};
