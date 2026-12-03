import {
	useCamera,
	useConnection,
	useInitializeDevices,
	useMicrophone,
} from '@fishjam-cloud/react-client';
import { TRPCClientError } from '@trpc/client';
import { Camera, CircleX, Mic, User } from 'lucide-react';
import type { FC } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DeepSeaLogo } from '@/components/DeepSeaLogo';
import { DeviceSelect } from '@/components/DeviceSelect';
import HeadphonesNotice from '@/components/HeadphonesNotice';
import LureButton from '@/components/LureButton';
import { PeerTile } from '@/components/PeerTile';
import { toast } from '@/components/toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTRPCClient } from '@/contexts/trpc';

interface JoinViewProps {
	roomId: string;
}

const JoinView: FC<JoinViewProps> = ({ roomId }) => {
	const { initializeDevices } = useInitializeDevices();
	const wasCameraTurnedOff = useRef(false);
	const { joinRoom } = useConnection();
	const [name, setName] = useState('');
	const trpcClient = useTRPCClient();

	const {
		isCameraOn,
		toggleCamera,
		cameraStream,
		cameraDevices,
		selectCamera,
		currentCamera,
	} = useCamera();
	const { microphoneDevices, selectMicrophone, currentMicrophone } =
		useMicrophone();

	const initAndTurnOnCamera = useCallback(async () => {
		await initializeDevices();
		if (!isCameraOn && !wasCameraTurnedOff.current) {
			await toggleCamera();
		}
	}, [initializeDevices, isCameraOn, toggleCamera]);

	useEffect(() => {
		initAndTurnOnCamera();
	}, [initAndTurnOnCamera]);

	const handleEnterRoom = useCallback(async () => {
		if (!roomId) return;
		if (!name) {
			toast('Please enter your name', User);
			return;
		}

		try {
			const { token } = await trpcClient.createPeer.mutate({
				roomId,
				name,
			});
			await joinRoom({
				peerToken: token,
				peerMetadata: { name },
			});
		} catch (error) {
			if (!(error instanceof TRPCClientError)) {
				console.error(error);
				return;
			}

			if (error.data?.code === 'BAD_REQUEST') {
				toast(error.message, User);
			} else {
				toast(error.message, CircleX);
			}
		}
	}, [trpcClient, roomId, joinRoom, name]);

	// One pane: the camera preview beside the name, the devices and the way in.
	// A form, so Enter in the name field also enters the room.
	return (
		<section className="flex min-h-dvh w-full flex-col items-center gap-6 py-6 md:gap-10 md:py-10">
			<DeepSeaLogo className="text-glow text-4xl md:text-5xl" />

			<form
				className="panel my-auto grid w-full max-w-5xl gap-5 p-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-8 md:p-6 lg:p-8"
				onSubmit={(event) => {
					event.preventDefault();
					void handleEnterRoom();
				}}
			>
				<PeerTile
					name={name}
					stream={cameraStream}
					isSpeaking={false}
					className="aspect-video self-center"
				/>

				<div className="flex flex-col gap-5">
					<div className="space-y-2">
						<p className="text-xs font-semibold tracking-[0.2em] text-lure uppercase">
							Before you dive
						</p>
						<h2 className="font-display text-3xl">Finish a player setup</h2>
						<p className="text-soft">
							Enter your player’s name and test out your camera and microphone.
						</p>
					</div>

					<div className="space-y-2">
						<Label htmlFor="player-name">Your name</Label>
						<Input
							id="player-name"
							autoFocus
							autoComplete="nickname"
							onChange={(e) => setName(e.target.value)}
							value={name}
							placeholder="Enter your name"
						/>
					</div>

					<div className="flex flex-col gap-3">
						<DeviceSelect
							placeholder="Select camera"
							devices={cameraDevices}
							onSelectDevice={selectCamera}
							defaultDevice={currentCamera}
						>
							<Camera className="size-5 flex-none text-biolume" />
						</DeviceSelect>

						<DeviceSelect
							placeholder="Select microphone"
							devices={microphoneDevices}
							onSelectDevice={selectMicrophone}
							defaultDevice={currentMicrophone}
						>
							<Mic className="size-5 flex-none text-biolume" />
						</DeviceSelect>
					</div>

					<HeadphonesNotice />

					<LureButton type="submit" size="lg" className="mt-auto w-full">
						Enter the game room
					</LureButton>
				</div>
			</form>
		</section>
	);
};

export default JoinView;
