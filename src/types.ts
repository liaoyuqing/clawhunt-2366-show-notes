export type ReviewStatus = 'draft' | 'in_review' | 'approved' | 'rejected';

export type GuestConfirmation = 'pending' | 'confirmed' | 'changes_requested';

export interface Chapter {
  id: string;
  /** Chapter start offset in milliseconds. Canonical storage unit. */
  startMs: number;
  title: string;
  summary: string;
}

/** Editable chapter row: the time stays raw text so invalid input can be shown in place. */
export interface ChapterDraft {
  id: string;
  startRaw: string;
  title: string;
  summary: string;
}

export interface TitleCandidate {
  id: string;
  text: string;
}

export interface ShowNotes {
  projectId: string;
  episodeTitle: string;
  guestName: string;
  guestCompany: string;
  status: ReviewStatus;
  rejectionReason: string | null;
  isStale: boolean;
  staleReason: string | null;
  guestConfirmation: GuestConfirmation;
  guestConfirmNote: string | null;
  titleCandidates: TitleCandidate[];
  selectedTitleId: string;
  intro: string;
  guestIntro: string;
  keyPoints: string[];
  chapters: Chapter[];
  version: number;
  updatedAt: string;
  transcriptUpdatedAt: string | null;
  audioDurationMs: number;
}

export interface ShowNotesDraft {
  episodeTitle: string;
  titleCandidates: TitleCandidate[];
  selectedTitleId: string;
  intro: string;
  guestIntro: string;
  keyPoints: string[];
  chapters: ChapterDraft[];
}

export type VersionKind = 'seed' | 'manual_save' | 'regenerate' | 'submit_review';

export interface VersionRecord {
  id: string;
  version: number;
  kind: VersionKind;
  note: string;
  author: string;
  createdAt: string;
  snapshot: ShowNotes;
}
