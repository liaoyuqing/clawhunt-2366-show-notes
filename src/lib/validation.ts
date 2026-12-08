import type { ChapterDraft, ShowNotesDraft } from '../types';
import { charLength, isBlank } from './text';
import { formatTimecode, parseTimecode } from './timecode';

export const CHAPTER_TITLE_MAX = 20;
export const CHAPTER_SUMMARY_MAX = 60;
export const INTRO_MIN = 120;
export const INTRO_MAX = 300;
export const GUEST_INTRO_MAX = 80;
export const KEY_POINT_MIN = 3;
export const KEY_POINT_MAX = 5;
export const REGENERATE_NOTE_MAX = 200;
export const CHAPTER_MIN_COUNT = 1;

export interface ChapterFieldErrors {
  time?: string;
  title?: string;
  summary?: string;
}

export interface FormErrors {
  selectedTitle?: string;
  intro?: string;
  guestIntro?: string;
  keyPointRows: Array<string | undefined>;
  keyPointsCount?: string;
  chapters: ChapterFieldErrors[];
  chaptersCount?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: FormErrors;
  errorCount: number;
  firstError: string | null;
}

function firstMessage(errors: FormErrors): string | null {
  if (errors.chaptersCount) return errors.chaptersCount;
  for (const chapter of errors.chapters) {
    if (chapter.time) return chapter.time;
    if (chapter.title) return chapter.title;
    if (chapter.summary) return chapter.summary;
  }
  if (errors.selectedTitle) return errors.selectedTitle;
  if (errors.intro) return errors.intro;
  if (errors.guestIntro) return errors.guestIntro;
  if (errors.keyPointsCount) return errors.keyPointsCount;
  const row = errors.keyPointRows.find((message) => Boolean(message));
  return row ?? null;
}

function countMessages(errors: FormErrors): number {
  let count = 0;
  if (errors.chaptersCount) count += 1;
  for (const chapter of errors.chapters) {
    if (chapter.time) count += 1;
    if (chapter.title) count += 1;
    if (chapter.summary) count += 1;
  }
  if (errors.selectedTitle) count += 1;
  if (errors.intro) count += 1;
  if (errors.guestIntro) count += 1;
  if (errors.keyPointsCount) count += 1;
  count += errors.keyPointRows.filter(Boolean).length;
  return count;
}

/**
 * Validates the chapter list. A chapter time must parse and must be strictly
 * greater than the previous chapter that parsed correctly, so the timeline is
 * always monotonic even while an earlier row is still being edited.
 */
export function validateChapters(chapters: ChapterDraft[]): ChapterFieldErrors[] {
  const errors: ChapterFieldErrors[] = chapters.map(() => ({}));
  let previous: { ms: number } | null = null;

  chapters.forEach((chapter, index) => {
    const parsed = parseTimecode(chapter.startRaw);
    if (!parsed.ok) {
      errors[index].time = parsed.error;
      return;
    }
    if (previous && parsed.ms <= previous.ms) {
      errors[index].time = '起始时间需大于上一章（' + formatTimecode(previous.ms) + '）';
      return;
    }
    previous = { ms: parsed.ms };

    const title = chapter.title.trim();
    if (isBlank(title)) {
      errors[index].title = '请填写章节标题';
    } else if (charLength(title) > CHAPTER_TITLE_MAX) {
      errors[index].title = '标题最多 ' + CHAPTER_TITLE_MAX + ' 字（当前 ' + charLength(title) + ' 字）';
    }

    if (charLength(chapter.summary) > CHAPTER_SUMMARY_MAX) {
      errors[index].summary = '摘要最多 ' + CHAPTER_SUMMARY_MAX + ' 字（当前 ' + charLength(chapter.summary) + ' 字）';
    }
  });

  return errors;
}

export function validateDraft(draft: ShowNotesDraft): ValidationResult {
  const errors: FormErrors = {
    keyPointRows: draft.keyPoints.map(() => undefined),
    chapters: validateChapters(draft.chapters),
  };

  if (draft.chapters.length < CHAPTER_MIN_COUNT) {
    errors.chaptersCount = '至少保留 ' + CHAPTER_MIN_COUNT + ' 个章节';
  }

  const selected = draft.titleCandidates.find((candidate) => candidate.id === draft.selectedTitleId);
  if (!selected) {
    errors.selectedTitle = '请选择一个标题候选';
  } else if (isBlank(selected.text)) {
    errors.selectedTitle = '选中的标题候选不能为空';
  }

  const introLength = charLength(draft.intro);
  if (introLength < INTRO_MIN) {
    errors.intro = '简介至少 ' + INTRO_MIN + ' 字（当前 ' + introLength + ' 字，还差 ' + (INTRO_MIN - introLength) + ' 字）';
  } else if (introLength > INTRO_MAX) {
    errors.intro = '简介最多 ' + INTRO_MAX + ' 字（当前 ' + introLength + ' 字，超出 ' + (introLength - INTRO_MAX) + ' 字）';
  }

  const guestIntroLength = charLength(draft.guestIntro);
  if (isBlank(draft.guestIntro)) {
    errors.guestIntro = '请填写嘉宾介绍（' + GUEST_INTRO_MAX + ' 字以内）';
  } else if (guestIntroLength > GUEST_INTRO_MAX) {
    errors.guestIntro = '嘉宾介绍最多 ' + GUEST_INTRO_MAX + ' 字（当前 ' + guestIntroLength + ' 字）';
  }

  if (draft.keyPoints.length < KEY_POINT_MIN || draft.keyPoints.length > KEY_POINT_MAX) {
    errors.keyPointsCount = '本期要点需 ' + KEY_POINT_MIN + '-' + KEY_POINT_MAX + ' 条（当前 ' + draft.keyPoints.length + ' 条）';
  }
  draft.keyPoints.forEach((point, index) => {
    if (isBlank(point)) {
      errors.keyPointRows[index] = '要点内容不能为空';
    }
  });

  const errorCount = countMessages(errors);
  return {
    valid: errorCount === 0,
    errors,
    errorCount,
    firstError: errorCount === 0 ? null : firstMessage(errors),
  };
}

export function validateRegenerateNote(note: string): string | null {
  const length = charLength(note);
  if (isBlank(note)) {
    return '请填写重新生成说明';
  }
  if (length > REGENERATE_NOTE_MAX) {
    return '说明最多 ' + REGENERATE_NOTE_MAX + ' 字（当前 ' + length + ' 字）';
  }
  return null;
}
