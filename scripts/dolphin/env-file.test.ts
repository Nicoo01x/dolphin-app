import { describe, expect, it } from "bun:test";
import {
	allocatePorts,
	assertLocalDatabaseUrl,
	localEnvValues,
	readEnvVar,
	setEnvVars,
} from "./env-file";

describe("setEnvVars", () => {
	it("replaces existing keys in place and appends the missing ones", () => {
		const text = "# db\nDATABASE_URL=old\nOTHER=1\n";
		const next = setEnvVars(
			text,
			{ DATABASE_URL: "new", API_PORT: "47101" },
			"Dolphin",
		);
		expect(next).toBe(
			"# db\nDATABASE_URL=new\nOTHER=1\n\n# Dolphin\nAPI_PORT=47101\n",
		);
	});

	it("is idempotent", () => {
		const once = setEnvVars("A=1\n", { A: "2", B: "3" }, "Dolphin");
		expect(setEnvVars(once, { A: "2", B: "3" }, "Dolphin")).toBe(once);
	});
});

describe("readEnvVar", () => {
	it("returns the last value, as dotenv does", () => {
		expect(readEnvVar("A=1\nA=2\n", "A")).toBe("2");
		expect(readEnvVar("A=1\n", "B")).toBeUndefined();
	});
});

describe("localEnvValues", () => {
	it("points every app URL at the allocated ports", () => {
		const values = localEnvValues({
			ports: allocatePorts(47100),
			rootDir: "D:\\repo",
			database: "dolphin",
			pgPort: 5432,
		});
		expect(values.NEXT_PUBLIC_API_URL).toBe("http://localhost:47101");
		expect(values.API_PORT).toBe("47101");
		expect(values.DESKTOP_VITE_PORT).toBe("47105");
		expect(values.DATABASE_URL).toBe(
			"postgres://postgres:postgres@db.localtest.me:47110/dolphin",
		);
		expect(values.DATABASE_URL_UNPOOLED).toBe(
			"postgres://postgres:postgres@localhost:5432/dolphin",
		);
		expect(values.DOLPHIN_HOME_DIR).toBe("D:/repo/dolphin-dev-data");
		expect(values.DESKTOP_DISPLAY_NAME).toBe("Dolphin");
		expect(values.SKIP_ENV_VALIDATION).toBe("");
	});
});

describe("assertLocalDatabaseUrl", () => {
	it("accepts a Postgres on this machine", () => {
		expect(() =>
			assertLocalDatabaseUrl("postgres://postgres@localhost:5432/dolphin"),
		).not.toThrow();
		expect(() =>
			assertLocalDatabaseUrl("postgres://postgres@127.0.0.1:5432/dolphin"),
		).not.toThrow();
	});

	it("refuses a remote host and names only the host", () => {
		expect(() =>
			assertLocalDatabaseUrl(
				"postgres://user:secret@ep-cool.neon.tech/neondb?sslmode=require",
			),
		).toThrow("Refusing non-local database host: ep-cool.neon.tech");
	});
});
