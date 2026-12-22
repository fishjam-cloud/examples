import {
	GAME_TIME_LIMIT_MINUTES as MINUTES,
	ROOM_PLAYERS_LIMIT as PLAYERS,
	polishPlural,
} from '@deep-sea-stories/common';
import ExternalLink from '@/components/ExternalLink';
import type { Messages } from './en';

const guess = <em className="text-lure">„Zgaduję…”</em>;
const minutes = (count: number) =>
	`${count} ${polishPlural(count, 'minuta', 'minuty', 'minut')}`;
const minutesLeft = (count: number) =>
	`${count} ${polishPlural(count, 'minutę', 'minuty', 'minut')}`;
const friends = (count: number) =>
	`${count} ${polishPlural(count, 'znajomemu', 'znajomym', 'znajomym')}`;
const players = (count: number) =>
	`${count} ${polishPlural(count, 'gracza', 'graczy', 'graczy')}`;

// Every word on the page, in Polish.
export const pl: Messages = {
	locale: 'pl-PL',
	language: 'Język',

	common: {
		storyteller: 'Narrator',
		you: 'Ty',
		aPlayer: 'Gracz',
		help: 'Pomoc',
		howItWorks: 'Jak to działa',
		howDoesItWork: 'Jak to działa?',
		copyLink: 'Kopiuj link',
		copyRoomLink: 'Kopiuj link do pokoju',
		linkCopied: 'Skopiowano link do pokoju',
		cancel: 'Anuluj',
		error: (message: string) => `Błąd: ${message}`,
		playerCount: (count: number) => `${count} z ${players(PLAYERS)}`,
	},

	home: {
		poweredBy: 'Deep Sea Stories działa teraz na',
		dismiss: 'Zamknij ogłoszenie',
		tagline:
			'Posłuchaj najbardziej tajemniczych historii i spróbuj odgadnąć, jak do nich doszło.',
		create: 'Załóż pokój gry',
		creating: 'Zakładam pokój…',
		createFailed: 'Nie udało się założyć pokoju',
		facts: `Do ${players(PLAYERS)} · ${minutes(MINUTES)} na historię · Najlepiej w słuchawkach`,
		steps: [
			{
				title: 'Zbierz załogę',
				text: `Załóż pokój i wyślij link maksymalnie ${friends(PLAYERS - 1)}.`,
			},
			{
				title: 'Wybierz zagadkę',
				text: 'Narrator powie wam, jak to się skończyło. Jak do tego doszło, musicie odkryć sami.',
			},
			{
				title: 'Pytaj o tak lub nie',
				text: `Wypytujcie narratora, aż poznacie całą historię. Macie ${minutesLeft(MINUTES)}.`,
			},
		],
		createdWith: 'Zbudowane na',
	},

	join: {
		eyebrow: 'Zanim zanurkujesz',
		title: 'Przygotuj się do gry',
		intro: 'Wpisz swoje imię i sprawdź kamerę oraz mikrofon.',
		nameLabel: 'Twoje imię',
		namePlaceholder: 'Wpisz imię',
		nameMissing: 'Wpisz swoje imię',
		selectCamera: 'Wybierz kamerę',
		selectMicrophone: 'Wybierz mikrofon',
		noDevices: 'Nie znaleziono urządzeń, sprawdź uprawnienia przeglądarki.',
		enter: 'Wejdź do pokoju gry',
		headphones: 'Najlepiej w słuchawkach',
		headphonesWhy: 'Dźwięk będzie czysty i bez echa.',
	},

	room: {
		nav: 'Pokój',
		players: 'Gracze',
		microphone: 'Mikrofon',
		camera: 'Kamera',
		waiting: 'Czekamy na załogę',
		invite: `Wyślij link maksymalnie ${friends(PLAYERS - 1)}.`,
	},

	storyteller: {
		noStory: 'Nie wybrano historii',
		status: {
			choose: 'Wybierz historię, żeby zacząć',
			ready: 'Zacznij, gdy załoga będzie gotowa',
			intro: 'Opowiada zagadkę…',
			deafened: 'Nasłuch wyłączony: nie słyszy was',
			thinking: 'Myśli…',
			speaking: 'Mówi',
			listening: 'Słucha: pytajcie o tak lub nie',
			guessing: (name: string) => `${name} zgaduje…`,
			youGuess: 'Zgadujesz…',
			weighing: 'Ocenia próbę…',
		},
		chooseStory: 'Wybierz historię',
		changeStory: 'Zmień historię',
		start: 'Rozpocznij grę',
		starting: 'Zaczynam…',
		started: 'Gra rozpoczęta',
		startFailed: 'Nie udało się rozpocząć gry',
		cancel: 'Przerwij grę',
		cancelling: 'Przerywam…',
		cancelled: 'Gra przerwana',
		cancelFailed: 'Nie udało się przerwać gry',
		volume: 'Głośność narratora',
		timeLeft: 'Pozostały czas',
		deafen: 'Wyłącz nasłuch',
		undeafen: 'Włącz nasłuch',
		afterIntro: 'Słucha po wstępie',
		nowDeafened: 'Nasłuch wyłączony',
		nowListening: 'Narrator słucha',
		deafenFailed: 'Nie udało się wyłączyć nasłuchu',
		undeafenFailed: 'Nie udało się włączyć nasłuchu',
	},

	stories: {
		title: 'Wybierz historię',
		description: 'Wszyscy w pokoju rozwiązują tę samą zagadkę.',
		told: 'Narrator opowie ją po polsku.',
		loading: 'Wczytuję historie…',
		loadFailed: 'Nie udało się wczytać historii',
		mystery: 'Zagadka',
		choose: 'Wybierz',
		choosing: 'Wybieram…',
		chosen: 'Wybrano historię',
		chooseFailed: 'Nie udało się wybrać historii',
		narratorTitle: 'Kto opowiada?',
		listen: (name: string) => `Posłuchaj: ${name}`,
		stop: 'Zatrzymaj próbkę',
		sampleFailed: 'Nie udało się odtworzyć głosu',
	},

	narrators: {
		abyss: {
			name: 'Głos z głębin',
			description: 'Niski, spokojny, z cichą groźbą.',
		},
		'old-salt': {
			name: 'Stary wilk morski',
			description: 'Chropowaty, ogorzały, z czarnym humorem.',
		},
		keeper: {
			name: 'Latarniczka',
			description: 'Ciepła i cicha, z niepokojem pod spodem.',
		},
		captain: {
			name: 'Kapitan',
			description: 'Krótko, stanowczo, rozkazująco.',
		},
		siren: {
			name: 'Syrena',
			description: 'Gładko, półszeptem, zaczepnie.',
		},
		archivist: {
			name: 'Archiwistka',
			description: 'Sucho i precyzyjnie, jak z akt sprawy.',
		},
	},

	logbook: {
		title: 'Dziennik pokładowy',
		mystery: 'Zagadka',
		empty:
			'Na razie pusto. Wybierzcie historię: tu pojawi się wszystko, co powiecie narratorowi, i jego odpowiedzi.',
		joined: 'dołącza',
		left: 'wychodzi',
		chose: 'wybiera',
		toldBy: 'opowiada',
		began: 'Gra się zaczęła',
		ended: 'Gra się skończyła',
		deafened: 'Nasłuch wyłączony: narrator was nie słyszy',
		listening: 'Narrator słucha',
		thinking: 'Narrator myśli',
		weighing: 'Narrator ocenia próbę…',
		crewOnly: 'tylko załoga',
		typed: 'Napisane',
		typedMessages: 'Wiadomości napisane przez załogę',
		verdicts: {
			yes: 'tak',
			no: 'nie',
			irrelevant: 'bez znaczenia',
			correct: 'zgadza się',
			close: 'blisko',
			wrong: 'pudło',
		},
		guessStamp: 'próba',
		guessHint: (
			<>
				Znacie odpowiedź? Powiedzcie {guess}
				<span className="max-md:hidden"> i opowiedzcie, co się stało.</span>
			</>
		),
		guessInWriting: 'Zgadnij na piśmie',
		guessPrefix: 'Zgaduję: ',
		tooLongToGuess: 'Za długie na próbę: najpierw skróć wiadomość',
		tabs: { log: 'Dziennik', facts: 'Fakty' },
		facts: {
			title: 'Fakty',
			subtitle: 'Co załoga już ustaliła',
			empty:
				'Na razie brak faktów. Każde „tak” albo „nie” narratora trafi tu jako fakt.',
			unseen: 'Nowe fakty',
		},
		ask: 'Zapytaj narratora',
		message: 'Wiadomość do załogi',
		placeholders: {
			ask: 'Zapytaj narratora na piśmie…',
			intro: 'Słucha po wstępie: napisz do załogi…',
			deafened: 'Nie słyszy was: napisz do załogi…',
			crew: 'Napisz do załogi…',
		},
		send: 'Wyślij',
		sendFailed: 'Nie udało się wysłać wiadomości',
	},

	howToPlay: {
		title: 'Jak grać',
		description:
			'Deep Sea Stories to luźna adaptacja znanej gry karcianej Czarne historie. Dzięki agentowi AI i własnemu pokojowi online możecie grać ze znajomymi w pełni przez internet.',
		intro: [
			'Wybierzcie jedną z historii i wysłuchajcie jej początku: znajdziecie w nim wskazówki, które pomogą wam rozwikłać sprawę. Potem zadawajcie narratorowi pytania, na które odpowiada tak albo nie, i zbierajcie kolejne informacje.',
			<>
				Kiedy poznacie rozwiązanie, powiedzcie {guess} i podajcie swoją wersję.
				Jeśli macie rację, narrator zakończy grę i wam pogratuluje. Jeśli nie,
				grajcie dalej, aż złożycie wszystko w całość.
			</>,
		],
		gameTitle: 'Gra',
		game: 'Zanurzcie się w tajemnicze historie i rozwiązujcie je, zadając narratorowi AI pytania na tak lub nie. Zagadka może z początku wydawać się nie do rozwiązania, ale dobre pytania odsłonią prawdę o tym, co się wydarzyło.',
		flowTitle: 'Przebieg gry',
		flow: [
			{
				term: 'Dołączcie',
				text: 'Załóż pokój i wyślij link znajomym albo dołącz do istniejącej gry przez otrzymany link.',
			},
			{
				term: 'Wybierzcie historię',
				text: 'Wybierzcie scenariusz rozgrywki. Narrator opowiada w języku strony: zmienisz go na górze.',
			},
			{
				term: 'Zacznijcie',
				text: `Po wybraniu historii naciśnijcie „Rozpocznij grę”. Narrator AI poprowadzi rozgrywkę. Na rozwiązanie zagadki macie ${minutesLeft(MINUTES)}.`,
			},
			{
				term: 'Naradzajcie się',
				text: 'Wyłączcie nasłuch, żeby narrator was nie słyszał, i spokojnie wymieniajcie się pomysłami i teoriami w drużynie.',
			},
			{
				term: 'Pytajcie',
				text: 'Włączcie nasłuch i zadawajcie pytania na tak lub nie, na głos albo na piśmie w dzienniku pokładowym.',
			},
			{
				term: 'Rozwiążcie',
				text: (
					<>
						Kiedy będziecie gotowi, powiedzcie {guess} i wyjaśnijcie zagadkę.
						Jeśli macie rację, wygrywacie; jeśli nie, szukajcie dalej!
					</>
				),
			},
		],
		tipsTitle: 'Wskazówki',
		tips: [
			'Najlepiej grać w słuchawkach',
			'Uważajcie na gry słów i podwójne znaczenia w historiach narratora',
			'Zwracajcie uwagę na nietypowe szczegóły',
			'Kwestionujcie własne założenia',
			'Grajcie razem: różne punkty widzenia pomagają',
			'Każde „tak” i „nie” narratora trafia do faktów: zajrzyjcie tam, zanim zgadniecie',
		],
	},

	howItWorks: {
		title: 'Jak to działa?',
		description:
			'To demo pokazuje, co potrafią razem infrastruktura WebRTC czasu rzeczywistego i konwersacyjna AI.',
		stackTitle: 'Technologie',
		stack: [
			{
				name: 'Fishjam',
				href: 'https://fishjam.io',
				text: 'serwer SFU WebRTC, który przesyła dźwięk i obraz w czasie rzeczywistym',
			},
			{
				name: 'Gemini Live API',
				href: 'https://gemini.google/overview/gemini-live/',
				text: 'napędza narratora AI i naturalną rozmowę głosową',
			},
		],
		stepsTitle: 'Jak to działa',
		steps: [
			{
				term: 'Tworzenie pokoju',
				text: (
					<>
						Gdy zakładasz pokój Deep Sea Stories, powstaje nowy{' '}
						<ExternalLink href="https://docs.fishjam.io/explanation/room-types">
							pokój konferencyjny Fishjam
						</ExternalLink>
						. Gracze łączą się przez WebRTC z serwerem SFU (Selective Forwarding
						Unit) Fishjam, który sprawnie przesyła dźwięk między wieloma
						uczestnikami.
					</>
				),
			},
			{
				term: 'Agent',
				text: (
					<>
						Gdy dołącza pierwszy gracz, backend tworzy{' '}
						<ExternalLink href="https://docs.fishjam.io/tutorials/agents">
							agenta Fishjam
						</ExternalLink>
						, który łączy się z tym samym pokojem. Ten agent jest pomostem
						między Fishjam a Gemini Live API.
					</>
				),
			},
			{
				term: 'Start gry',
				text: 'Gdy gracze naciskają „Rozpocznij grę”, backend otwiera sesję Gemini Live API z instrukcjami dla narratora. Agent Fishjam nawiązuje połączenie WebSocket i przesyła dźwięk w obie strony.',
			},
			{
				term: 'Nasłuch',
				text: 'Gracze mogą włączać i wyłączać nasłuch narratora. Gdy jest wyłączony, agent Fishjam przestaje przekazywać dźwięk graczy do Gemini Live API: gracze mogą naradzać się na osobności, a dalej słyszą się nawzajem przez Fishjam. Gdy go włączą, agent znów przekazuje narratorowi ich pytania.',
			},
			{
				term: 'Kierowanie dźwięku',
				text: 'Kilku graczy może mówić naraz, co zmyliłoby AI, więc system wykrywa mowę (VAD) i pilnuje kolejności. Gdy ktoś zaczyna mówić, jego dźwięk trafia do narratora, a głosy pozostałych czekają, aż skończy. Dzięki temu AI słyszy naraz jeden wyraźny głos, a rozmowa toczy się naturalnie.',
			},
			{
				term: 'Odpowiedzi AI',
				text: 'Agent głosowy Gemini Live API przetwarza pytania graczy i odpowiada naturalną mową. Dźwięk wraca przez agenta Fishjam i trafia do wszystkich graczy w czasie rzeczywistym.',
			},
			{
				term: 'Koniec gry',
				text: 'Narrator AI pilnuje przebiegu gry. Gdy gracze rozwiążą zagadkę albo skończy się czas, agent AI wysyła zdarzenie do backendu, który spokojnie rozłącza agenta głosowego i powiadamia wszystkich graczy.',
			},
		],
	},
};
