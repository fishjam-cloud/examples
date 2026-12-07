import { Check, CircleX, EarOff, Headphones } from 'lucide-react';
import { type FC, useState } from 'react';
import { useTRPCClient } from '@/contexts/trpc';
import { useGameStatus } from '@/hooks/useGameStatus';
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
	const {
		isGameActive,
		isAgentDeafened: isAiMuted,
		isIntroduction,
	} = useGameStatus();
	const [isMutating, setIsMutating] = useState(false);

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

	// An icon on a phone, a labelled button from 768px. During the
	// introduction it is deaf on purpose, and hears once it has been told.
	const label = isIntroduction
		? 'Listens after the intro'
		: isAiMuted
			? 'Undeafen Agent'
			: 'Deafen Agent';
	const Icon = isAiMuted ? Headphones : EarOff;

	return (
		<Button
			onClick={toggleAiMute}
			disabled={isMutating || isIntroduction}
			variant="outline"
			size="sm"
			aria-label={label}
			title={isIntroduction ? label : undefined}
			className={cn(
				waterButton,
				'h-9 w-9 px-0 md:h-10 md:w-full md:px-4',
				isAiMuted &&
					!isIntroduction &&
					'border-destructive/60 text-destructive',
				className,
			)}
		>
			<Icon />
			<span className="hidden md:inline">{label}</span>
		</Button>
	);
};

export default AgentModeToggle;
