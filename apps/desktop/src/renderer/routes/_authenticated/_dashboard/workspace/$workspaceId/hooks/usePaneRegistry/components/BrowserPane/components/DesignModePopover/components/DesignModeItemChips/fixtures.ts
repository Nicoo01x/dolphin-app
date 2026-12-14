import type { DesignModePayload } from "shared/browser-design-mode";
import type { DesignModeItem } from "../../../../designModeStore";

function payload(
	tagName: string,
	text: string,
	reactComponents: string | null,
): DesignModePayload {
	return {
		page: {
			sanitizedUrl: "http://localhost:3000/settings",
			title: "Settings",
			viewportWidth: 1280,
			viewportHeight: 800,
			scrollX: 0,
			scrollY: 0,
			devicePixelRatio: 2,
		},
		target: {
			tagName,
			selector: tagName,
			elementPath: tagName,
			cssClasses: "",
			reactComponents,
			reactProps: null,
			sourceFile: null,
			textSnippet: text,
			htmlSnippet: `<${tagName}>${text}</${tagName}>`,
			attributes: {},
			accessibility: { role: null, accessibleName: text, ariaLabel: null },
			rectViewport: { x: 0, y: 0, width: 120, height: 32 },
			rectPage: { x: 0, y: 0, width: 120, height: 32 },
			computedStyles: {
				display: "block",
				position: "static",
				width: "120px",
				height: "32px",
				margin: "0px",
				padding: "0px",
				color: "rgb(0, 0, 0)",
				backgroundColor: "rgba(0, 0, 0, 0)",
				border: "",
				borderRadius: "0px",
				fontFamily: "Inter",
				fontSize: "13px",
				fontWeight: "400",
				lineHeight: "normal",
				textAlign: "start",
				zIndex: "auto",
			},
		},
		nearbyText: [],
		ancestorPath: [],
		screenshot: null,
	};
}

export const SAVE_BUTTON: DesignModeItem = {
	pickId: 1,
	payload: payload("button", "Save changes", "<SettingsForm> <SaveButton>"),
};

export const PLAN_HEADING: DesignModeItem = {
	pickId: 2,
	payload: payload("h2", "Billing plan", null),
};

export const LONG_LABEL: DesignModeItem = {
	pickId: 3,
	payload: payload(
		"p",
		"Members can invite collaborators to every workspace in this organization",
		null,
	),
};
