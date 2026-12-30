import type { RendererProps } from "@dolphin/chat-ui/ChatMarkdown";

/**
 * An image an agent wrote, as a link: loading it by itself would let a hijacked
 * agent send what it read to any server through the address.
 */
export function ImageLink({
	alt,
	src,
}: RendererProps & { alt?: unknown; src?: unknown }) {
	const url = typeof src === "string" ? src : "";
	const label = (typeof alt === "string" && alt) || url;
	if (!/^https?:\/\//i.test(url)) return <span>{label}</span>;
	return (
		<a
			className="wrap-anywhere text-link underline-offset-2 hover:text-link-hover hover:underline"
			href={url}
			rel="noopener noreferrer"
			target="_blank"
			title={url}
		>
			{label}
		</a>
	);
}
