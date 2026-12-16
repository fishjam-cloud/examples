import { useQuery } from '@tanstack/react-query';
import { useTRPC } from '@/contexts/trpc';

// The stories never change while the page is open: fetched once, and shared by
// the Logbook and the story dialog.
export const storiesQuery = (trpc: ReturnType<typeof useTRPC>) =>
	trpc.getStories.queryOptions(undefined, {
		staleTime: Number.POSITIVE_INFINITY,
	});

export const useStories = () => useQuery(storiesQuery(useTRPC())).data ?? [];
