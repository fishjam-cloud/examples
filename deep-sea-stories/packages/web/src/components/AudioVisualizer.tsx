import { type FC, useEffect, useRef, useState } from 'react';

export type AudioVisualizerProps = {
	stream: MediaStream | null | undefined;
	barColor?: string;
	barWidth?: number;
	barGap?: number;
	// How loud the stream is, 0 to 1, on every frame: for things that move with
	// the voice without a render each time (the Storyteller's lure).
	onLevel?: (level: number) => void;
};

const AudioVisualizer: FC<AudioVisualizerProps> = ({
	stream,
	barColor,
	barWidth = 3,
	barGap = 2,
	onLevel,
}) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const onLevelRef = useRef(onLevel);

	useEffect(() => {
		onLevelRef.current = onLevel;
	}, [onLevel]);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const animationRef = useRef<number | undefined>(undefined);
	const analyserRef = useRef<AnalyserNode | undefined>(undefined);
	const audioContextRef = useRef<AudioContext | undefined>(undefined);
	const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const updateDimensions = () => {
			const rect = container.getBoundingClientRect();
			setDimensions({
				width: Math.floor(rect.width),
				height: Math.floor(rect.height),
			});
		};

		updateDimensions();

		const resizeObserver = new ResizeObserver(() => {
			updateDimensions();
		});

		resizeObserver.observe(container);

		return () => {
			resizeObserver.disconnect();
		};
	}, []);

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext('2d');
		if (!canvas || !ctx) return;

		const { width: canvasWidth, height: canvasHeight } = dimensions;
		const color =
			barColor ?? getComputedStyle(canvas).getPropertyValue('--voice').trim();

		if (!stream) {
			// Silence: a faint dotted line through the middle, drawn once.
			onLevelRef.current?.(0);
			ctx.clearRect(0, 0, canvasWidth, canvasHeight);

			const totalBarWidth = barWidth + barGap;
			const barCount = Math.floor(canvasWidth / totalBarWidth);
			const dot = Math.min(barWidth, 2);

			ctx.fillStyle = color;
			ctx.globalAlpha = 0.3;
			for (let i = 0; i < barCount; i += 2) {
				ctx.fillRect(i * totalBarWidth, (canvasHeight - dot) / 2, dot, dot);
			}
			ctx.globalAlpha = 1.0;
			return;
		}

		if (!audioContextRef.current) {
			audioContextRef.current = new AudioContext();
		}
		const analyser = audioContextRef.current.createAnalyser();
		const source = audioContextRef.current.createMediaStreamSource(stream);

		analyser.fftSize = 512;
		analyser.smoothingTimeConstant = 0.75;
		source.connect(analyser);

		analyserRef.current = analyser;

		const bufferLength = analyser.frequencyBinCount;
		const dataArray = new Uint8Array(bufferLength);

		const draw = () => {
			animationRef.current = requestAnimationFrame(draw);

			analyser.getByteFrequencyData(dataArray);

			ctx.clearRect(0, 0, canvasWidth, canvasHeight);

			const totalBarWidth = barWidth + barGap;
			const barCount = Math.floor(canvasWidth / totalBarWidth);

			// Focus on speech frequencies (roughly 20-40% of the frequency spectrum)
			// This corresponds to approximately 80Hz-3000Hz range
			const speechRangeStart = 0;
			const speechRangeEnd = Math.floor(bufferLength * 0.35); // Focus on lower 35% of frequencies
			const speechRange = speechRangeEnd - speechRangeStart;

			let sum = 0;
			for (let i = speechRangeStart; i < speechRangeEnd; i++)
				sum += dataArray[i];
			onLevelRef.current?.(Math.min(1, (sum / speechRange / 255) * 1.8));

			for (let i = 0; i < barCount; i++) {
				const dataIndex =
					Math.floor((i / barCount) * speechRange) + speechRangeStart;

				let amplitude = dataArray[dataIndex] / 256;

				amplitude = Math.min(1, amplitude);

				// A voice wave: bars grow from the middle, rounded, never less than
				// a sliver, so a quiet Storyteller still shows a line.
				const barHeight = Math.max(2, amplitude * canvasHeight);
				const y = (canvasHeight - barHeight) / 2;

				const x = i * totalBarWidth;

				ctx.fillStyle = color;
				ctx.globalAlpha = 0.35 + amplitude * 0.65;
				ctx.beginPath();
				ctx.roundRect(x, y, barWidth, barHeight, barWidth / 2);
				ctx.fill();
			}
			ctx.globalAlpha = 1.0;
		};

		draw();

		return () => {
			if (animationRef.current) {
				cancelAnimationFrame(animationRef.current);
			}
		};
	}, [stream, dimensions, barColor, barWidth, barGap]);

	useEffect(() => {
		return () => {
			// Clean up AudioContext on unmount
			if (audioContextRef.current?.state !== 'closed') {
				audioContextRef.current?.close();
			}
		};
	}, []);

	return (
		<div ref={containerRef} className="w-full h-full">
			{dimensions.width > 0 && dimensions.height > 0 && (
				<canvas
					ref={canvasRef}
					width={dimensions.width}
					height={dimensions.height}
					className="rounded-lg"
					style={{
						width: `${dimensions.width}px`,
						height: `${dimensions.height}px`,
						display: 'block',
					}}
				/>
			)}
		</div>
	);
};

export default AudioVisualizer;
