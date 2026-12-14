import andes from "./andes.webp";
import delaware from "./delaware.webp";
import desfiladero from "./desfiladero.webp";
import lago from "./lago.webp";
import meandro from "./meandro.webp";
import merced from "./merced.webp";
import sierra from "./sierra.webp";

export type ChatBackdrop = {
	readonly id: string;
	readonly url: string;
	readonly title: string;
	readonly artist: string;
	readonly year: number;
};

export const CHAT_BACKDROPS: readonly ChatBackdrop[] = [
	{
		id: "sierra",
		url: sierra,
		title: "Among the Sierra Nevada",
		artist: "Albert Bierstadt",
		year: 1868,
	},
	{
		id: "merced",
		url: merced,
		title: "Merced River",
		artist: "Albert Bierstadt",
		year: 1866,
	},
	{
		id: "desfiladero",
		url: desfiladero,
		title: "A Gorge in the Mountains",
		artist: "Sanford Robinson Gifford",
		year: 1862,
	},
	{
		id: "andes",
		url: andes,
		title: "Heart of the Andes",
		artist: "Frederic Edwin Church",
		year: 1859,
	},
	{
		id: "lago",
		url: lago,
		title: "Lake George",
		artist: "John Frederick Kensett",
		year: 1869,
	},
	{
		id: "meandro",
		url: meandro,
		title: "The Oxbow",
		artist: "Thomas Cole",
		year: 1836,
	},
	{
		id: "delaware",
		url: delaware,
		title: "Delaware Water Gap",
		artist: "George Inness",
		year: 1861,
	},
];

export function chatBackdrop(id: string | null): ChatBackdrop | null {
	return CHAT_BACKDROPS.find((backdrop) => backdrop.id === id) ?? null;
}
