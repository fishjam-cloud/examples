import type { CSSProperties, FC } from 'react';

// The sea behind every view: water that darkens with depth, light from the
// surface, marine snow and a vignette. Decoration only, behind everything.

const ray = (left: string, width: string, angle: string, duration: string) =>
	({
		left,
		width,
		'--ray-angle': angle,
		'--ray-duration': duration,
	}) as CSSProperties;

// One layer of snow is a tile of a few dots, repeated; the layer is a tile
// taller than the screen and sinks by one tile, so the loop has no seam.
const dots = (points: [number, number][], radius: number) =>
	points
		.map(
			([x, y]) =>
				`radial-gradient(circle at ${x}% ${y}%, var(--snow) 0 ${radius}px, transparent ${radius + 0.6}px)`,
		)
		.join(', ');

const snow = (
	tile: number,
	duration: string,
	opacity: number,
	radius: number,
	points: [number, number][],
) =>
	({
		'--tile': `${tile}px`,
		'--snow-duration': duration,
		top: `-${tile}px`,
		opacity,
		backgroundImage: dots(points, radius),
		backgroundSize: `${tile}px ${tile}px`,
	}) as CSSProperties;

const Abyss: FC = () => (
	<div
		aria-hidden
		className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
	>
		<div
			className="absolute inset-0"
			style={{
				background: [
					'radial-gradient(110% 60% at 50% -12%, color-mix(in srgb, var(--colors-fishjam-blue-60) 34%, transparent), transparent 62%)',
					'linear-gradient(to bottom, var(--water-surface), var(--water-mid) 42%, var(--water-deep) 100%)',
				].join(', '),
			}}
		/>

		{[
			ray('12%', '22vw', '16deg', '17s'),
			ray('44%', '14vw', '-4deg', '13s'),
			ray('66%', '26vw', '-18deg', '21s'),
		].map((style) => (
			<div
				key={style.left}
				className="abyss-ray absolute -top-[5vh] h-[95vh]"
				style={{
					...style,
					background:
						'linear-gradient(to bottom, color-mix(in srgb, var(--colors-fishjam-blue-30) 15%, transparent), transparent 78%)',
					maskImage:
						'linear-gradient(to right, transparent, black 35%, black 65%, transparent)',
				}}
			/>
		))}

		<div
			className="abyss-snow absolute inset-x-0 bottom-0"
			style={snow(150, '150s', 0.3, 0.7, [
				[12, 18],
				[64, 41],
				[38, 77],
				[86, 88],
			])}
		/>
		<div
			className="abyss-snow absolute inset-x-0 bottom-0"
			style={snow(230, '90s', 0.45, 1.1, [
				[22, 64],
				[71, 12],
				[49, 36],
				[90, 59],
				[8, 93],
			])}
		/>
		<div
			className="abyss-snow absolute inset-x-0 bottom-0"
			style={snow(340, '55s', 0.6, 1.6, [
				[30, 22],
				[78, 70],
				[55, 95],
				[14, 52],
			])}
		/>

		<div
			className="absolute inset-0"
			style={{
				background:
					'radial-gradient(120% 90% at 50% 40%, transparent 55%, rgb(0 0 0 / 0.6) 100%)',
			}}
		/>
	</div>
);

export default Abyss;
