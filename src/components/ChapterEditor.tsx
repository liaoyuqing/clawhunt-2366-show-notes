import { Button, Input } from 'tdesign-react';
import { CHAPTER_MIN_COUNT, CHAPTER_SUMMARY_MAX, CHAPTER_TITLE_MAX, type ChapterFieldErrors } from '../lib/validation';
import { charLength } from '../lib/text';
import { parseTimecode } from '../lib/timecode';
import type { ChapterDraft } from '../types';
import { FieldCounter, FieldError, SectionCard } from './common';

interface ChapterEditorProps {
  chapters: ChapterDraft[];
  errors: ChapterFieldErrors[];
  readOnly: boolean;
  previewingId: string | null;
  onChange: (index: number, patch: Partial<ChapterDraft>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onPreview: (index: number) => void;
}

export function ChapterEditor({
  chapters,
  errors,
  readOnly,
  previewingId,
  onChange,
  onAdd,
  onRemove,
  onPreview,
}: ChapterEditorProps) {
  return (
    <SectionCard
      testId="chapter-editor"
      title="章节时间轴"
      subtitle="起始时间按 mm:ss 或 hh:mm:ss 填写，需严格递增；点击「试听」从该时间点开始试听。"
      extra={
        <div className="chapter-editor__extra">
          <span className="badge">{chapters.length} 章</span>
          <Button size="small" theme="primary" variant="outline" onClick={onAdd} disabled={readOnly} data-testid="btn-add-chapter">
            新增章节
          </Button>
        </div>
      }
    >
      <div className="chapter-list">
        {chapters.map((chapter, index) => {
          const error = errors[index] ?? {};
          const parsed = parseTimecode(chapter.startRaw);
          const invalid = Boolean(error.time || error.title || error.summary);
          const ordinal = index + 1;
          return (
            <article
              className={'chapter' + (invalid ? ' chapter--invalid' : '')}
              data-testid={'chapter-row-' + index}
              data-invalid={invalid ? 'true' : 'false'}
              key={chapter.id}
            >
              <header className="chapter__head">
                <span className="chapter__index">{String(ordinal).padStart(2, '0')}</span>
                <span className="chapter__range">{parsed.ok ? parsed.normalized : '时间待修正'}</span>
                <div className="chapter__tools">
                  <Button
                    size="small"
                    variant="text"
                    theme="primary"
                    onClick={() => onPreview(index)}
                    disabled={readOnly || !parsed.ok}
                    data-testid={'chapter-preview-' + index}
                  >
                    {previewingId === chapter.id ? '试听中…' : '▶ 试听'}
                  </Button>
                  <Button
                    size="small"
                    variant="text"
                    theme="danger"
                    onClick={() => onRemove(index)}
                    disabled={readOnly || chapters.length <= CHAPTER_MIN_COUNT}
                    data-testid={'chapter-remove-' + index}
                  >
                    删除
                  </Button>
                </div>
              </header>

              <div className="chapter__grid">
                <div className="chapter__field chapter__field--time">
                  <div className="field-label-row">
                    <span className="field-label">起始时间</span>
                  </div>
                  <label className="input-shell" data-testid={'chapter-time-' + index}>
                    <span className="sr-only">第 {ordinal} 章起始时间</span>
                    <Input
                      value={chapter.startRaw}
                      onChange={(value) => onChange(index, { startRaw: String(value) })}
                      status={error.time ? 'error' : 'default'}
                      disabled={readOnly}
                      placeholder="mm:ss"
                      size="small"
                    />
                  </label>
                  <FieldError message={error.time} testId={'chapter-time-error-' + index} />
                </div>

                <div className="chapter__field chapter__field--title">
                  <div className="field-label-row">
                    <span className="field-label">章节标题</span>
                    <FieldCounter count={charLength(chapter.title)} max={CHAPTER_TITLE_MAX} testId={'chapter-title-count-' + index} />
                  </div>
                  <label className="input-shell" data-testid={'chapter-title-' + index}>
                    <span className="sr-only">第 {ordinal} 章标题</span>
                    <Input
                      value={chapter.title}
                      onChange={(value) => onChange(index, { title: String(value) })}
                      status={error.title ? 'error' : 'default'}
                      disabled={readOnly}
                      placeholder="例如：一次失败的选品"
                      size="small"
                    />
                  </label>
                  <FieldError message={error.title} testId={'chapter-title-error-' + index} />
                </div>
              </div>

              <div className="chapter__field chapter__field--summary">
                <div className="field-label-row">
                  <span className="field-label">章节摘要</span>
                  <FieldCounter count={charLength(chapter.summary)} max={CHAPTER_SUMMARY_MAX} testId={'chapter-summary-count-' + index} />
                </div>
                <label className="input-shell" data-testid={'chapter-summary-' + index}>
                  <span className="sr-only">第 {ordinal} 章摘要</span>
                  <Input
                    value={chapter.summary}
                    onChange={(value) => onChange(index, { summary: String(value) })}
                    status={error.summary ? 'error' : 'default'}
                    disabled={readOnly}
                    placeholder="一句话说明本章内容（可留空）"
                    size="small"
                  />
                </label>
                <FieldError message={error.summary} testId={'chapter-summary-error-' + index} />
              </div>
            </article>
          );
        })}
      </div>

      <p className="chapter-list__hint">
        章节按起始时间递增，时间轴与右侧预览会自动更新；至少保留 {CHAPTER_MIN_COUNT} 个章节。
      </p>
    </SectionCard>
  );
}
