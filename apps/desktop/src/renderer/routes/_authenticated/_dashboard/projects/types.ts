import type { TaskProjectState } from "@dolphin/db/schema";

export interface ProjectsSearch {
	status?: TaskProjectState[];
	leads?: string[];
}
