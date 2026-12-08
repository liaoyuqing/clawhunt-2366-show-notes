import { parseTimecode } from '../lib/timecode';
import type { ChapterDraft } from '../types';

export function TimelinePreview({ chapters }: { chapters: ChapterDraft[] }) {
  return (
    <section className="timeline-panel" data-testid="timeline-preview" aria-label="时间轴预览">
      <header className="timeline-panel__head">
        <h3>时间轴预览</h3>
        <span className="badge badge--muted">由左侧章节自动生成 · 只读</span>
      </header>
      <ol className="timeline">
        {chapters.map((chapter, index) => {
          const parsed = parseTimecode(chapter.startRaw);
          return (
            <li className="timeline__item" key={chapter.id} data-testid={'timeline-item-' + index}>
              <span className={'timeline__time' + (parsed.ok ? '' : ' timeline__time--invalid')}>
                {parsed.ok ? parsed.normalized : '--:--'}
              </span>
              <span className="timeline__dot" aria-hidden="true" />
              <span className="timeline__content">
                <span className="timeline__title">{chapter.title || '未命名章节'}</span>
                {chapter.summary ? <span className="timeline__summary">{chapter.summary}</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
