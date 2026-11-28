import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => ({
  state: {
    unifiedTabsByWorktree: {} as Record<string, unknown[]>,
    closeUnifiedTab: vi.fn()
  }
}))
vi.mock('@/store/index', () => ({ useAppStore: { getState: () => store.state } }))

import {
  closeOpenAiVaultSessionChat,
  findOpenAiVaultSessionChatTabId
} from './ai-vault-session-open-chat'

const structuredSession = { workspaceId: 'repo::C:/proyecto', sessionId: 'claude_abc' }

function openChat(): void {
  store.state.unifiedTabsByWorktree = {
    [structuredSession.workspaceId]: [
      {
        id: 'tab-chat',
        worktreeId: structuredSession.workspaceId,
        contentType: 'agent-session',
        entityId: structuredSession.sessionId
      }
    ]
  }
}

describe('closing the chat of a deleted history session', () => {
  beforeEach(() => {
    store.state.unifiedTabsByWorktree = {}
    store.state.closeUnifiedTab = vi.fn()
  })

  it('closes the chat tab that the session is open in', () => {
    openChat()
    // SAFETY: the helper reads only structuredSession.
    closeOpenAiVaultSessionChat({ structuredSession } as never)
    expect(store.state.closeUnifiedTab).toHaveBeenCalledWith('tab-chat')
  })

  it('does nothing for a session that is only on disk', () => {
    openChat()
    closeOpenAiVaultSessionChat({ structuredSession: undefined })
    closeOpenAiVaultSessionChat({
      structuredSession: { ...structuredSession, sessionId: 'claude_other' }
    } as never)
    expect(store.state.closeUnifiedTab).not.toHaveBeenCalled()
  })

  it('reports whether the session is open, for the dialog notice', () => {
    expect(findOpenAiVaultSessionChatTabId({ structuredSession } as never)).toBeNull()
    openChat()
    expect(findOpenAiVaultSessionChatTabId({ structuredSession } as never)).toBe('tab-chat')
  })
})
