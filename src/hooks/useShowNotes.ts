import { useCallback, useEffect, useMemo, useState } from 'react';
import { showNotesApi } from '../api';
import type { ShowNotesApi } from '../api/types';
import { draftToNotes, isDraftDirty, notesToDraft } from '../lib/draft';
import { validateDraft, type ValidationResult } from '../lib/validation';
import type { ShowNotes, ShowNotesDraft, VersionRecord } from '../types';

export type BusyAction = 'save' | 'regenerate' | 'submit' | null;

export interface ShowNotesController {
  loading: boolean;
  error: string | null;
  notes: ShowNotes | null;
  draft: ShowNotesDraft | null;
  versions: VersionRecord[];
  validation: ValidationResult | null;
  dirty: boolean;
  readOnly: boolean;
  busy: BusyAction;
  updateDraft: (patch: Partial<ShowNotesDraft>) => void;
  reload: () => Promise<void>;
  save: () => Promise<ShowNotes>;
  regenerate: (note: string) => Promise<ShowNotes>;
  submit: () => Promise<ShowNotes>;
}

export function useShowNotes(projectId: string | undefined, api: ShowNotesApi = showNotesApi): ShowNotesController {
  const [notes, setNotes] = useState<ShowNotes | null>(null);
  const [draft, setDraft] = useState<ShowNotesDraft | null>(null);
  const [versions, setVersions] = useState<VersionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<BusyAction>(null);

  const load = useCallback(async () => {
    if (!projectId) {
      setLoading(false);
      setError('缺少项目编号');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [nextNotes, nextVersions] = await Promise.all([
        api.getShowNotes(projectId),
        api.listVersions(projectId),
      ]);
      setNotes(nextNotes);
      setDraft(notesToDraft(nextNotes));
      setVersions(nextVersions);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '加载节目介绍失败');
    } finally {
      setLoading(false);
    }
  }, [api, projectId]);

  useEffect(() => {
    void load();
  }, [load]);

  const validation = useMemo<ValidationResult | null>(() => (draft ? validateDraft(draft) : null), [draft]);
  const dirty = notes && draft ? isDraftDirty(notes, draft) : false;
  const readOnly = notes ? notes.status === 'in_review' || notes.status === 'approved' : true;

  const updateDraft = useCallback((patch: Partial<ShowNotesDraft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }, []);

  const applyNotes = useCallback(
    async (next: ShowNotes) => {
      setNotes(next);
      setDraft(notesToDraft(next));
      if (projectId) {
        const nextVersions = await api.listVersions(projectId);
        setVersions(nextVersions);
      }
    },
    [api, projectId],
  );

  const save = useCallback(async () => {
    if (!notes || !draft) throw new Error('节目介绍尚未加载完成');
    if (!validation) throw new Error('节目介绍尚未加载完成');
    if (!validation.valid) throw new Error('表单仍有 ' + validation.errorCount + ' 处需要修正，无法保存');
    setBusy('save');
    try {
      const saved = await api.saveManualVersion(notes.projectId, draftToNotes(notes, draft));
      await applyNotes(saved);
      return saved;
    } finally {
      setBusy(null);
    }
  }, [api, applyNotes, draft, notes, validation]);

  const regenerate = useCallback(
    async (note: string) => {
      if (!notes) throw new Error('节目介绍尚未加载完成');
      setBusy('regenerate');
      try {
        const regenerated = await api.regenerate(notes.projectId, note);
        await applyNotes(regenerated);
        return regenerated;
      } finally {
        setBusy(null);
      }
    },
    [api, applyNotes, notes],
  );

  const submit = useCallback(async () => {
    if (!notes) throw new Error('节目介绍尚未加载完成');
    if (dirty) throw new Error('请先保存当前修改，再提交复核');
    if (validation && !validation.valid) throw new Error('表单仍有 ' + validation.errorCount + ' 处需要修正，无法提交');
    setBusy('submit');
    try {
      const submitted = await api.submitForReview(notes.projectId);
      await applyNotes(submitted);
      return submitted;
    } finally {
      setBusy(null);
    }
  }, [api, applyNotes, dirty, notes, validation]);

  return {
    loading,
    error,
    notes,
    draft,
    versions,
    validation,
    dirty,
    readOnly,
    busy,
    updateDraft,
    reload: load,
    save,
    regenerate,
    submit,
  };
}
