"use client";

import { Button } from "@dolphin/ui/button";
import { Spinner } from "@dolphin/ui/spinner";
import { Trans, useLingui } from "@lingui/react/macro";
import { ArrowLeft, Check, Copy, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
	DOWNLOAD_URLS,
	detectDesktopPlatform,
} from "@/app/(app)/components/DownloadDolphin/utils/desktopDownload";

const CONNECT_COMMAND = "dolphin connect";
const COPIED_MS = 1_600;

export function ConnectComputer({ onBack }: { onBack?: () => void }) {
	const { t } = useLingui();
	const [downloadUrl, setDownloadUrl] = useState<string>(DOWNLOAD_URLS.windows);
	const [copied, setCopied] = useState(false);
	const heading = useRef<HTMLHeadingElement>(null);

	const replacesList = onBack !== undefined;
	useEffect(() => {
		if (replacesList) heading.current?.focus();
	}, [replacesList]);

	useEffect(() => {
		setDownloadUrl(DOWNLOAD_URLS[detectDesktopPlatform(navigator.userAgent)]);
	}, []);

	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(false), COPIED_MS);
		return () => clearTimeout(timer);
	}, [copied]);

	const copy = () =>
		navigator.clipboard.writeText(CONNECT_COMMAND).then(
			() => setCopied(true),
			() => setCopied(false),
		);

	return (
		<div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 px-5 py-10">
			<div className="flex flex-col gap-3">
				{onBack && (
					<Button
						className="-ml-3 h-11 self-start rounded-full md:h-9"
						onClick={onBack}
						variant="ghost"
					>
						<ArrowLeft className="size-4" />
						<Trans>Back</Trans>
					</Button>
				)}
				<h1
					className="text-balance font-medium text-3xl tracking-tight outline-none"
					ref={heading}
					tabIndex={-1}
				>
					<Trans>Connect your computer</Trans>
				</h1>
				<p className="max-w-[52ch] text-muted-foreground">
					<Trans>
						Your agents run on your computer. Connect it once, then follow and
						answer them from any browser, your phone included.
					</Trans>
				</p>
			</div>

			<ol className="flex flex-col gap-2">
				<li className="flex flex-col gap-4 rounded-3xl bg-muted p-5 sm:flex-row sm:items-center">
					<div className="flex-1">
						<h2 className="font-medium">
							<Trans>Install Dolphin on that computer</Trans>
						</h2>
						<p className="mt-1 text-muted-foreground text-sm">
							<Trans>Sign in there with this same account.</Trans>
						</p>
					</div>
					<Button
						asChild
						className="h-11 rounded-full px-5 transition active:scale-[0.98]"
					>
						<a href={downloadUrl}>
							<Download className="size-4" />
							<Trans>Download</Trans>
						</a>
					</Button>
				</li>
				<li className="rounded-3xl bg-muted p-5">
					<h2 className="font-medium">
						<Trans>Turn on remote access</Trans>
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						<Trans>
							In Dolphin, open Settings, then Security, and turn on "Allow
							remote access to this device via relay".
						</Trans>
					</p>
					<p className="mt-4 text-muted-foreground text-sm">
						<Trans>
							On a server without a screen, use the Dolphin command:
						</Trans>
					</p>
					<div className="mt-2 flex items-center gap-2 rounded-2xl bg-background py-1 pr-1 pl-4">
						<code className="min-w-0 flex-1 truncate font-mono text-sm">
							{CONNECT_COMMAND}
						</code>
						<Button
							aria-label={
								copied
									? t({ message: "Copied" })
									: t({ message: "Copy command" })
							}
							className="size-11 rounded-xl transition active:scale-[0.96]"
							onClick={copy}
							size="icon"
							variant="ghost"
						>
							{copied ? (
								<Check className="size-4" />
							) : (
								<Copy className="size-4" />
							)}
						</Button>
					</div>
				</li>
			</ol>

			<p
				aria-live="polite"
				className="flex items-center gap-2.5 text-muted-foreground text-sm"
			>
				<Spinner className="size-4" />
				<Trans>Waiting for a computer. It shows up here by itself.</Trans>
			</p>
		</div>
	);
}
