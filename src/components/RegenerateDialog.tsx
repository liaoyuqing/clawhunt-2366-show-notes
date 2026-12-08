import { Dialog, Textarea } from 'tdesign-react';
import { charLength } from '../lib/text';
import { REGENERATE_NOTE_MAX, validateRegenerateNote } from '../lib/validation';
import { FieldCounter, FieldError } from './common';

interface RegenerateDialogProps {
  open: boolean;
  note: string;
  submitting: boolean;
  onNoteChange: (note: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RegenerateDialog({ open, note, submitting, onNoteChange, onConfirm, onCancel }: RegenerateDialogProps) {
  const error = validateRegenerateNote(note);
  return (
    <Dialog
      visible={open}
      header="带说明重新生成"
      width={560}
      onClose={onCancel}
      onCancel={onCancel}
      onConfirm={onConfirm}
      confirmBtn={{ content: '重新生成', loading: submitting, disabled: Boolean(error) }}
      cancelBtn={{ content: '取消' }}
    >
      <div className="regenerate-dialog">
        <p className="field-hint">
          说明会记录到版本历史，便于回溯本次重新生成的原因；重新生成会覆盖标题候选、简介与本期要点，并保留历史版本。
        </p>
        <label className="input-shell input-shell--block" data-testid="regen-note-input">
          <span className="sr-only">重新生成说明</span>
          <Textarea
            value={note}
            onChange={(value) => onNoteChange(String(value))}
            placeholder="例如：补充嘉宾在选品环节的具体案例，弱化行业术语（不超过 200 字）"
            autosize={{ minRows: 4, maxRows: 6 }}
            status={error ? 'error' : 'default'}
          />
        </label>
        <div className="field-label-row">
          <span className="field-hint">重新生成说明</span>
          <FieldCounter count={charLength(note)} max={REGENERATE_NOTE_MAX} testId="regen-note-counter" />
        </div>
        <FieldError message={error ?? undefined} testId="regen-note-error" />
      </div>
    </Dialog>
  );
}
