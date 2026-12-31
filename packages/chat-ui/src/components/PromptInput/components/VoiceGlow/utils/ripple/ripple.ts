import { SWEEP } from "../sweep";

const SVG = "http://www.w3.org/2000/svg";
/** How far the letters move at most, in pixels. */
const PUSH = 15;
/** Room around the element for what is pushed out of it. */
const MARGIN = 24;

export interface Ripple {
	/** Places the arc by the height of its middle, in viewport pixels. */
	moveTo(middleY: number): void;
	dispose(): void;
}

/** The arc as a displacement map: up ahead of the light, down behind it. */
function drawMap(
	width: number,
	left: number,
	thickness: number,
): { url: string; height: number; middle: number } | null {
	const windowWidth = window.innerWidth;
	const sag = SWEEP.sag * window.innerHeight;
	const height = Math.ceil(thickness * 6 + sag);
	const middle = thickness * 3;
	// Smooth enough to be drawn small and stretched.
	const step = 4;
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.ceil(width / step));
	canvas.height = Math.max(1, Math.ceil(height / step));
	const context = canvas.getContext("2d");
	if (!context) return null;
	const image = context.createImageData(canvas.width, canvas.height);
	for (let column = 0; column < canvas.width; column += 1) {
		const across = ((left + column * step) / windowWidth - 0.5) * 2;
		const center = middle + sag * across * across;
		for (let row = 0; row < canvas.height; row += 1) {
			const distance = (row * step - center) / thickness;
			const push = distance * Math.exp(0.5 - (distance * distance) / 2);
			const at = (row * canvas.width + column) * 4;
			image.data[at] = 128;
			image.data[at + 1] = 128 - push * 127;
			image.data[at + 2] = 128;
			image.data[at + 3] = 255;
		}
	}
	context.putImageData(image, 0, 0);
	return { url: canvas.toDataURL(), height, middle };
}

function node(name: string, attributes: Record<string, string | number>) {
	const element = document.createElementNS(SVG, name);
	for (const [key, value] of Object.entries(attributes))
		element.setAttribute(key, String(value));
	return element;
}

let count = 0;

/** Bends an element like water as the arc of light goes over it. */
export function createRipple(element: HTMLElement): Ripple | null {
	const rect = element.getBoundingClientRect();
	const thickness = SWEEP.spread * window.innerHeight * 0.7;
	const map = drawMap(rect.width + MARGIN * 2, rect.left - MARGIN, thickness);
	if (!map) return null;
	count += 1;
	const id = `voice-ripple-${count}`;
	const area = {
		x: -MARGIN,
		y: -MARGIN,
		width: rect.width + MARGIN * 2,
		height: rect.height + MARGIN * 2,
	};
	const svg = node("svg", { width: 0, height: 0, "aria-hidden": "true" });
	svg.style.position = "fixed";
	const filter = node("filter", {
		id,
		filterUnits: "userSpaceOnUse",
		primitiveUnits: "userSpaceOnUse",
		// The map holds distances, not colors.
		"color-interpolation-filters": "sRGB",
		...area,
	});
	const arc = node("feImage", {
		href: map.url,
		preserveAspectRatio: "none",
		x: area.x,
		y: 0,
		width: area.width,
		height: map.height,
		result: "arc",
	});
	filter.append(
		node("feFlood", { "flood-color": "rgb(128 128 128)", result: "still" }),
		arc,
		node("feComposite", {
			in: "arc",
			in2: "still",
			operator: "over",
			result: "map",
		}),
		node("feDisplacementMap", {
			in: "SourceGraphic",
			in2: "map",
			scale: PUSH * 2,
			xChannelSelector: "R",
			yChannelSelector: "G",
		}),
	);
	svg.append(filter);
	document.body.append(svg);
	const previous = element.style.filter;
	let bent = false;

	return {
		moveTo(middleY) {
			const top = middleY - map.middle - rect.top;
			const over = top < area.height && top + map.height > area.y;
			if (over) arc.setAttribute("y", String(top));
			if (over === bent) return;
			bent = over;
			element.style.filter = over ? `url(#${id})` : previous;
		},
		dispose() {
			if (bent) element.style.filter = previous;
			svg.remove();
		},
	};
}
