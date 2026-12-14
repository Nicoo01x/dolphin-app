import { describe, expect, test } from "bun:test";
import {
	applyInterfaceFont,
	cleanFamily,
	interfaceFontStack,
	restoreInterfaceFont,
} from "./store";

describe("restoreInterfaceFont", () => {
	test("keeps a saved family and drops anything else", () => {
		expect(restoreInterfaceFont({ family: "  Inter " })).toBe("Inter");
		expect(restoreInterfaceFont({ family: 3 })).toBeNull();
		expect(restoreInterfaceFont(null)).toBeNull();
	});
});

describe("cleanFamily", () => {
	test("refuses a name that could break out of the CSS string", () => {
		expect(cleanFamily('Inter"; color: red')).toBeNull();
		expect(cleanFamily("Inter\\")).toBeNull();
		expect(cleanFamily("Inter\nBold")).toBeNull();
		expect(cleanFamily("a".repeat(501))).toBeNull();
		expect(cleanFamily("Segoe UI Variable")).toBe("Segoe UI Variable");
	});
});

describe("applyInterfaceFont", () => {
	test("sets both font variables and removes them on reset", () => {
		const values = new Map<string, string>();
		const root = {
			style: {
				setProperty: (name: string, value: string) => values.set(name, value),
				removeProperty: (name: string) => values.delete(name),
			},
		} as unknown as HTMLElement;

		applyInterfaceFont(root, "Inter");
		expect(values.get("--font-sans")).toBe(interfaceFontStack("Inter"));
		expect(values.get("--default-font-family")).toBe(
			interfaceFontStack("Inter"),
		);

		applyInterfaceFont(root, null);
		expect(values.size).toBe(0);
	});
});
