import {
	GAME_TIME_LIMIT_MINUTES as MINUTES,
	ROOM_PLAYERS_LIMIT as PLAYERS,
} from '@deep-sea-stories/common';
import ExternalLink from '@/components/ExternalLink';

const guess = <em className="text-lure">"I'm guessing now..."</em>;

// Every word on the page, in English; pl.tsx has the same in Polish.
export const en = {
	locale: 'en-US',
	language: 'Language',

	common: {
		storyteller: 'Storyteller',
		you: 'You',
		aPlayer: 'A player',
		help: 'Help',
		howItWorks: 'How it works',
		howDoesItWork: 'How does it work?',
		copyLink: 'Copy link',
		copyRoomLink: 'Copy room link',
		linkCopied: 'Gameroom link copied to clipboard',
		cancel: 'Cancel',
		error: (message: string) => `Error: ${message}`,
		playerCount: (count: number) => `${count} of ${PLAYERS} players`,
	},

	home: {
		poweredBy: 'Deep Sea Stories is now powered by',
		dismiss: 'Dismiss announcement',
		tagline:
			'Hear the most mysterious stories and try to deduce how they happened.',
		create: 'Create a game room',
		creating: 'Creating room...',
		createFailed: 'Failed to create room',
		facts: `Up to ${PLAYERS} players · ${MINUTES} minutes a story · Headphones recommended`,
		steps: [
			{
				title: 'Gather your crew',
				text: `Create a room and send its link to up to ${PLAYERS - 1} friends.`,
			},
			{
				title: 'Pick a mystery',
				text: 'The Storyteller tells you how it ends. How it got there is for you to find out.',
			},
			{
				title: 'Ask yes-or-no questions',
				text: `Question the Storyteller until you can tell the whole story. You have ${MINUTES} minutes.`,
			},
		],
		createdWith: 'Created with',
	},

	join: {
		eyebrow: 'Before you dive',
		title: 'Finish a player setup',
		intro: 'Enter your player’s name and test out your camera and microphone.',
		nameLabel: 'Your name',
		namePlaceholder: 'Enter your name',
		nameMissing: 'Please enter your name',
		selectCamera: 'Select camera',
		selectMicrophone: 'Select microphone',
		noDevices: 'No devices found, check browser permissions.',
		enter: 'Enter the game room',
		headphones: 'Headphones recommended',
		headphonesWhy: 'Keeps audio clear and echo-free.',
	},

	room: {
		nav: 'Room',
		players: 'Players',
		microphone: 'Microphone',
		camera: 'Camera',
		waiting: 'Waiting for your crew',
		invite: `Send the link to up to ${PLAYERS - 1} friends.`,
	},

	storyteller: {
		noStory: 'No story yet',
		status: {
			choose: 'Choose a story to begin',
			ready: 'Start when your crew is ready',
			intro: 'Telling the mystery…',
			deafened: "Deafened: it can't hear you",
			thinking: 'Thinking…',
			speaking: 'Speaking',
			listening: 'Listening: ask yes-or-no questions',
			guessing: (name: string) => `${name} is guessing…`,
			youGuess: 'You are guessing…',
			weighing: 'Weighing the guess…',
		},
		chooseStory: 'Choose a story',
		changeStory: 'Change the story',
		start: 'Start the game',
		starting: 'Starting...',
		started: 'Game started successfully',
		startFailed: 'Failed to start game',
		cancel: 'Cancel the game',
		cancelling: 'Cancelling...',
		cancelled: 'Game cancelled successfully',
		cancelFailed: 'Failed to cancel game',
		volume: 'Storyteller volume',
		timeLeft: 'Time left',
		deafen: 'Deafen Agent',
		undeafen: 'Undeafen Agent',
		afterIntro: 'Listens after the intro',
		nowDeafened: 'Agent deafened',
		nowListening: 'Agent listening',
		deafenFailed: 'Failed to deafen agent',
		undeafenFailed: 'Failed to undeafen agent',
	},

	stories: {
		title: 'Choose a story',
		description: 'Everyone in the room plays the same mystery.',
		told: 'The Storyteller tells it in English.',
		loading: 'Loading stories...',
		loadFailed: 'Failed to load stories',
		mystery: 'The mystery',
		choose: 'Choose story',
		choosing: 'Selecting...',
		chosen: 'Story selected successfully',
		chooseFailed: 'Failed to select story',
		narratorTitle: 'Who tells it?',
		listen: (name: string) => `Listen to ${name}`,
		stop: 'Stop the sample',
		sampleFailed: "Couldn't play the voice",
	},

	// Who tells the story: a voice, and a way of speaking.
	narrators: {
		abyss: {
			name: 'The Abyss',
			description: 'Low, calm and quietly menacing.',
		},
		'old-salt': {
			name: 'The Old Salt',
			description: 'Rough, weathered, darkly funny.',
		},
		keeper: {
			name: 'The Lighthouse Keeper',
			description: 'Warm and quiet, uneasy underneath.',
		},
		captain: {
			name: 'The Captain',
			description: 'Clipped, firm, commanding.',
		},
		siren: {
			name: 'The Siren',
			description: 'Smooth, half a whisper, teasing.',
		},
		archivist: {
			name: 'The Archivist',
			description: 'Dry and precise, like a case file.',
		},
	},

	logbook: {
		title: 'Logbook',
		mystery: 'The mystery',
		empty:
			'Nothing here yet. Choose a story: everything said to the Storyteller, and its answers, will appear here.',
		joined: 'joined',
		left: 'left',
		chose: 'chose',
		toldBy: 'told by',
		began: 'The game began',
		ended: 'The game ended',
		deafened: "Deafened: the Storyteller can't hear you",
		listening: 'The Storyteller is listening',
		thinking: 'The Storyteller is thinking',
		weighing: 'The Storyteller is weighing the guess…',
		crewOnly: 'crew only',
		typed: 'Typed',
		typedMessages: "The crew's typed messages",
		verdicts: {
			yes: 'yes',
			no: 'no',
			irrelevant: 'irrelevant',
			correct: 'correct',
			close: 'close',
			wrong: 'wrong',
		},
		guessStamp: 'guess',
		// On a phone, only how to start a guess.
		guessHint: (
			<>
				Know the answer? Say {guess}
				<span className="max-md:hidden"> and tell what happened.</span>
			</>
		),
		guessInWriting: 'Guess in writing',
		guessPrefix: "I'm guessing now: ",
		tooLongToGuess: 'Too long for a guess: shorten your message first',
		tabs: { log: 'Logbook', facts: 'Facts' },
		facts: {
			title: 'Facts',
			subtitle: 'What the crew has established so far',
			empty:
				'No facts yet. Every yes or no from the Storyteller becomes a fact here.',
			unseen: 'New facts',
		},
		ask: 'Ask the Storyteller',
		message: 'Message your crew',
		placeholders: {
			ask: 'Ask the Storyteller in writing…',
			intro: 'It listens after the intro: message your crew…',
			deafened: "It can't hear you: message your crew…",
			crew: 'Message your crew…',
		},
		send: 'Send',
		sendFailed: 'Could not send the message',
	},

	howToPlay: {
		title: 'How to play',
		description:
			'Deep Sea Stories is a loose adaptation of the well-known card game called Dark Stories. With an AI agent and a dedicated online room, you and your friends can play together fully online.',
		intro: [
			'Choose one of the Deep Sea Stories and listen to the backstory, which gives you clues and directions to help you uncover the case. Then, you can start asking the Storyteller yes-or-no questions to gather more information.',
			<>
				Once you figure out the Deep Sea Story solution, say, {guess} followed
				by your guess. If you're right, the Storyteller will stop the game and
				congratulate you. If not, you can keep playing until you piece
				everything together.
			</>,
		],
		gameTitle: 'The Game',
		game: 'Dive into mysterious scenarios and solve them by asking the AI Storyteller yes-or-no questions. The mystery may seem unsolvable at first, but smart questions will reveal the truth about what happened.',
		flowTitle: 'Game Flow',
		flow: [
			{
				term: 'Join',
				text: 'Create a room and share the link with friends, or join an existing game using a shared link.',
			},
			{
				term: 'Select Story',
				text: 'Choose a scenario for your gameplay. The Storyteller tells it in the language of the page: switch it at the top.',
			},
			{
				term: 'Start',
				text: `Press "Start the game" once your story is selected. The AI Storyteller will narrate your gameplay. You have ${MINUTES} minutes to solve the mystery.`,
			},
			{
				term: 'Discuss',
				text: "Deafen the Storyteller so it can't hear you, allowing you to share ideas and debate theories privately with your team.",
			},
			{
				term: 'Ask Questions',
				text: 'Undeafen the Storyteller and ask yes-or-no questions to gather clues, out loud or in writing in the Logbook.',
			},
			{
				term: 'Solve',
				text: (
					<>
						When you're ready, say {guess} and explain the mystery. Win if
						correct, or keep investigating!
					</>
				),
			},
		],
		tipsTitle: 'Tips',
		tips: [
			'Headphones recommended for the best audio experience',
			'Watch out for wordplay and double meanings used in the scenarios presented by the AI Storyteller',
			'Pay attention to unusual details',
			'Question your assumptions',
			'Work together – sharing different perspectives helps',
			'Every yes or no from the Storyteller lands in Facts: read them before you guess',
		],
	},

	howItWorks: {
		title: 'How does it work?',
		description:
			'This demo showcases the power of real-time WebRTC infrastructure and conversational AI working together.',
		stackTitle: 'Technology Stack',
		stack: [
			{
				name: 'Fishjam',
				href: 'https://fishjam.io',
				text: 'WebRTC SFU handling real-time audio and video streaming',
			},
			{
				name: 'Gemini Live API',
				href: 'https://gemini.google/overview/gemini-live/',
				text: 'Powers the AI Storyteller with natural voice interaction',
			},
		],
		stepsTitle: 'How It Works',
		steps: [
			{
				term: 'Room Creation',
				text: (
					<>
						When you create a Deep Sea Stories room, a new{' '}
						<ExternalLink href="https://docs.fishjam.io/explanation/room-types">
							Fishjam conference room
						</ExternalLink>{' '}
						is established. Players connect via WebRTC through Fishjam's SFU
						(Selective Forwarding Unit), enabling efficient multi-party audio
						streaming.
					</>
				),
			},
			{
				term: 'Agent Setup',
				text: (
					<>
						When the first player joins, the backend creates a{' '}
						<ExternalLink href="https://docs.fishjam.io/tutorials/agents">
							Fishjam Agent
						</ExternalLink>{' '}
						that connects to the same room. This agent acts as a bridge between
						Fishjam and the Gemini Live API.
					</>
				),
			},
			{
				term: 'Starting the Game',
				text: 'When players press "Start Game", the backend initializes a Gemini Live API session with custom storytelling instructions. The Fishjam Agent establishes a WebSocket connection to stream audio bidirectionally.',
			},
			{
				term: 'Deafen/Undeafen Control',
				text: 'Players can toggle the Storyteller between listening and deafened states. When deafened, the Fishjam Agent stops forwarding player audio to Gemini Live API – allowing players to discuss theories privately while still hearing each other through Fishjam. When undeafened, the agent resumes listening to player questions.',
			},
			{
				term: 'Smart Audio Routing',
				text: "Since multiple players might speak at once (and thus confuse the AI), the system uses Voice Activity Detection (VAD) to manage turn-taking during Question Mode. When someone starts speaking, their audio is sent to the AI Storyteller. Other players' audio is temporarily held back until the current speaker finishes. This ensures the AI hears one clear voice at a time while still allowing natural conversation flow.",
			},
			{
				term: 'AI Responses',
				text: "The Gemini Live API voice agent processes players' questions and generates natural spoken responses. Audio is streamed back through the Fishjam Agent and broadcast to all players in real-time.",
			},
			{
				term: 'Game Completion',
				text: 'The AI Storyteller monitors the game state. When players solve the mystery or time runs out, the AI agent sends an event to the backend, which gracefully disconnects the voice agent and notifies all players.',
			},
		],
	},
};

export type Messages = typeof en;
