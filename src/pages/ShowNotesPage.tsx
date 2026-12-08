import { useMemo, useState } from 'react';
import { Alert, Button, Loading, MessagePlugin } from 'tdesign-react';
import { Link, useParams } from 'react-router-dom';
import { ActionBar } from '../components/ActionBar';
import { AudioPreviewBar } from '../components/AudioPreviewBar';
import { ChapterEditor } from '../components/ChapterEditor';
import { HistoryDrawer } from '../components/HistoryDrawer';
import { IntroEditor } from '../components/IntroEditor';
import { RegenerateDialog } from '../components/RegenerateDialog';
import { StatusPanel } from '../components/StatusPanel';
import { TimelinePreview } from '../components/TimelinePreview';
import { useAudioPreview } from '../hooks/useAudioPreview';
import { useShowNotes } from '../hooks/useShowNotes';
import { formatDuration } from '../lib/format';
import { formatTimecode, parseTimecode } from '../lib/timecode';
import type { ChapterDraft } from '../types';

const ADD_CHAPTER_GAP_MS = 180000;

function nextChapterStart(chapters: ChapterDraft[]): string {
  for (let index = chapters.length - 1; index >= 0; index -= 1) {
    const parsed = parseTimecode(chapters[index].startRaw);
    if (parsed.ok) return formatTimecode(parsed.ms + ADD_CHAPTER_GAP_MS);
  }
  return '00:00';
}

export function ShowNotesPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const controller = useShowNotes(projectId);
  const { previewing, play, stop } = useAudioPreview();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [regenerateOpen, setRegenerateOpen] = useState(false);
  const [regenerateNote, setRegenerateNote] = useState('');

  const { notes, draft, validation, versions, readOnly, busy } = controller;

  const currentTitle = useMemo(() => {
    if (!draft) return '未命名节目';
    const selected = draft.titleCandidates.find((candidate) => candidate.id === draft.selectedTitleId);
    return selected?.text.trim() || '未命名节目';
  }, [draft]);

  if (controller.loading) {
    return (
      <div className="page-state" data-testid="page-loading">
        <Loading />
        <p className="field-hint">正在加载节目介绍…</p>
      </div>
    );
  }

  if (controller.error || !notes || !draft || !validation) {
    return (
      <div className="page-state" data-testid="page-error">
        <Alert theme="error" title="加载失败" message={controller.error ?? '节目介绍数据不可用'} />
        <Button variant="outline" onClick={() => void controller.reload()}>
          重新加载
        </Button>
      </div>
    );
  }

  const updateChapter = (index: number, patch: Partial<ChapterDraft>) => {
    controller.updateDraft({
      chapters: draft.chapters.map((chapter, current) => (current === index ? { ...chapter, ...patch } : chapter)),
    });
  };

  const addChapter = () => {
    controller.updateDraft({
      chapters: [
        ...draft.chapters,
        {
          id: 'c-' + Math.random().toString(36).slice(2, 8),
          startRaw: nextChapterStart(draft.chapters),
          title: '',
          summary: '',
        },
      ],
    });
  };

  const removeChapter = (index: number) => {
    const target = draft.chapters[index];
    if (target && previewing?.chapterId === target.id) stop();
    controller.updateDraft({ chapters: draft.chapters.filter((_, current) => current !== index) });
  };

  const previewChapter = (index: number) => {
    const chapter = draft.chapters[index];
    if (chapter) play(chapter, index);
  };

  const handleSave = async () => {
    try {
      const saved = await controller.save();
      void MessagePlugin.success('已保存为人工版本 v' + saved.version);
    } catch (cause) {
      void MessagePlugin.error(cause instanceof Error ? cause.message : '保存失败');
    }
  };

  const handleSubmit = async () => {
    try {
      await controller.submit();
      void MessagePlugin.success('已提交复核，审核状态更新为「审核中」');
    } catch (cause) {
      void MessagePlugin.error(cause instanceof Error ? cause.message : '提交复核失败');
    }
  };

  const handleRegenerate = async () => {
    try {
      const regenerated = await controller.regenerate(regenerateNote.trim());
      setRegenerateOpen(false);
      setRegenerateNote('');
      void MessagePlugin.success('已重新生成，当前版本 v' + regenerated.version);
    } catch (cause) {
      void MessagePlugin.error(cause instanceof Error ? cause.message : '重新生成失败');
    }
  };

  return (
    <div className="page" data-testid="show-notes-page" data-project-id={notes.projectId} data-status={notes.status}>
      <header className="page-header">
        <nav className="breadcrumb" aria-label="面包屑">
          <Link to="/workbench/ip/projects">工作台</Link>
          <span aria-hidden="true">/</span>
          <Link to="/workbench/ip/projects">节目介绍</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{currentTitle}</span>
        </nav>
        <div className="page-header__row">
          <div className="page-header__text">
            <h1 className="page-header__title" data-testid="episode-title">
              {currentTitle}
            </h1>
            <p className="page-header__meta" data-testid="episode-meta">
              项目 {notes.projectId} · 嘉宾 {notes.guestName}（{notes.guestCompany}） · 原音时长{' '}
              {formatDuration(notes.audioDurationMs)} · 当前 v{notes.version}
            </p>
          </div>
          <span className="badge badge--muted">内部工作台 · 仅人工保存与提交复核</span>
        </div>
      </header>

      <StatusPanel notes={notes} />

      <div className="workbench-grid">
        <div className="workbench-grid__main">
          <ChapterEditor
            chapters={draft.chapters}
            errors={validation.errors.chapters}
            readOnly={readOnly}
            previewingId={previewing?.chapterId ?? null}
            onChange={updateChapter}
            onAdd={addChapter}
            onRemove={removeChapter}
            onPreview={previewChapter}
          />
        </div>
        <aside className="workbench-grid__side">
          <IntroEditor draft={draft} errors={validation.errors} readOnly={readOnly} onChange={controller.updateDraft} />
          <TimelinePreview chapters={draft.chapters} />
        </aside>
      </div>

      <ActionBar
        status={notes.status}
        validation={validation}
        dirty={controller.dirty}
        readOnly={readOnly}
        busy={busy}
        onSave={() => void handleSave()}
        onRegenerate={() => setRegenerateOpen(true)}
        onHistory={() => setHistoryOpen(true)}
        onSubmit={() => void handleSubmit()}
      />

      <HistoryDrawer open={historyOpen} versions={versions} currentNotes={notes} onClose={() => setHistoryOpen(false)} />
      <RegenerateDialog
        open={regenerateOpen}
        note={regenerateNote}
        submitting={busy === 'regenerate'}
        onNoteChange={setRegenerateNote}
        onConfirm={() => void handleRegenerate()}
        onCancel={() => {
          setRegenerateOpen(false);
          setRegenerateNote('');
        }}
      />
      <AudioPreviewBar previewing={previewing} durationMs={notes.audioDurationMs} onStop={stop} />
    </div>
  );
}
