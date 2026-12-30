/**
 * One id per request, reused while the same request is retried: the computer
 * drops a repeat, so an answer lost on the way back never starts the work twice.
 */
export function createCommandIds() {
	let pending: { request: string; id: string } | null = null;
	return {
		idFor(...parts: (string | null)[]): string {
			const request = JSON.stringify(parts);
			if (pending?.request !== request) {
				pending = { request, id: crypto.randomUUID() };
			}
			return pending.id;
		},
		done(): void {
			pending = null;
		},
	};
}
