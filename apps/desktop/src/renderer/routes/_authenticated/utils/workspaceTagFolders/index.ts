export {
	applyFolderTagChange,
	buildSidebarFolderKey,
	deriveSessionTagFolders,
	deriveTagFolders,
	EMPTY_TAG_FOLDER_CONTEXT,
	getProjectFolderTagIndex,
	laneProjectIdForScope,
	mintFolderTag,
	parseSidebarFolderKey,
	resolveWorkspaceSectionId,
	type TagFolderContext,
	type TagFolderRef,
	type TagFolderWorkspaceInput,
} from "@dolphin/shared/workspace-tag-folders";
export {
	type CloudTagFolderWorkspace,
	type HostTagFolderWorkspace,
	mergeTagFolderWorkspaces,
} from "./tagFolderWorkspaces";
export { useTagFolderContext } from "./useTagFolderContext";
