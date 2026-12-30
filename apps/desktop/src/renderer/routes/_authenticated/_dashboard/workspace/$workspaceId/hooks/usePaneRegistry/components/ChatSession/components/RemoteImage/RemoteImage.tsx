import type { RendererProps } from "@dolphin/chat-ui/ChatMarkdown";
import { Trans, useLingui } from "@lingui/react/macro";
import { ImageIcon, ImageOff } from "lucide-react";
import { useRef, useState } from "react";
import { LOCAL_PATH_PREFIX } from "../../utils/remarkLocalPathLinks";
import { ChatLink } from "../ChatLink";

/** Images the reader asked for, so scrolling one out of view does not hide it again. */
const allowed = new Set<string>();

function webHost(src: string): string | null {
	try {
		const url = new URL(src);
		return /^https?:$/.test(url.protocol) ? url.host : null;
	} catch {
		return null;
	}
}

/**
 * An image an agent wrote. A web address waits for a click: loading it by
 * itself would let a hijacked agent send what it read to any server through
 * the address. A path opens as a file link.
 */
export function RemoteImage({
	alt,
	src,
}: RendererProps & { alt?: unknown; src?: unknown }) {
	const url = typeof src === "string" ? src : "";
	const label = typeof alt === "string" ? alt.trim() : "";

	if (/^(data:image\/|blob:)/i.test(url)) {
		return <img alt={label} className="my-1 max-w-full rounded-lg" src={url} />;
	}
	const host = webHost(url);
	if (!host) {
		if (!url || /^[a-z][a-z\d+.-]+:/i.test(url)) return <span>{label}</span>;
		return (
			<ChatLink href={LOCAL_PATH_PREFIX + encodeURIComponent(url)}>
				{label || url}
			</ChatLink>
		);
	}
	// Keyed, so a click on one address never carries over to the next.
	return <WebImage host={host} key={url} label={label} url={url} />;
}

function WebImage({
	host,
	label,
	url,
}: {
	host: string;
	label: string;
	url: string;
}) {
	const { t } = useLingui();
	const [state, setState] = useState<
		"waiting" | "loading" | "shown" | "failed"
	>(() => (allowed.has(url) ? "shown" : "waiting"));
	const buttonRef = useRef<HTMLButtonElement>(null);
	const load = () => {
		allowed.add(url);
		setState("loading");
	};

	if (state === "failed") {
		return (
			<span className="inline-flex flex-wrap items-center gap-1.5 text-muted-foreground text-xs">
				<ImageOff className="size-3.5 shrink-0" />
				<Trans>Couldn't load this image.</Trans>
				<button
					className="rounded-full bg-foreground/[0.06] px-2.5 py-0.5 text-foreground transition-colors hover:bg-foreground/[0.12]"
					onClick={load}
					type="button"
				>
					<Trans>Retry</Trans>
				</button>
				<ChatLink href={url}>{host}</ChatLink>
			</span>
		);
	}
	const loading = state === "loading";
	return (
		<>
			{state !== "shown" && (
				<button
					aria-disabled={loading}
					aria-label={
						label
							? t({ message: `Load the image "${label}" from ${host}` })
							: t({ message: `Load the image from ${host}` })
					}
					className="inline-flex max-w-full items-center gap-2 rounded-full bg-foreground/[0.06] px-3 py-1 text-left align-middle text-xs transition-colors hover:bg-foreground/[0.12] aria-disabled:cursor-default"
					onClick={loading ? undefined : load}
					ref={buttonRef}
					title={url}
					type="button"
				>
					<ImageIcon className="size-3.5 shrink-0 text-muted-foreground" />
					<span className="shrink-0">
						{loading ? <Trans>Loading…</Trans> : <Trans>Load image</Trans>}
					</span>
					{label && <span className="min-w-0 truncate">{label}</span>}
					<span className="min-w-0 truncate text-muted-foreground">{host}</span>
				</button>
			)}
			{state !== "waiting" && (
				<img
					alt={label}
					className={
						loading
							? "size-px opacity-0"
							: "my-1 max-w-full rounded-lg outline-none"
					}
					onError={() => {
						allowed.delete(url);
						setState("failed");
					}}
					onLoad={(event) => {
						if (!loading) return;
						// The button leaves the page now; its focus goes to what replaces it.
						if (document.activeElement === buttonRef.current) {
							event.currentTarget.focus();
						}
						setState("shown");
					}}
					referrerPolicy="no-referrer"
					src={url}
					tabIndex={-1}
				/>
			)}
		</>
	);
}
