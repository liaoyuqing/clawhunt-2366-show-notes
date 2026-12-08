import type { ShowNotes } from '../types';
import { formatTimecode } from './timecode';

export type DiffSegmentType = 'same' | 'add' | 'del';

export interface DiffSegment {
  type: DiffSegmentType;
  text: string;
}

export interface DiffField {
  key: string;
  label: string;
  before: string;
  after: string;
  changed: boolean;
  kind: 'text' | 'lines';
}

const MAX_DIFF_CHARS = 1500;

/**
 * Character level diff (longest common subsequence) used to highlight intro
 * edits between a historical version and the current editor content.
 */
export function diffChars(before: string, after: string): DiffSegment[] {
  const left = Array.from(before);
  const right = Array.from(after);

  if (left.length === 0 && right.length === 0) {
    return [];
  }
  if (left.length === 0) {
    return [{ type: 'add', text: right.join('') }];
  }
  if (right.length === 0) {
    return [{ type: 'del', text: left.join('') }];
  }
  if (left.length > MAX_DIFF_CHARS || right.length > MAX_DIFF_CHARS) {
    return [
      { type: 'del', text: left.join('') },
      { type: 'add', text: right.join('') },
    ];
  }

  const rows = left.length + 1;
  const cols = right.length + 1;
  const table: Uint16Array[] = Array.from({ length: rows }, () => new Uint16Array(cols));
  for (let i = left.length - 1; i >= 0; i -= 1) {
    for (let j = right.length - 1; j >= 0; j -= 1) {
      table[i][j] =
        left[i] === right[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }

  const segments: DiffSegment[] = [];
  const push = (type: DiffSegmentType, text: string) => {
    if (text.length === 0) return;
    const last = segments[segments.length - 1];
    if (last && last.type === type) {
      last.text += text;
      return;
    }
    segments.push({ type, text });
  };

  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] === right[j]) {
      push('same', left[i]);
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      push('del', left[i]);
      i += 1;
    } else {
      push('add', right[j]);
      j += 1;
    }
  }
  while (i < left.length) {
    push('del', left[i]);
    i += 1;
  }
  while (j < right.length) {
    push('add', right[j]);
    j += 1;
  }
  return segments;
}

function titleOf(notes: ShowNotes): string {
  const selected = notes.titleCandidates.find((candidate) => candidate.id === notes.selectedTitleId);
  return selected ? selected.text : notes.episodeTitle;
}

function chapterLines(notes: ShowNotes): string {
  return notes.chapters
    .map((chapter) => formatTimecode(chapter.startMs) + ' ' + chapter.title)
    .join('\n');
}

function keyPointLines(notes: ShowNotes): string {
  return notes.keyPoints.map((point, index) => index + 1 + '. ' + point).join('\n');
}

/** Field level comparison between a historical snapshot and the current content. */
export function buildDiff(current: ShowNotes, historical: ShowNotes): DiffField[] {
  const fields: Array<Omit<DiffField, 'changed'>> = [
    { key: 'title', label: '节目标题', before: titleOf(historical), after: titleOf(current), kind: 'text' },
    { key: 'intro', label: '节目简介', before: historical.intro, after: current.intro, kind: 'text' },
    { key: 'guestIntro', label: '嘉宾介绍', before: historical.guestIntro, after: current.guestIntro, kind: 'text' },
    { key: 'keyPoints', label: '本期要点', before: keyPointLines(historical), after: keyPointLines(current), kind: 'lines' },
    { key: 'chapters', label: '章节时间轴', before: chapterLines(historical), after: chapterLines(current), kind: 'lines' },
  ];
  return fields.map((field) => ({ ...field, changed: field.before !== field.after }));
}
