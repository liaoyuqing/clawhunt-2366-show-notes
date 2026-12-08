import { buildSeedHistory, createSeedProjects, type RegeneratedContent, type SeedProject } from '../mock/seed';
import type { ReviewStatus, ShowNotes, VersionRecord } from '../types';
import type { ProjectSummary, ShowNotesApi } from './types';

const LATENCY_MS = 140;

interface StoreEntry {
  notes: ShowNotes;
  versions: VersionRecord[];
  alt: RegeneratedContent;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function delay(ms: number = LATENCY_MS): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function editableStatus(status: ReviewStatus): boolean {
  return status === 'draft' || status === 'rejected';
}

/**
 * In-memory mock of the show-notes API. Data comes from the seeded fixtures and
 * lives for the lifetime of the page session; a reload restores the fixtures.
 */
export class MockShowNotesApi implements ShowNotesApi {
  private readonly store: Map<string, StoreEntry>;

  constructor(seeds: SeedProject[] = createSeedProjects()) {
    this.store = new Map();
    for (const seed of seeds) {
      this.store.set(seed.notes.projectId, {
        notes: clone(seed.notes),
        versions: clone(buildSeedHistory(seed.notes)),
        alt: clone(seed.alt),
      });
    }
  }

  private entry(projectId: string): StoreEntry {
    const entry = this.store.get(projectId);
    if (!entry) {
      throw new Error('项目不存在或无权访问：' + projectId);
    }
    return entry;
  }

  async listProjects(): Promise<ProjectSummary[]> {
    await delay(80);
    return Array.from(this.store.values()).map(({ notes }) => ({
      projectId: notes.projectId,
      episodeTitle: notes.episodeTitle,
      guestName: notes.guestName,
      guestCompany: notes.guestCompany,
      status: notes.status,
      isStale: notes.isStale,
      updatedAt: notes.updatedAt,
      chapterCount: notes.chapters.length,
      version: notes.version,
    }));
  }

  async getShowNotes(projectId: string): Promise<ShowNotes> {
    await delay();
    return clone(this.entry(projectId).notes);
  }

  async listVersions(projectId: string): Promise<VersionRecord[]> {
    await delay(90);
    const { versions } = this.entry(projectId);
    return clone(versions).sort((left, right) => right.version - left.version);
  }

  async saveManualVersion(projectId: string, notes: ShowNotes): Promise<ShowNotes> {
    await delay(220);
    const entry = this.entry(projectId);
    if (!editableStatus(entry.notes.status)) {
      throw new Error('当前审核状态为「' + entry.notes.status + '」，不可保存人工版本');
    }
    const version = entry.notes.version + 1;
    const saved: ShowNotes = {
      ...clone(notes),
      projectId,
      status: entry.notes.status,
      version,
      updatedAt: new Date().toISOString(),
    };
    entry.notes = saved;
    entry.versions.push({
      id: saved.projectId + '-v' + version,
      version,
      kind: 'manual_save',
      note: '人工保存',
      author: '林知远',
      createdAt: saved.updatedAt,
      snapshot: clone(saved),
    });
    return clone(saved);
  }

  async regenerate(projectId: string, note: string): Promise<ShowNotes> {
    await delay(320);
    const entry = this.entry(projectId);
    if (!editableStatus(entry.notes.status)) {
      throw new Error('当前审核状态不可重新生成');
    }
    const version = entry.notes.version + 1;
    const regenerated: ShowNotes = {
      ...clone(entry.notes),
      titleCandidates: entry.alt.titles.map((text, index) => ({
        id: entry.notes.projectId + '-alt-' + (index + 1),
        text,
      })),
      selectedTitleId: entry.notes.projectId + '-alt-1',
      episodeTitle: entry.alt.titles[0],
      intro: entry.alt.intro,
      keyPoints: [...entry.alt.keyPoints],
      isStale: false,
      staleReason: null,
      version,
      updatedAt: new Date().toISOString(),
    };
    entry.notes = regenerated;
    entry.versions.push({
      id: regenerated.projectId + '-v' + version,
      version,
      kind: 'regenerate',
      note,
      author: '林知远',
      createdAt: regenerated.updatedAt,
      snapshot: clone(regenerated),
    });
    return clone(regenerated);
  }

  async submitForReview(projectId: string): Promise<ShowNotes> {
    await delay(260);
    const entry = this.entry(projectId);
    if (!editableStatus(entry.notes.status)) {
      throw new Error('当前审核状态不可提交复核');
    }
    const version = entry.notes.version + 1;
    const submitted: ShowNotes = {
      ...clone(entry.notes),
      status: 'in_review',
      rejectionReason: null,
      version,
      updatedAt: new Date().toISOString(),
    };
    entry.notes = submitted;
    entry.versions.push({
      id: submitted.projectId + '-v' + version,
      version,
      kind: 'submit_review',
      note: '提交复核',
      author: '林知远',
      createdAt: submitted.updatedAt,
      snapshot: clone(submitted),
    });
    return clone(submitted);
  }
}
