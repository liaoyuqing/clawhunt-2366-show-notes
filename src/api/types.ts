import type { ReviewStatus, ShowNotes, VersionRecord } from '../types';

export interface ProjectSummary {
  projectId: string;
  episodeTitle: string;
  guestName: string;
  guestCompany: string;
  status: ReviewStatus;
  isStale: boolean;
  updatedAt: string;
  chapterCount: number;
  version: number;
}

/**
 * Contract for the show-notes workbench backend. The page only talks to this
 * interface; swapping the mock implementation for the real service keeps every
 * component and test unchanged.
 */
export interface ShowNotesApi {
  listProjects(): Promise<ProjectSummary[]>;
  getShowNotes(projectId: string): Promise<ShowNotes>;
  listVersions(projectId: string): Promise<VersionRecord[]>;
  saveManualVersion(projectId: string, notes: ShowNotes): Promise<ShowNotes>;
  regenerate(projectId: string, note: string): Promise<ShowNotes>;
  submitForReview(projectId: string): Promise<ShowNotes>;
}
