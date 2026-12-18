/** How many times cheaper `model` is than `main` per token read; null when it is not. */
export function costRatio(
	rates: Readonly<Record<string, number>>,
	main: string | undefined,
	model: string | undefined,
): number | null {
	const mainRate = main ? rates[main] : undefined;
	const rate = model ? rates[model] : undefined;
	if (!mainRate || !rate) return null;
	const ratio = mainRate / rate;
	if (ratio < 1.1) return null;
	return ratio < 10 ? Math.round(ratio * 10) / 10 : Math.round(ratio);
}
