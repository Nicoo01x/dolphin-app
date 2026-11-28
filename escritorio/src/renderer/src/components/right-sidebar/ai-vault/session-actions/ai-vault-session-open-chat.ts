import { useAppStore } from '@/store/index'
import { findStructuredAgentSessionTab } from '@/lib/agent-session/structured-agent-session-tab-activation'
import type { AiVaultSession } from '../../../../../../shared/ai-vault/contracts/ai-vault-types'

/** The chat tab this history row is open in, or null when the session is only on disk. */
export function findOpenAiVaultSessionChatTabId(
  session: Pick<AiVaultSession, 'structuredSession'>
): string | null {
  const structured = session.structuredSession
  if (!structured) {
    return null
  }
  const tab = findStructuredAgentSessionTab(useAppStore.getState().unifiedTabsByWorktree, {
    workspaceId: structured.workspaceId,
    sessionId: structured.sessionId
  })
  return tab?.id ?? null
}

/**
 * Deleting a session that is open as a chat closes that chat first. Otherwise the agent keeps
 * running on a transcript that is gone: its next turn writes the file again, the row comes back,
 * and the messages sent to it never leave the pending state.
 */
export function closeOpenAiVaultSessionChat(
  session: Pick<AiVaultSession, 'structuredSession'>
): void {
  const tabId = findOpenAiVaultSessionChatTabId(session)
  if (tabId) {
    useAppStore.getState().closeUnifiedTab(tabId)
  }
}
