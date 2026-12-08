import { Alert, Tag } from 'tdesign-react';
import { formatDateTime } from '../lib/format';
import type { GuestConfirmation, ReviewStatus, ShowNotes } from '../types';

const STATUS_META: Record<ReviewStatus, { label: string; theme: 'default' | 'primary' | 'warning' | 'success' | 'danger' }> = {
  draft: { label: '草稿', theme: 'default' },
  in_review: { label: '审核中', theme: 'warning' },
  approved: { label: '已通过', theme: 'success' },
  rejected: { label: '已驳回', theme: 'danger' },
};

const GUEST_META: Record<GuestConfirmation, { label: string; theme: 'default' | 'primary' | 'warning' | 'success' | 'danger' }> = {
  pending: { label: '待嘉宾确认', theme: 'default' },
  confirmed: { label: '嘉宾已确认', theme: 'success' },
  changes_requested: { label: '嘉宾有修改意见', theme: 'warning' },
};

export function StatusPanel({ notes }: { notes: ShowNotes }) {
  const status = STATUS_META[notes.status];
  const guest = GUEST_META[notes.guestConfirmation];

  return (
    <section className="status-panel" data-testid="status-bar" aria-label="审核状态">
      <div className="status-panel__row">
        <div className="status-panel__group">
          <span className="status-panel__label">审核状态</span>
          <span data-testid="status-chip" data-status={notes.status} className="status-panel__chip">
            <Tag theme={status.theme} variant="light" size="medium">
              {status.label}
            </Tag>
          </span>
          <span className="status-panel__dot" aria-hidden="true" />
          <span className="status-panel__meta">当前版本 v{notes.version}</span>
          <span className="status-panel__meta">最近更新 {formatDateTime(notes.updatedAt)}</span>
        </div>
        <div className="status-panel__group">
          <span className="status-panel__label">嘉宾确认</span>
          <span data-testid="guest-chip" data-guest={notes.guestConfirmation} className="status-panel__chip">
            <Tag theme={guest.theme} variant="outline" size="medium">
              {guest.label}
            </Tag>
          </span>
          {notes.isStale ? (
            <span data-testid="stale-chip" className="status-panel__chip">
              <Tag theme="warning" variant="light" size="medium">
                转写稿已更新
              </Tag>
            </span>
          ) : null}
        </div>
      </div>

      {notes.guestConfirmNote ? (
        <p className="status-panel__note" data-testid="guest-note">
          {notes.guestConfirmNote}
        </p>
      ) : null}

      {notes.isStale ? (
        <div className="status-panel__alert" data-testid="stale-alert">
          <Alert
            theme="warning"
            title="转写稿已修改，建议重新生成"
            message={notes.staleReason ?? '转写稿有更新，建议按说明重新生成节目介绍。'}
          />
        </div>
      ) : null}

      {notes.status === 'rejected' && notes.rejectionReason ? (
        <div className="status-panel__alert" data-testid="rejection-alert">
          <Alert theme="error" title="驳回意见" message={notes.rejectionReason} />
        </div>
      ) : null}
    </section>
  );
}
