import { i18n } from "@dolphin/i18n";
import { MAX_INLINE_ATTACHMENT_BYTES } from "@dolphin/shared/attachment-limits";
import {
	WORKSPACE_ATTACHMENTS_DIR,
	WORKSPACE_ATTACHMENTS_GITIGNORE,
} from "@dolphin/shared/workspace-attachments";
import type { workspaceTrpc } from "@dolphin/workspace-client";
import { msg } from "@lingui/core/macro";
import type { DesignModePayload } from "shared/browser-design-mode";
import { formatDesignModeContextMarkdown } from "./designModePrompt";

/** Imperative host-service client (`workspaceTrpc.useUtils().client`). */
type WorkspaceTrpcClient = ReturnType<typeof workspaceTrpc.useUtils>["client"];

const PNG_DATA_URL_PREFIX = "data:image/png;base64,";

export function isSendableScreenshot(dataUrl: string): boolean {
	return (
		dataUrl.startsWith(PNG_DATA_URL_PREFIX) &&
		(dataUrl.length * 3) / 4 <= MAX_INLINE_ATTACHMENT_BYTES
	);
}

/** Element screenshot as a PNG file for a chat composer attachment. */
export function designModeScreenshotFile(
	dataUrl: string,
	name: string,
): File | null {
	if (!isSendableScreenshot(dataUrl)) return null;
	const bytes = Uint8Array.from(
		atob(dataUrl.slice(PNG_DATA_URL_PREFIX.length)),
		(char) => char.charCodeAt(0),
	);
	return new File([bytes], name, { type: "image/png" });
}

function joinAbsolutePath(parentAbsolutePath: string, name: string): string {
	const separator = parentAbsolutePath.includes("\\") ? "\\" : "/";
	return `${parentAbsolutePath.replace(/[\\/]+$/, "")}${separator}${name}`;
}

interface DesignModeAttachmentPaths {
	/** Repo-relative path of the context markdown file. */
	contextPath: string;
	/** Repo-relative path of each element's screenshot PNG, in element order;
	 *  null where none was captured or screenshots were not written. */
	screenshotPaths: (string | null)[];
}

/**
 * Stage the design-mode selection for the agent: the full context of every
 * picked element as one markdown file, plus each element screenshot that was
 * captured (unless `writeScreenshots` is false: a chat gets them as images). Files land in
 * the workspace attachments dir (the same drop zone agent launches use) so the
 * one-line terminal prompt can reference them by repo-relative path.
 *
 * Goes through the host-service filesystem router, which owns the workspace
 * records in host.db.
 */
export async function writeDesignModeAttachments({
	client,
	workspaceId,
	paneId,
	payloads,
	comment,
	writeScreenshots = true,
}: {
	client: WorkspaceTrpcClient;
	workspaceId: string;
	/** Browser pane the element was picked in, for the live-verify hints. */
	paneId: string;
	payloads: readonly DesignModePayload[];
	comment: string;
	writeScreenshots?: boolean;
}): Promise<DesignModeAttachmentPaths> {
	const workspace = await client.workspace.get.query({ id: workspaceId });
	if (!workspace?.worktreePath) {
		throw new Error("Workspace path not found");
	}

	const attachmentsDirectory = joinAbsolutePath(
		workspace.worktreePath,
		WORKSPACE_ATTACHMENTS_DIR,
	);
	await client.filesystem.createDirectory.mutate({
		workspaceId,
		absolutePath: attachmentsDirectory,
		recursive: true,
	});
	await client.filesystem.writeFile.mutate({
		workspaceId,
		absolutePath: joinAbsolutePath(attachmentsDirectory, ".gitignore"),
		content: WORKSPACE_ATTACHMENTS_GITIGNORE,
		options: { create: true, overwrite: false },
	});

	// Timestamp alone can collide across rapid sends; suffix for uniqueness.
	const baseName = `design-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
	const contextName = `${baseName}.md`;
	const context = formatDesignModeContextMarkdown(payloads, comment, {
		workspaceId,
		paneId,
	});
	if (new TextEncoder().encode(context).length > MAX_INLINE_ATTACHMENT_BYTES) {
		throw new Error(
			i18n._(
				msg({ message: "The picked elements' context is too large to send" }),
			),
		);
	}
	await client.filesystem.writeFile.mutate({
		workspaceId,
		absolutePath: joinAbsolutePath(attachmentsDirectory, contextName),
		content: context,
	});

	const screenshotPaths: (string | null)[] = [];
	for (const [index, payload] of payloads.entries()) {
		const dataUrl = writeScreenshots ? payload.screenshot?.dataUrl : undefined;
		if (!dataUrl || !isSendableScreenshot(dataUrl)) {
			screenshotPaths.push(null);
			continue;
		}
		const screenshotName =
			payloads.length === 1
				? `${baseName}.png`
				: `${baseName}-${index + 1}.png`;
		await client.filesystem.writeFile.mutate({
			workspaceId,
			absolutePath: joinAbsolutePath(attachmentsDirectory, screenshotName),
			content: {
				kind: "base64",
				data: dataUrl.slice(PNG_DATA_URL_PREFIX.length),
			},
		});
		screenshotPaths.push(`${WORKSPACE_ATTACHMENTS_DIR}/${screenshotName}`);
	}

	return {
		contextPath: `${WORKSPACE_ATTACHMENTS_DIR}/${contextName}`,
		screenshotPaths,
	};
}
