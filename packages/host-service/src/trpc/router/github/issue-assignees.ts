import type { Octokit } from "@octokit/rest";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { isGithubRateLimitError } from "../../../runtime/pull-requests/utils/github-errors";
import type { ExecGh } from "../workspace-creation/utils/exec-gh";

export interface AssignableUser {
	login: string;
	avatarUrl: string | null;
}

export interface AssigneeRepo {
	owner: string;
	name: string;
	repoPath?: string;
}

export interface IssueAssigneesClient {
	listAssignees(repo: AssigneeRepo): Promise<AssignableUser[]>;
	setAssignees(
		repo: AssigneeRepo,
		issueNumber: number,
		logins: string[],
	): Promise<AssignableUser[]>;
}

export const CANNOT_ASSIGN_MESSAGE =
	"You can't assign issues in this repository.";

const PAGE_SIZE = 100;
const MAX_PAGES = 10;
const CACHE_TTL_MS = 60_000;
const CACHE_LIMIT = 50;

const restUserSchema = z.object({
	login: z.string(),
	avatar_url: z.string().nullable().optional(),
});
const restUsersSchema = z.array(restUserSchema);
const restIssueSchema = z.object({
	assignees: z.array(restUserSchema).nullable().optional(),
});

function toUser(user: z.infer<typeof restUserSchema>): AssignableUser {
	return { login: user.login, avatarUrl: user.avatar_url ?? null };
}

async function readAllPages(
	readPage: (page: number) => Promise<unknown>,
): Promise<AssignableUser[]> {
	const users: AssignableUser[] = [];
	for (let page = 1; page <= MAX_PAGES; page++) {
		const batch = restUsersSchema.parse(await readPage(page));
		users.push(...batch.map(toUser));
		if (batch.length < PAGE_SIZE) break;
	}
	return users;
}

export function ghAssigneesClient(execGh: ExecGh): IssueAssigneesClient {
	return {
		listAssignees: (repo) =>
			readAllPages((page) =>
				execGh(
					[
						"api",
						`repos/${repo.owner}/${repo.name}/assignees?per_page=${PAGE_SIZE}&page=${page}`,
					],
					{ cwd: repo.repoPath },
				),
			),
		setAssignees: async (repo, issueNumber, logins) => {
			const raw = await execGh(
				[
					"api",
					"-X",
					"PATCH",
					`repos/${repo.owner}/${repo.name}/issues/${issueNumber}`,
					"--input",
					"-",
				],
				{ cwd: repo.repoPath, input: JSON.stringify({ assignees: logins }) },
			);
			return (restIssueSchema.parse(raw).assignees ?? []).map(toUser);
		},
	};
}

export function octokitAssigneesClient(
	getOctokit: () => Promise<Octokit>,
): IssueAssigneesClient {
	return {
		listAssignees: async (repo) => {
			const octokit = await getOctokit();
			return readAllPages(
				async (page) =>
					(
						await octokit.issues.listAssignees({
							owner: repo.owner,
							repo: repo.name,
							per_page: PAGE_SIZE,
							page,
						})
					).data,
			);
		},
		setAssignees: async (repo, issueNumber, logins) => {
			const octokit = await getOctokit();
			const { data } = await octokit.issues.update({
				owner: repo.owner,
				repo: repo.name,
				issue_number: issueNumber,
				assignees: logins,
			});
			return (restIssueSchema.parse(data).assignees ?? []).map(toUser);
		},
	};
}

function errorText(error: unknown): string {
	if (typeof error !== "object" || error === null) return String(error);
	const record = error as { message?: unknown; stderr?: unknown };
	return [record.message, record.stderr]
		.filter((part): part is string => typeof part === "string")
		.join("\n");
}

function statusOf(error: unknown): number | null {
	if (typeof error !== "object" || error === null) return null;
	const status = (error as { status?: unknown }).status;
	return typeof status === "number" ? status : null;
}

/** A 403 from either path: Octokit sets `status`, gh prints `HTTP 403`. */
export function isForbiddenError(error: unknown): boolean {
	if (isGithubRateLimitError(error)) return false;
	return statusOf(error) === 403 || /\bHTTP 403\b/.test(errorText(error));
}

function isInvalidAssigneeError(error: unknown): boolean {
	return statusOf(error) === 422 || /\bHTTP 422\b/.test(errorText(error));
}

export function cannotAssignError(cause?: unknown): TRPCError {
	return new TRPCError({
		code: "FORBIDDEN",
		message: CANNOT_ASSIGN_MESSAGE,
		cause,
	});
}

/**
 * Runs the call through `gh` first and then Octokit, as the issue search does.
 * A 403 or 422 is GitHub's answer, not a broken `gh`, so it is not retried.
 */
async function withFallback<T>(
	clients: IssueAssigneesClient[],
	call: (client: IssueAssigneesClient) => Promise<T>,
): Promise<T> {
	let lastError: unknown = new Error("No GitHub client is available.");
	for (const client of clients) {
		try {
			return await call(client);
		} catch (error) {
			if (isForbiddenError(error)) throw cannotAssignError(error);
			if (isInvalidAssigneeError(error)) {
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: errorText(error) || "GitHub rejected the assignees.",
					cause: error,
				});
			}
			if (isGithubRateLimitError(error)) throw error;
			lastError = error;
		}
	}
	throw lastError;
}

function sameLogins(left: string[], right: string[]): boolean {
	const normalize = (logins: string[]) =>
		[...new Set(logins.map((login) => login.toLowerCase()))].sort().join(",");
	return normalize(left) === normalize(right);
}

export function createIssueAssigneesService(
	options: { now?: () => number; ttlMs?: number } = {},
) {
	const now = options.now ?? Date.now;
	const ttlMs = options.ttlMs ?? CACHE_TTL_MS;
	const cache = new Map<string, { at: number; users: AssignableUser[] }>();

	return {
		async listAssignableUsers(
			clients: IssueAssigneesClient[],
			repo: AssigneeRepo,
		): Promise<AssignableUser[]> {
			const key = `${repo.owner}/${repo.name}`.toLowerCase();
			const cached = cache.get(key);
			if (cached && now() - cached.at < ttlMs) return cached.users;
			const users = await withFallback(clients, (client) =>
				client.listAssignees(repo),
			);
			cache.delete(key);
			cache.set(key, { at: now(), users });
			if (cache.size > CACHE_LIMIT) {
				const oldest = cache.keys().next().value;
				if (oldest !== undefined) cache.delete(oldest);
			}
			return users;
		},

		/**
		 * Replaces the issue's assignees. Without push access GitHub answers 200
		 * and drops the assignees in silence, so the result is checked.
		 */
		async setIssueAssignees(
			clients: IssueAssigneesClient[],
			repo: AssigneeRepo,
			issueNumber: number,
			logins: string[],
		): Promise<AssignableUser[]> {
			const assignees = await withFallback(clients, (client) =>
				client.setAssignees(repo, issueNumber, logins),
			);
			if (
				!sameLogins(
					assignees.map((user) => user.login),
					logins,
				)
			) {
				throw cannotAssignError();
			}
			return assignees;
		},
	};
}
