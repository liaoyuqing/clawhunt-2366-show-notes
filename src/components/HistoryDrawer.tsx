import { useEffect, useState } from 'react';
import { Button, Drawer } from 'tdesign-react';
import { buildDiff, diffChars, type DiffField } from '../lib/diff';
import { formatDateTime } from '../lib/format';
import type { ShowNotes, VersionKind, VersionRecord } from '../types';

const KIND_LABEL: Record<VersionKind, string> = {
  seed: '初稿生成',
  manual_save: '人工保存',
  regenerate: '重新生成',
  submit_review: '提交复核',
};

interface HistoryDrawerProps {
  open: boolean;
  versions: VersionRecord[];
  currentNotes: ShowNotes;
  onClose: () => void;
}

function DiffBody({ field }: { field: DiffField }) {
  if (!field.changed) {
    return <p className="diff-field__same">{field.before || '（空）'}</p>;
  }
  if (field.kind === 'text' && Math.max(field.before.length, field.after.length) <= 60) {
    return (
      <div className="diff-inline">
        {diffChars(field.before, field.after).map((segment, index) => {
          if (segment.type === 'same') return <span key={index}>{segment.text}</span>;
          if (segment.type === 'del') return <del key={index}>{segment.text}</del>;
          return <ins key={index}>{segment.text}</ins>;
        })}
      </div>
    );
  }
  return (
    <div className="diff-lines">
      <pre className="diff-block diff-block--del">{field.before || '（空）'}</pre>
      <pre className="diff-block diff-block--add">{field.after || '（空）'}</pre>
    </div>
  );
}

export function HistoryDrawer({ open, versions, currentNotes, onClose }: HistoryDrawerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = versions.find((version) => version.version < currentNotes.version);
    setSelectedId((previous ?? versions[0])?.id ?? null);
  }, [open, versions, currentNotes.version]);

  const selected = versions.find((version) => version.id === selectedId) ?? null;
  const fields = selected ? buildDiff(currentNotes, selected.snapshot) : [];
  const changedCount = fields.filter((field) => field.changed).length;

  return (
    <Drawer
      visible={open}
      onClose={onClose}
      header="历史版本与差异"
      size="820px"
      footer={
        <Button variant="outline" onClick={onClose} data-testid="btn-history-close">
          关闭
        </Button>
      }
    >
      <div className="history" data-testid="history-drawer">
        <ol className="history__list">
          {versions.map((version) => (
            <li key={version.id}>
              <button
                type="button"
                className={'history__item' + (version.id === selectedId ? ' history__item--active' : '')}
                onClick={() => setSelectedId(version.id)}
                data-testid={'version-item-' + version.version}
                aria-pressed={version.id === selectedId}
              >
                <span className="history__version">v{version.version}</span>
                <span className="history__kind">{KIND_LABEL[version.kind]}</span>
                <span className="history__author">{version.author}</span>
                <span className="history__time">{formatDateTime(version.createdAt)}</span>
                {version.note ? <span className="history__note">{version.note}</span> : null}
              </button>
            </li>
          ))}
        </ol>

        {selected ? (
          <section className="history__diff" data-testid="version-diff">
            <header className="history__diff-head">
              <h4>
                v{selected.version} → 当前 v{currentNotes.version}
              </h4>
              <span className={'badge ' + (changedCount > 0 ? 'badge--warning' : 'badge--muted')}>
                {changedCount > 0 ? changedCount + ' 处差异' : '无差异'}
              </span>
            </header>
            {fields.map((field) => (
              <div className="diff-field" data-testid={'diff-field-' + field.key} data-changed={field.changed ? 'true' : 'false'} key={field.key}>
                <div className="diff-field__label">
                  <span>{field.label}</span>
                  {field.changed ? <span className="badge badge--warning">已修改</span> : <span className="badge badge--muted">无变化</span>}
                </div>
                <DiffBody field={field} />
              </div>
            ))}
          </section>
        ) : (
          <p className="history__empty">暂无历史版本。</p>
        )}
      </div>
    </Drawer>
  );
}
