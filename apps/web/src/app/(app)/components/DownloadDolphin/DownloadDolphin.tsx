import { COMPANY } from "@dolphin/shared/constants";
import { Button } from "@dolphin/ui/button";
import { msg } from "@lingui/core/macro";
import { Download, Globe } from "lucide-react";
import { headers } from "next/headers";
import { FaGithub } from "react-icons/fa";
import { initServerI18n } from "@/lib/i18n-server";
import { DOWNLOAD_URLS, detectDesktopPlatform } from "./utils/desktopDownload";

export async function DownloadDolphin() {
	const i18n = await initServerI18n();
	const platform = detectDesktopPlatform((await headers()).get("user-agent"));
	const downloadLabel = {
		windows: i18n._(msg({ message: "Download for Windows" })),
		mac: i18n._(msg({ message: "Download for Mac" })),
		linux: i18n._(msg({ message: "Download for Linux" })),
	}[platform];

	return (
		<div className="flex flex-col gap-8">
			<div className="flex flex-col items-center gap-6 text-center">
				<div>
					<h1 className="mb-3 text-3xl font-medium">
						{i18n._(
							msg({
								message: "Download Dolphin",
							}),
						)}
					</h1>
					<p className="text-muted-foreground">
						{i18n._(
							msg({
								message:
									"Use the desktop app to start running parallel coding agents.",
							}),
						)}
					</p>
				</div>

				<div className="flex flex-wrap justify-center gap-3">
					<Button size="lg" className="gap-2" asChild>
						<a href={DOWNLOAD_URLS[platform]}>
							{downloadLabel}
							<Download className="size-5" />
						</a>
					</Button>
					{process.env.AGENTS_ENABLED ? (
						<Button variant="outline" size="lg" className="gap-2" asChild>
							<a href="/agents">
								{i18n._(
									msg({
										message: "Open in browser",
									}),
								)}
								<Globe className="size-5" />
							</a>
						</Button>
					) : null}
					<Button variant="outline" size="lg" className="gap-2" asChild>
						<a
							href={COMPANY.GITHUB_URL}
							target="_blank"
							rel="noopener noreferrer"
						>
							{i18n._(
								msg({
									message: "Star on GitHub",
								}),
							)}
							<FaGithub className="size-5" />
						</a>
					</Button>
				</div>
			</div>
		</div>
	);
}
