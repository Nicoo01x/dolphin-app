import { createContext, useContext } from "react";

const McpAuthNeedsContext = createContext<ReadonlySet<string> | null>(null);

/** The tool call ids that show a Connect row; null shows one on every such call. */
export const McpAuthNeedsProvider = McpAuthNeedsContext.Provider;

export function useMcpAuthNeeds(): ReadonlySet<string> | null {
	return useContext(McpAuthNeedsContext);
}
