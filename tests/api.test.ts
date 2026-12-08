import { describe, expect, it } from 'vitest';
import { MockShowNotesApi } from '../src/api/mockClient';
import { notesToDraft } from '../src/lib/draft';
import { draftToNotes } from '../src/lib/draft';

describe('mock show-notes api', () => {
  it('exposes four review states for the screenshot matrix', async () => {
    const api = new MockShowNotesApi();
    const projects = await api.listProjects();
    expect(projects.map((project) => project.status).sort()).toEqual(['approved', 'draft', 'in_review', 'rejected']);
    expect(projects.some((project) => project.isStale)).toBe(true);
  });

  it('appends a version when saving a manual edit', async () => {
    const api = new MockShowNotesApi();
    const notes = await api.getShowNotes('ip-2026-101');
    const versionsBefore = await api.listVersions('ip-2026-101');
    const draft = notesToDraft(notes);
    draft.intro = notes.intro + '补充一句。';
    const saved = await api.saveManualVersion('ip-2026-101', draftToNotes(notes, draft));
    expect(saved.version).toBe(notes.version + 1);
    const versionsAfter = await api.listVersions('ip-2026-101');
    expect(versionsAfter.length).toBe(versionsBefore.length + 1);
    expect(versionsAfter[0].version).toBe(saved.version);
    expect(versionsAfter[0].kind).toBe('manual_save');
  });

  it('locks approved notes against saving', async () => {
    const api = new MockShowNotesApi();
    const notes = await api.getShowNotes('ip-2026-103');
    await expect(api.saveManualVersion('ip-2026-103', notes)).rejects.toThrow('不可保存');
  });
});
