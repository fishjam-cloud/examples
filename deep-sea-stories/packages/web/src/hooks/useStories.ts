import type { StoryData } from '@deep-sea-stories/common';
import { useEffect, useState } from 'react';
import { useTRPCClient } from '@/contexts/trpc';

// The stories never change while the page is open: fetched once, shared.
let stories: Promise<StoryData[]> | null = null;

export const useStories = () => {
	const trpcClient = useTRPCClient();
	const [loaded, setLoaded] = useState<StoryData[]>([]);

	useEffect(() => {
		let active = true;
		stories ??= trpcClient.getStories.query();
		stories
			.then((result) => {
				if (active) setLoaded(result);
			})
			.catch(() => {
				stories = null;
			});
		return () => {
			active = false;
		};
	}, [trpcClient]);

	return loaded;
};
