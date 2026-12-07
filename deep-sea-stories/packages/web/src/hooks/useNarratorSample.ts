import {
	type Language,
	NARRATORS,
	type Narrator,
} from '@deep-sea-stories/common';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTRPCClient } from '@/contexts/trpc';

type Client = ReturnType<typeof useTRPCClient>;

// The samples, as playable URLs, for as long as the page is open. The server
// records each in about as long as it lasts (5 s), so they are fetched ahead.
const samples = new Map<string, Promise<string>>();

const sampleUrl = (client: Client, narrator: Narrator, language: Language) => {
	const key = `${narrator}/${language}`;
	let url = samples.get(key);
	if (!url) {
		url = client.getNarratorSample
			.query({ narrator, language })
			.then(({ audio }) => {
				const bytes = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0));
				return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
			});
		samples.set(key, url);
		url.catch(() => samples.delete(key));
	}
	return url;
};

// Plays one narrator's sample at a time; playing it again stops it. While
// `active`, every sample in the language is fetched ahead.
export const useNarratorSample = (
	language: Language,
	active: boolean,
	onError: () => void,
) => {
	const client = useTRPCClient();
	const audio = useRef<HTMLAudioElement | null>(null);
	const request = useRef(0);
	const [loading, setLoading] = useState<Narrator | null>(null);
	const [playing, setPlaying] = useState<Narrator | null>(null);

	const stop = useCallback(() => {
		request.current++;
		audio.current?.pause();
		setLoading(null);
		setPlaying(null);
	}, []);

	useEffect(() => {
		if (!active) {
			stop();
			return;
		}
		for (const narrator of NARRATORS) {
			sampleUrl(client, narrator, language).catch(() => {});
		}
	}, [active, client, language, stop]);

	useEffect(() => stop, [stop]);

	const toggle = async (narrator: Narrator) => {
		if (playing === narrator || loading === narrator) {
			stop();
			return;
		}
		stop();
		const mine = request.current;
		setLoading(narrator);
		try {
			const url = await sampleUrl(client, narrator, language);
			if (mine !== request.current) return;
			audio.current ??= new Audio();
			audio.current.src = url;
			audio.current.onended = () => setPlaying(null);
			await audio.current.play();
			setPlaying(narrator);
		} catch {
			if (mine === request.current) onError();
		} finally {
			if (mine === request.current) setLoading(null);
		}
	};

	return { loading, playing, toggle };
};
