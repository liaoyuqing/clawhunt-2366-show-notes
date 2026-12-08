import type { Chapter, ChapterDraft, ShowNotes, ShowNotesDraft } from '../types';
import { formatTimecode, parseTimecode } from './timecode';

export function chapterToDraft(chapter: Chapter): ChapterDraft {
  return {
    id: chapter.id,
    startRaw: formatTimecode(chapter.startMs),
    title: chapter.title,
    summary: chapter.summary,
  };
}

export function notesToDraft(notes: ShowNotes): ShowNotesDraft {
  return {
    episodeTitle: notes.episodeTitle,
    titleCandidates: notes.titleCandidates.map((candidate) => ({ ...candidate })),
    selectedTitleId: notes.selectedTitleId,
    intro: notes.intro,
    guestIntro: notes.guestIntro,
    keyPoints: [...notes.keyPoints],
    chapters: notes.chapters.map(chapterToDraft),
  };
}

/** Converts validated draft rows back to the canonical millisecond model. */
export function draftChaptersToModel(chapters: ChapterDraft[]): Chapter[] {
  return chapters.map((chapter) => {
    const parsed = parseTimecode(chapter.startRaw);
    return {
      id: chapter.id,
      startMs: parsed.ok ? parsed.ms : 0,
      title: chapter.title.trim(),
      summary: chapter.summary,
    };
  });
}

export function draftToNotes(notes: ShowNotes, draft: ShowNotesDraft): ShowNotes {
  const selected = draft.titleCandidates.find((candidate) => candidate.id === draft.selectedTitleId);
  return {
    ...notes,
    episodeTitle: selected ? selected.text.trim() : notes.episodeTitle,
    titleCandidates: draft.titleCandidates.map((candidate) => ({ ...candidate, text: candidate.text.trim() })),
    selectedTitleId: draft.selectedTitleId,
    intro: draft.intro,
    guestIntro: draft.guestIntro,
    keyPoints: draft.keyPoints.map((point) => point.trim()),
    chapters: draftChaptersToModel(draft.chapters),
  };
}

export function isDraftDirty(notes: ShowNotes, draft: ShowNotesDraft): boolean {
  return JSON.stringify(notesToDraft(notes)) !== JSON.stringify(draft);
}
