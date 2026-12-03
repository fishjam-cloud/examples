import { Check, CircleX, EarOff, Headphones } from 'lucide-react';
import { type FC, useEffect, useState } from 'react';
import { useTRPCClient } from '@/contexts/trpc';
import { useAgentEvents } from '@/hooks/useAgentEvents';
import { cn } from '@/lib/utils';
import { waterButton } from './styles';
import { toast } from './toast';
import { Button } from './ui/button';

type AgentModeToggleProps = {
	roomId: string;
	className?: string;
};

const AgentModeToggle: FC<AgentModeToggleProps> = ({ roomId, className }) => {
	const trpcClient = useTRPCClient();
	const events = useAgentEvents(roomId);
	const [isAiMuted, setIsAiMuted] = useState(false);
	const [isMutating, setIsMutating] = useState(false);
	const [isGameActive, setIsGameActive] = useState(false);

	useEffect(() => {
		const gameStartedEvents = events.filter((e) => e.type === 'gameStarted');
		const gameEndedEvents = events.filter((e) => e.type === 'gameEnded');

		const isActive = gameStartedEvents.length > gameEndedEvents.length;
		setIsGameActive(isActive);

		const lastMuteEvent = events
			.filter((e) => e.type === 'aiAgentMutedStatusChanged')
			.pop();

		if (lastMuteEvent && lastMuteEvent.type === 'aiAgentMutedStatusChanged') {
			setIsAiMuted(lastMuteEvent.muted);
		}
	}, [events]);

	const toggleAiMute = async () => {
		setIsMutating(true);
		try {
			await trpcClient.muteVoiceAgent.mutate({
				roomId,
				muted: !isAiMuted,
			});

			toast(!isAiMuted ? 'Agent deafened' : 'Agent listening', Check);
		} catch (error) {
			console.error(error);
			const verb = isAiMuted ? 'undeafen' : 'deafen';
			toast(`Failed to ${verb} agent`, CircleX);
		} finally {
			setIsMutating(false);
		}
	};

	if (!isGameActive) {
		return null;
	}

	// An icon on a phone, a labelled button from 768px.
	const label = isAiMuted ? 'Undeafen Agent' : 'Deafen Agent';
	const Icon = isAiMuted ? Headphones : EarOff;

	return (
		<Button
			onClick={toggleAiMute}
			disabled={isMutating}
			variant="outline"
			size="sm"
			aria-label={label}
			className={cn(
				waterButton,
				'h-9 w-9 px-0 md:h-10 md:w-full md:px-4',
				isAiMuted && 'border-destructive/60 text-destructive',
				className,
			)}
		>
			<Icon />
			<span className="hidden md:inline">{label}</span>
		</Button>
	);
};

export default AgentModeToggle;
