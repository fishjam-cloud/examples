import type { Language, Narrator } from './constants.js';

export interface BaseEvent {
	type: string;
	timestamp: number;
}

export interface PlayerJoinedEvent extends BaseEvent {
	type: 'playerJoined';
	name: string;
}

export interface PlayerLeftEvent extends BaseEvent {
	type: 'playerLeft';
	name: string;
}

export interface GameStartedEvent extends BaseEvent {
	type: 'gameStarted';
}

export interface GameEndedEvent extends BaseEvent {
	type: 'gameEnded';
}

export interface StorySelectedEvent extends BaseEvent {
	type: 'storySelected';
	storyId: number;
	storyTitle: string;
	// The language the Storyteller tells it in, and who tells it.
	language: Language;
	narrator: Narrator;
	userName: string;
}

// What the Storyteller said in one turn, once it has said it. When someone
// talked over it, the text ends where it was cut off, with "…".
export interface TranscriptionEvent extends BaseEvent {
	type: 'transcription';
	text: string;
	// The live caption this text completes (see CaptionEvent).
	captionId?: string;
}

// A player's message: said to the Storyteller ('voice'), typed to it
// ('text'), or typed while it was deafened, for the crew only ('crew').
export interface PlayerMessageEvent extends BaseEvent {
	type: 'playerMessage';
	// Who it is from (null: a voice the room could not place). Names are only to
	// be shown: two players can have the same one.
	peerId: string | null;
	name: string;
	text: string;
	via: 'voice' | 'text' | 'crew';
	captionId?: string;
}

// What the crew has established: a yes or a no of the Storyteller, written
// as a fact ("The man was a lighthouse keeper.").
export interface FactLearnedEvent extends BaseEvent {
	type: 'factLearned';
	fact: string;
	verdict: 'yes' | 'no';
}

export interface AiAgentMutedStatusChangedEvent extends BaseEvent {
	type: 'aiAgentMutedStatusChanged';
	muted: boolean;
}

// The rest are live: sent as they happen and never kept in the room's
// history, so a page that joins later does not replay them.

// Whom the Storyteller is hearing now (null: nobody).
export interface VADEvent extends BaseEvent {
	type: 'VAD';
	peerId: string | null;
}

// Words as they are spoken: a player's while they talk, the Storyteller's in
// step with its voice. The same id is sent again with more text, until a
// TranscriptionEvent or PlayerMessageEvent with that captionId replaces it.
export interface CaptionEvent extends BaseEvent {
	type: 'caption';
	id: string;
	speaker: 'storyteller' | 'player';
	// The player, when a player speaks (see PlayerMessageEvent).
	peerId?: string | null;
	name?: string;
	text: string;
}

export type StorytellerState = 'listening' | 'thinking' | 'speaking';

export interface StorytellerStateEvent extends BaseEvent {
	type: 'storytellerState';
	state: StorytellerState;
}

export type RoomEvent =
	| PlayerJoinedEvent
	| PlayerLeftEvent
	| GameStartedEvent
	| GameEndedEvent
	| StorySelectedEvent
	| TranscriptionEvent
	| PlayerMessageEvent
	| FactLearnedEvent
	| AiAgentMutedStatusChangedEvent;

export type LiveEvent = VADEvent | CaptionEvent | StorytellerStateEvent;

export type AgentEvent = RoomEvent | LiveEvent;
