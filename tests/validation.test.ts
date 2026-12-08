import { describe, expect, it } from 'vitest';
import { notesToDraft } from '../src/lib/draft';
import { validateChapters, validateDraft, validateRegenerateNote } from '../src/lib/validation';
import { createSeedProjects } from '../src/mock/seed';

const seedDraft = notesToDraft(createSeedProjects()[0].notes);

function draftWith(chapters: typeof seedDraft.chapters) {
  return { ...seedDraft, chapters };
}

describe('章节时间校验', () => {
  it('seeded draft passes validation', () => {
    const result = validateDraft(seedDraft);
    expect(result.errors.chapters.filter((chapter) => Object.keys(chapter).length > 0)).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it('reports a non-increasing time against the previous chapter', () => {
    const chapters = seedDraft.chapters.map((chapter, index) =>
      index === 1 ? { ...chapter, startRaw: seedDraft.chapters[0].startRaw } : chapter,
    );
    const errors = validateChapters(chapters);
    expect(errors[1].time).toContain('需大于上一章');
    expect(errors[0].time).toBeUndefined();
  });

  it('reports malformed time immediately', () => {
    const chapters = seedDraft.chapters.map((chapter, index) =>
      index === 2 ? { ...chapter, startRaw: '12:7' } : chapter,
    );
    const errors = validateChapters(chapters);
    expect(errors[2].time).toBeTruthy();
    expect(validateDraft(draftWith(chapters)).valid).toBe(false);
  });

  it('keeps comparing with the last parseable chapter when an earlier row is broken', () => {
    const chapters = seedDraft.chapters.map((chapter, index) => {
      if (index === 1) return { ...chapter, startRaw: 'bad' };
      if (index === 2) return { ...chapter, startRaw: seedDraft.chapters[0].startRaw };
      return chapter;
    });
    const errors = validateChapters(chapters);
    expect(errors[1].time).toBeTruthy();
    expect(errors[2].time).toContain('需大于上一章');
  });
});

describe('节目介绍字数校验', () => {
  it('flags an intro longer than 300 characters', () => {
    const result = validateDraft({ ...seedDraft, intro: '字'.repeat(301) });
    expect(result.valid).toBe(false);
    expect(result.errors.intro).toContain('超出 1 字');
  });

  it('flags an intro shorter than 120 characters', () => {
    const result = validateDraft({ ...seedDraft, intro: '字'.repeat(119) });
    expect(result.valid).toBe(false);
    expect(result.errors.intro).toContain('还差 1 字');
  });

  it('requires 3-5 key points', () => {
    const result = validateDraft({ ...seedDraft, keyPoints: ['一', '二'] });
    expect(result.errors.keyPointsCount).toContain('3-5');
  });

  it('rejects a regenerate note over 200 characters', () => {
    expect(validateRegenerateNote('补'.repeat(201))).toContain('200');
    expect(validateRegenerateNote('补充嘉宾选品案例')).toBeNull();
  });
});
