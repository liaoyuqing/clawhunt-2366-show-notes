import { Button } from 'tdesign-react';
import { formatTimecode } from '../lib/timecode';
import type { PreviewState } from '../hooks/useAudioPreview';

interface AudioPreviewBarProps {
  previewing: PreviewState | null;
  durationMs: number;
  onStop: () => void;
}

export function AudioPreviewBar({ previewing, durationMs, onStop }: AudioPreviewBarProps) {
  if (!previewing) return null;
  const percent = durationMs > 0 ? Math.min(100, Math.round((previewing.atMs / durationMs) * 100)) : 0;
  return (
    <div className="audio-bar" data-testid="audio-preview-bar" role="status">
      <span className="audio-bar__label">试听中</span>
      <strong className="audio-bar__time">{formatTimecode(previewing.atMs)}</strong>
      <span className="audio-bar__chapter">
        第 {previewing.index + 1} 章 · {previewing.title || '未命名章节'}
      </span>
      <div className="audio-bar__progress" aria-hidden="true">
        <span style={{ width: percent + '%' }} />
      </div>
      <span className="audio-bar__percent">{percent}%</span>
      <Button size="small" variant="text" onClick={onStop} data-testid="btn-stop-preview">
        停止
      </Button>
    </div>
  );
}
