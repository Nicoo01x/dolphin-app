// Adapted from SmoothUI's Agent Avatar (https://21st.dev/@educalvolpz/components/agent-avatar):
// same seed hash, PRNG and palette, drawn once as static cells instead of an animated canvas.

export const GENERATED_AVATAR_GRID_SIZE = 6;

const HUE_SPREAD = 45;

export interface GeneratedAvatarCell {
	x: number;
	y: number;
	fill: string;
}

export interface GeneratedAvatar {
	gridSize: number;
	cells: GeneratedAvatarCell[];
}

type Hsl = [hue: number, saturation: number, lightness: number];

export function hashAvatarSeed(seed: string): number {
	let hash = 0;
	for (const char of seed) {
		hash = ((hash << 5) - hash + (char.codePointAt(0) ?? 0)) | 0;
	}
	return Math.abs(hash);
}

function createRng(seed: number): () => number {
	let state = seed;
	return () => {
		state = (state + 0x6d_2b_79_f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
	};
}

function generatePalette(hash: number): [Hsl, Hsl, Hsl] {
	const rng = createRng(hash);
	const baseHue = rng() * 360;
	const saturation = 75 + rng() * 20;
	const spreadHue = () =>
		(baseHue - HUE_SPREAD + rng() * HUE_SPREAD * 2 + 360) % 360;
	return [
		[baseHue, saturation, 55 + rng() * 10],
		[spreadHue(), saturation - 5 + rng() * 10, 40 + rng() * 15],
		[spreadHue(), saturation - 10 + rng() * 15, 60 + rng() * 15],
	];
}

function round(value: number): number {
	return Math.round(value * 10) / 10;
}

export function generateAvatar(seed: string): GeneratedAvatar {
	const hash = hashAvatarSeed(seed.trim().toLowerCase());
	const palette = generatePalette(hash);
	const rng = createRng(hash + 1);
	const cells: GeneratedAvatarCell[] = [];

	for (let y = 0; y < GENERATED_AVATAR_GRID_SIZE; y++) {
		for (let x = 0; x < GENERATED_AVATAR_GRID_SIZE; x++) {
			const brightness = 0.3 + rng() * 0.7;
			const [hue, saturation, lightness] = palette[
				Math.floor(rng() * 3)
			] as Hsl;
			const finalLightness = Math.min(90, Math.max(20, lightness * brightness));
			const finalSaturation = Math.min(100, saturation + 5);
			cells.push({
				x,
				y,
				fill: `hsl(${round(hue)} ${round(finalSaturation)}% ${round(finalLightness)}%)`,
			});
		}
	}

	return { gridSize: GENERATED_AVATAR_GRID_SIZE, cells };
}

export function generatedAvatarSvg(seed: string): string {
	const { gridSize, cells } = generateAvatar(seed);
	const rects = cells
		.map(
			(cell) =>
				`<rect x="${cell.x}" y="${cell.y}" width="1.02" height="1.02" fill="${cell.fill}"/>`,
		)
		.join("");
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${gridSize} ${gridSize}" shape-rendering="crispEdges">${rects}</svg>`;
}
