import { expect, test } from "bun:test";
import { ChatMarkdown } from "@dolphin/chat-ui/ChatMarkdown";
import { renderToStaticMarkup } from "react-dom/server";
import { ImageLink } from "./ImageLink";

test("an image an agent writes is a link, never loaded by itself", () => {
	const html = renderToStaticMarkup(
		<ChatMarkdown complete components={{ img: ImageLink }}>
			{
				"![chart](https://example.com/p?d=1)\n\n<img src='https://example.com/q'>"
			}
		</ChatMarkdown>,
	);
	expect(html).not.toContain("<img");
	expect(html).toContain('href="https://example.com/p?d=1"');
	expect(html).toContain(">chart</a>");
});
