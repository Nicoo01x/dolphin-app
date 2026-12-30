/**
 * What reading a reply aloud says: its prose, one entry per paragraph. Code,
 * diagrams, tables, images and bare addresses are for the eyes only.
 */
export function speakableText(markdown: string): string[] {
	return markdown
		.replace(
			/^([ \t]*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^[ \t]*\2[`~]*[ \t]*$|$(?![\s\S]))/gm,
			"\n",
		)
		.replace(/^[ \t]*\|.*$/gm, "\n")
		.replace(/^[ \t]*(?:[-*_][ \t]*){3,}$/gm, "\n")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, "")
		.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
		.replace(/<?https?:\/\/[^\s>)]+>?/g, "")
		.replace(/<\/?[a-z][^>]*>/gi, "")
		.replace(/`+([^`\n]+)`+/g, "$1")
		.replace(
			/^[ \t]*(?:#{1,6}|>+|[-*+]|\d+[.)])[ \t]+(?:\[[ xX]\][ \t]+)?/gm,
			"\n",
		)
		.replace(/(\*\*|__|~~)(?=\S)([\s\S]*?\S)\1/g, "$2")
		.replace(/(?<![\w*])[*_](?=\S)([^*_\n]*\S)[*_](?![\w*])/g, "$1")
		.split(/\n\s*\n/)
		.map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
		.filter((paragraph) => /[\p{L}\p{N}]/u.test(paragraph));
}
