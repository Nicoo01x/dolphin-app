# Dolphin TypeScript SDK

Typed wrapper around the Dolphin API for cloud workspaces: sandboxes Dolphin runs for your organization, and the terminals and agents inside them. Follows the `dolphin` CLI — same procedures, same shapes.

## Install

```bash
npm install @dolphin/sdk
# or: bun add @dolphin/sdk
```

## Quickstart

```ts
import Dolphin from '@dolphin/sdk';

const client = new Dolphin({
  apiKey: process.env.DOLPHIN_API_KEY,             // sk_live_…
  organizationId: process.env.DOLPHIN_ORGANIZATION_ID, // required for most resources
});

// Start a cloud workspace from an environment, with an agent on first boot
const workspace = await client.workspaces.create({
  environment: 'web',          // id or name; defaults to the first with repositories
  agent: 'claude',
  prompt: 'Fix the flaky login test',
});

// Provisioning runs in the background: wait for it to finish
let current = workspace;
while (current.status === 'provisioning') {
  await new Promise((resolve) => setTimeout(resolve, 5_000));
  const next = await client.workspaces.retrieve(workspace.id);
  if (!next) throw new Error('Workspace was deleted');
  current = next;
}
if (current.status === 'failed') throw new Error('Workspace failed to start');

// Drive it: open a terminal, launch another agent, read its screen
const { terminalId } = await client.terminals.create({ workspaceId: workspace.id, command: 'bun test' });
const { sessionId } = await client.agents.create({ workspaceId: workspace.id, agent: 'codex', prompt: 'Review the diff' });
const screen = await client.terminals.read({ workspaceId: workspace.id, terminalId: sessionId });

// Tasks
const task = await client.tasks.create({ title: 'Wire up auth', priority: 'high' });
await client.tasks.update({ id: task.id, statusId: '<uuid>' });

// Tear the sandbox down when you are done
await client.workspaces.delete(workspace.id);
```

Both `apiKey` and `organizationId` are picked up automatically from `DOLPHIN_API_KEY` / `DOLPHIN_ORGANIZATION_ID` environment variables — you can omit them in the constructor.

Find your `organizationId` via `dolphin organization list` in the CLI, or in the URL of any org dashboard.

## Configuration

```ts
const client = new Dolphin({
  apiKey: 'sk_live_…',
  organizationId: '…',
  baseURL: 'https://api.odolphin.tech',     // override for staging / self-hosted
  timeout: 60_000,
  maxRetries: 2,
  logLevel: 'warn',                       // 'off' | 'error' | 'warn' | 'info' | 'debug'
});
```

Keys starting with `sk_live_` or `sk_test_` are sent as `x-api-key`; anything else as `Authorization: Bearer <token>`.

## Errors

```ts
import { APIError, NotFoundError, RateLimitError } from '@dolphin/sdk';

try {
  await client.tasks.create({ title: '' });
} catch (err) {
  if (err instanceof RateLimitError) { /* 429 — already retried up to maxRetries */ }
  if (err instanceof APIError)       { /* err.status, err.headers, err.error (parsed body) */ }
}
```

## Two transport paths

Most methods hit `api.odolphin.tech` directly. `terminals.*` and `agents.create` run inside a workspace's sandbox: the SDK asks the API for a short-lived ticket for that workspace (waking its sandbox if it had stopped), caches it, and calls the sandbox through Dolphin's gate with it. Your API key is only ever sent to the API.

The workspace must be `awake` or `asleep`; otherwise the ticket request fails with a `412`.

## License

MIT
