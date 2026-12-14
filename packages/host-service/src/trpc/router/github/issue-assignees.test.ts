import { describe, expect, it, mock } from "bun:test";
import type { Octokit } from "@octokit/rest";
import { TRPCError } from "@trpc/server";
import {
	CANNOT_ASSIGN_MESSAGE,
	createIssueAssigneesService,
	ghAssigneesClient,
	type IssueAssigneesClient,
	octokitAssigneesClient,
} from "./issue-assignees";

const REPO = { owner: "acme", name: "widgets", repoPath: "/repos/widgets" };

function user(login: string) {
	return { login, avatar_url: `https://avatars/${login}` };
}

function fakeClient(
	overrides: Partial<IssueAssigneesClient> = {},
): IssueAssigneesClient {
	return {
		listAssignees: mock(async () => [{ login: "ana", avatarUrl: null }]),
		setAssignees: mock(async (_repo, _number, logins: string[]) =>
			logins.map((login) => ({ login, avatarUrl: null })),
		),
		...overrides,
	};
}

describe("ghAssigneesClient", () => {
	it("reads every page of assignees through gh api", async () => {
		const firstPage = Array.from({ length: 100 }, (_, i) => user(`u${i}`));
		const execGh = mock(async (args: string[]) =>
			args[1]?.endsWith("page=1") ? firstPage : [user("last")],
		);
		const users = await ghAssigneesClient(execGh).listAssignees(REPO);
		expect(users).toHaveLength(101);
		expect(users[100]).toEqual({
			login: "last",
			avatarUrl: "https://avatars/last",
		});
		expect(execGh).toHaveBeenCalledTimes(2);
		expect(execGh.mock.calls[0]?.[0]).toEqual([
			"api",
			"repos/acme/widgets/assignees?per_page=100&page=1",
		]);
	});

	it("replaces assignees with one PATCH sent on stdin", async () => {
		const execGh = mock(async () => ({ assignees: [user("ana")] }));
		const result = await ghAssigneesClient(execGh).setAssignees(REPO, 7, [
			"ana",
		]);
		expect(result).toEqual([
			{ login: "ana", avatarUrl: "https://avatars/ana" },
		]);
		expect(execGh).toHaveBeenCalledWith(
			["api", "-X", "PATCH", "repos/acme/widgets/issues/7", "--input", "-"],
			{ cwd: "/repos/widgets", input: '{"assignees":["ana"]}' },
		);
	});
});

describe("octokitAssigneesClient", () => {
	it("lists and updates through the issues API", async () => {
		const listAssignees = mock(async () => ({ data: [user("ana")] }));
		const update = mock(async () => ({ data: { assignees: [] } }));
		const octokit = {
			issues: { listAssignees, update },
		} as unknown as Octokit;
		const client = octokitAssigneesClient(async () => octokit);
		expect(await client.listAssignees(REPO)).toEqual([
			{ login: "ana", avatarUrl: "https://avatars/ana" },
		]);
		expect(await client.setAssignees(REPO, 3, [])).toEqual([]);
		expect(update).toHaveBeenCalledWith({
			owner: "acme",
			repo: "widgets",
			issue_number: 3,
			assignees: [],
		});
	});
});

describe("issue assignees service", () => {
	it("caches the assignable users for a short time", async () => {
		let time = 0;
		const service = createIssueAssigneesService({
			now: () => time,
			ttlMs: 1000,
		});
		const client = fakeClient();
		await service.listAssignableUsers([client], REPO);
		time = 500;
		await service.listAssignableUsers([client], REPO);
		expect(client.listAssignees).toHaveBeenCalledTimes(1);
		time = 1500;
		await service.listAssignableUsers([client], REPO);
		expect(client.listAssignees).toHaveBeenCalledTimes(2);
	});

	it("falls back to the next client when gh fails", async () => {
		const service = createIssueAssigneesService();
		const gh = fakeClient({
			listAssignees: mock(async () => {
				throw new Error("gh: command not found");
			}),
		});
		const octokit = fakeClient();
		expect(await service.listAssignableUsers([gh, octokit], REPO)).toEqual([
			{ login: "ana", avatarUrl: null },
		]);
	});

	it("reports a 403 as FORBIDDEN without trying the next client", async () => {
		const service = createIssueAssigneesService();
		const gh = fakeClient({
			setAssignees: mock(async () => {
				throw Object.assign(new Error("Command failed"), {
					stderr: "gh: Must have admin rights to Repository. (HTTP 403)",
				});
			}),
		});
		const octokit = fakeClient();
		const error = await service
			.setIssueAssignees([gh, octokit], REPO, 1, ["ana"])
			.catch((caught: unknown) => caught);
		expect(error).toBeInstanceOf(TRPCError);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
		expect((error as TRPCError).message).toBe(CANNOT_ASSIGN_MESSAGE);
		expect(octokit.setAssignees).not.toHaveBeenCalled();
	});

	it("reports assignees that GitHub dropped in silence as FORBIDDEN", async () => {
		const service = createIssueAssigneesService();
		const client = fakeClient({ setAssignees: mock(async () => []) });
		const error = await service
			.setIssueAssignees([client], REPO, 1, ["ana"])
			.catch((caught: unknown) => caught);
		expect((error as TRPCError).code).toBe("FORBIDDEN");
	});

	it("accepts the same logins in another case and order", async () => {
		const service = createIssueAssigneesService();
		const client = fakeClient({
			setAssignees: mock(async () => [
				{ login: "Bo", avatarUrl: null },
				{ login: "ana", avatarUrl: null },
			]),
		});
		const result = await service.setIssueAssignees([client], REPO, 1, [
			"ANA",
			"bo",
		]);
		expect(result).toHaveLength(2);
	});
});
