import { Button } from 'tdesign-react';
import type { ValidationResult } from '../lib/validation';
import type { ReviewStatus } from '../types';
import type { BusyAction } from '../hooks/useShowNotes';

interface ActionBarProps {
  status: ReviewStatus;
  validation: ValidationResult;
  dirty: boolean;
  readOnly: boolean;
  busy: BusyAction;
  onSave: () => void;
  onRegenerate: () => void;
  onHistory: () => void;
  onSubmit: () => void;
}

function statusText(status: ReviewStatus, validation: ValidationResult, dirty: boolean): string {
  if (status === 'in_review') return '审核中：表单已锁定，等待复核结果。';
  if (status === 'approved') return '已通过：当前版本为已验收内容，如需调整请由编辑重新发起一版。';
  if (!validation.valid) return '还有 ' + validation.errorCount + ' 处需要修正：' + (validation.firstError ?? '');
  if (dirty) return '有未保存的修改，保存后才能提交复核。';
  return '所有修改已保存，可提交复核。';
}

export function ActionBar({ status, validation, dirty, readOnly, busy, onSave, onRegenerate, onHistory, onSubmit }: ActionBarProps) {
  const blocked = busy !== null;
  return (
    <footer className="action-bar" data-testid="action-bar">
      <div className="action-bar__status" data-testid="validation-summary" data-valid={validation.valid ? 'true' : 'false'}>
        <span className={'dot ' + (validation.valid ? 'dot--ok' : 'dot--error')} aria-hidden="true" />
        <span>{statusText(status, validation, dirty)}</span>
      </div>
      <div className="action-bar__buttons">
        <Button variant="text" onClick={onHistory} data-testid="btn-history">
          历史版本
        </Button>
        <Button variant="outline" onClick={onRegenerate} disabled={readOnly || blocked} data-testid="btn-regenerate">
          重新生成
        </Button>
        <Button
          theme="primary"
          variant="outline"
          onClick={onSave}
          disabled={readOnly || !validation.valid || !dirty || blocked}
          loading={busy === 'save'}
          data-testid="btn-save"
        >
          保存为人工版本
        </Button>
        <Button
          theme="primary"
          onClick={onSubmit}
          disabled={readOnly || !validation.valid || dirty || blocked}
          loading={busy === 'submit'}
          data-testid="btn-submit"
        >
          提交复核
        </Button>
      </div>
    </footer>
  );
}
