/** Windows has no socket files: Node listens on a named pipe there. */
export function isNamedPipePath(socketPath: string): boolean {
	return /^\\\\[.?]\\pipe\\/i.test(socketPath);
}
