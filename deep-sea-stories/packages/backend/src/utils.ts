import {
	DEFAULT_NARRATOR,
	GAME_TIME_LIMIT_MINUTES,
	type Language,
	type Narrator,
	polishPlural,
} from '@deep-sea-stories/common';
import nunjucks from 'nunjucks';
import {
	AGENT_CLIENT_TOOL_INSTRUCTIONS,
	AGENT_INSTRUCTIONS_TEMPLATES,
	NARRATOR_VOICES,
} from './config.js';
import type { Story } from './types.js';

// The prompts are text, not HTML: a story's quotes and apostrophes go in as
// they are written (nunjucks escapes them by default).
const templates = new nunjucks.Environment(null, { autoescape: false });

export const renderPrompt = (template: string, context: object) =>
	templates.renderString(template, context);

// "30 minutes", "30 minut": how long the players have, as the Storyteller says it.
const timeLimitText = (minutes: number, language: Language) =>
	language === 'pl'
		? `${minutes} ${polishPlural(minutes, 'minutę', 'minuty', 'minut')}`
		: `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;

export function getInstructionsForStory(
	story: Story,
	narrator: Narrator = DEFAULT_NARRATOR,
): string {
	return renderPrompt(AGENT_INSTRUCTIONS_TEMPLATES[story.language], {
		STYLE: NARRATOR_VOICES[narrator].style[story.language],
		FRONT: story.front,
		QUESTION: story.question,
		BACK: story.back,
		TIME_LIMIT: GAME_TIME_LIMIT_MINUTES,
		TIME_LIMIT_TEXT: timeLimitText(GAME_TIME_LIMIT_MINUTES, story.language),
	});
}

export function getToolDescriptionForStory(story: Story): string {
	return renderPrompt(AGENT_CLIENT_TOOL_INSTRUCTIONS, {
		BACK: story.back,
	});
}
