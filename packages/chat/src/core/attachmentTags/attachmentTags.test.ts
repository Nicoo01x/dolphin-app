import { describe, expect, it } from "bun:test";
import { withQuotedReplies } from "../quotedReplies/quotedReplies";
import {
	attachmentDisplayName,
	formatAttachmentTag,
	parseAttachmentTags,
} from "./attachmentTags";

function legacyPastedMessage(
	prompt: string,
	pastes: readonly string[],
): string {
	const blocks = pastes.map(
		(paste) =>
			`<pasted_text lines="${paste.split("\n").length}">\n${paste}\n</pasted_text>`,
	);
	return [prompt, ...blocks].filter(Boolean).join("\n\n");
}

describe("attachmentTags", () => {
	it("round-trips tags appended to a message and strips them from the text", () => {
		const message = [
			"look at these",
			formatAttachmentTag({
				path: ".dolphin/attachments/shot.png",
				type: "image/png",
			}),
			formatAttachmentTag({
				path: ".dolphin/attachments/notes.txt",
				type: 'text/plain" onerror="x',
			}),
		].join("\n");

		expect(parseAttachmentTags(message)).toEqual({
			text: "look at these",
			attachments: [
				{ path: ".dolphin/attachments/shot.png", type: "image/png" },
				{ path: ".dolphin/attachments/notes.txt", type: "" },
			],
			pastedTexts: [],
			quotes: [],
		});
	});

	it("leaves tags that point outside the workspace attachments folder as plain text", () => {
		const message = [
			'<attachment path=".dolphin/attachments/../../../etc/passwd" type="image/png" />',
			'<attachment path="/etc/hosts" type="image/png" />',
			'<attachment path=".dolphin/attachments/.." type="image/png" />',
		].join("\n");

		expect(parseAttachmentTags(message)).toEqual({
			text: message,
			attachments: [],
			pastedTexts: [],
			quotes: [],
		});
	});

	it("takes trailing pasted text off first, so a tag inside a paste stays in it", () => {
		const tag = formatAttachmentTag({
			path: ".dolphin/attachments/shot.png",
			type: "image/png",
		});
		const paste = `log line\n${tag}`;
		const message = legacyPastedMessage(`look\n${tag}`, [paste]);

		expect(parseAttachmentTags(message)).toEqual({
			text: "look",
			attachments: [
				{ path: ".dolphin/attachments/shot.png", type: "image/png" },
			],
			pastedTexts: [paste],
			quotes: [],
		});
	});

	it("keeps the attached name, escaped, and falls back to the file on disk without one", () => {
		const message = [
			formatAttachmentTag({
				path: ".dolphin/attachments/Dolphin-arm64__21_.dmg",
				type: "application/x-apple-diskimage",
				name: 'Dolphin-arm64 (21) "final" <v2>.dmg',
			}),
			formatAttachmentTag({
				path: ".dolphin/attachments/notes.txt",
				type: "text/plain",
				name: "notes.txt",
			}),
		].join("\n");

		expect(message).toContain(
			'name="Dolphin-arm64 (21) &quot;final&quot; &lt;v2&gt;.dmg"',
		);
		expect(message).not.toContain('name="notes.txt"');
		const { attachments } = parseAttachmentTags(message);
		expect(attachments.map(attachmentDisplayName)).toEqual([
			'Dolphin-arm64 (21) "final" <v2>.dmg',
			"notes.txt",
		]);
	});

	it("takes the leading quotes off, so a tag inside a quote stays in it", () => {
		const tag = formatAttachmentTag({
			path: ".dolphin/attachments/shot.png",
			type: "image/png",
		});
		const quote = `see ${tag}`;
		const message = [withQuotedReplies([quote], "why?"), tag].join("\n");

		expect(parseAttachmentTags(message)).toEqual({
			text: "why?",
			attachments: [
				{ path: ".dolphin/attachments/shot.png", type: "image/png" },
			],
			pastedTexts: [],
			quotes: [quote],
		});
	});
});
