/** Bun's Glob answers with backslashes on Windows, and a command's path is split on "/". */
export function toPosixPath(path: string): string {
	return path.replaceAll("\\", "/");
}
