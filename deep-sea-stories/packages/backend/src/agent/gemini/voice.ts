import type { Language, Narrator } from '@deep-sea-stories/common';
import {
	GoogleGenAI,
	type LiveServerMessage,
	Modality,
	type Session,
	type SpeechConfig,
} from '@google/genai';
import {
	GEMINI_CLIENT_OPTIONS,
	GEMINI_MODEL,
	NARRATOR_SAMPLE_LINES,
	NARRATOR_VOICES,
	SPEECH_LANGUAGE_CODES,
} from '../../config.js';

// The narrator's voice, the same in the game and in its sample.
export const speechConfigFor = (
	narrator: Narrator,
	language: Language,
): SpeechConfig => ({
	languageCode: SPEECH_LANGUAGE_CODES[language],
	voiceConfig: {
		prebuiltVoiceConfig: { voiceName: NARRATOR_VOICES[narrator].voiceName },
	},
});

// Gemini speaks 16-bit mono PCM at 24 kHz.
const SAMPLE_RATE = 24_000;
const SAMPLE_TIMEOUT_MS = 15_000;

const wav = (pcm: Buffer) => {
	const header = Buffer.alloc(44);
	header.write('RIFF', 0, 'ascii');
	header.writeUInt32LE(36 + pcm.length, 4);
	header.write('WAVE', 8, 'ascii');
	header.write('fmt ', 12, 'ascii');
	header.writeUInt32LE(16, 16);
	header.writeUInt16LE(1, 20); // PCM
	header.writeUInt16LE(1, 22); // mono
	header.writeUInt32LE(SAMPLE_RATE, 24);
	header.writeUInt32LE(SAMPLE_RATE * 2, 28);
	header.writeUInt16LE(2, 32);
	header.writeUInt16LE(16, 34);
	header.write('data', 36, 'ascii');
	header.writeUInt32LE(pcm.length, 40);
	return Buffer.concat([header, pcm]);
};

let genai: GoogleGenAI | null = null;

// One line in the narrator's voice and manner, as a WAV file.
const recordSample = (narrator: Narrator, language: Language) =>
	new Promise<Buffer>((resolve, reject) => {
		genai ??= new GoogleGenAI(GEMINI_CLIENT_OPTIONS);
		const line = NARRATOR_SAMPLE_LINES[language];
		const chunks: Buffer[] = [];
		let said = '';
		let session: Session | null = null;
		let done = false;

		const finish = (error?: Error) => {
			if (done) return;
			done = true;
			clearTimeout(timeout);
			session?.close();
			if (error) reject(error);
			else if (chunks.length === 0) reject(new Error('No audio in the sample'));
			else {
				const pcm = Buffer.concat(chunks);
				console.log(
					`[Narrator] Sample of ${narrator} (${language}): ${(pcm.length / 2 / SAMPLE_RATE).toFixed(1)} s, "${said.trim()}"`,
				);
				resolve(wav(pcm));
			}
		};
		const timeout = setTimeout(
			() => finish(new Error('The sample took too long')),
			SAMPLE_TIMEOUT_MS,
		);

		const onMessage = (message: LiveServerMessage) => {
			for (const part of message.serverContent?.modelTurn?.parts ?? []) {
				const data = part.inlineData?.data;
				if (data) chunks.push(Buffer.from(data, 'base64'));
			}
			said += message.serverContent?.outputTranscription?.text ?? '';
			if (message.serverContent?.turnComplete) finish();
		};

		genai.live
			.connect({
				model: GEMINI_MODEL,
				config: {
					responseModalities: [Modality.AUDIO],
					speechConfig: speechConfigFor(narrator, language),
					outputAudioTranscription: {},
					systemInstruction: `${NARRATOR_VOICES[narrator].style[language]} Speak at a steady, conversational pace. When asked to speak, say exactly this and nothing more: "${line}"`,
					temperature: 0.5,
				},
				callbacks: {
					onmessage: onMessage,
					onerror: (event) => finish(new Error(String(event.message))),
					onclose: (event) => {
						if (!done)
							finish(new Error(`Closed: ${event.code} ${event.reason}`));
					},
				},
			})
			.then((opened) => {
				session = opened;
				if (done) {
					opened.close();
					return;
				}
				opened.sendClientContent({
					turns: [{ text: 'Speak.' }],
					turnComplete: true,
				});
			})
			.catch((error) => finish(error as Error));
	});

// Each sample is recorded once per server run, and shared by everyone who
// asks for it (also while it is being recorded). A failed one is tried again
// next time.
const samples = new Map<string, Promise<Buffer>>();

export const narratorSample = (narrator: Narrator, language: Language) => {
	const key = `${narrator}/${language}`;
	let sample = samples.get(key);
	if (!sample) {
		sample = recordSample(narrator, language);
		samples.set(key, sample);
		sample.catch(() => samples.delete(key));
	}
	return sample;
};
