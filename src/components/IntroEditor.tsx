import { Button, Input, Radio, RadioGroup, Textarea } from 'tdesign-react';
import { charLength } from '../lib/text';
import { GUEST_INTRO_MAX, INTRO_MAX, INTRO_MIN, KEY_POINT_MAX, KEY_POINT_MIN, type FormErrors } from '../lib/validation';
import type { ShowNotesDraft } from '../types';
import { FieldCounter, FieldError, SectionCard } from './common';

interface IntroEditorProps {
  draft: ShowNotesDraft;
  errors: FormErrors;
  readOnly: boolean;
  onChange: (patch: Partial<ShowNotesDraft>) => void;
}

export function IntroEditor({ draft, errors, readOnly, onChange }: IntroEditorProps) {
  const updateCandidate = (id: string, text: string) => {
    onChange({
      titleCandidates: draft.titleCandidates.map((candidate) =>
        candidate.id === id ? { ...candidate, text } : candidate,
      ),
    });
  };

  const updateKeyPoint = (index: number, value: string) => {
    onChange({ keyPoints: draft.keyPoints.map((point, current) => (current === index ? value : point)) });
  };

  const addKeyPoint = () => {
    if (draft.keyPoints.length >= KEY_POINT_MAX) return;
    onChange({ keyPoints: [...draft.keyPoints, ''] });
  };

  const removeKeyPoint = (index: number) => {
    if (draft.keyPoints.length <= KEY_POINT_MIN) return;
    onChange({ keyPoints: draft.keyPoints.filter((_, current) => current !== index) });
  };

  const moveKeyPoint = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.keyPoints.length) return;
    const next = [...draft.keyPoints];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange({ keyPoints: next });
  };

  return (
    <div className="intro-editor">
      <SectionCard
        testId="title-candidates"
        title="标题候选"
        subtitle="3 个候选，单选一个作为本期标题，选中的候选可直接改写。"
      >
        <RadioGroup
          value={draft.selectedTitleId}
          onChange={(value) => onChange({ selectedTitleId: String(value) })}
          disabled={readOnly}
          className="title-candidates"
        >
          {draft.titleCandidates.map((candidate, index) => {
            const selected = candidate.id === draft.selectedTitleId;
            return (
              <div
                className={'title-candidate' + (selected ? ' title-candidate--selected' : '')}
                data-selected={selected ? 'true' : 'false'}
                data-testid={'title-candidate-' + index}
                key={candidate.id}
              >
                <Radio value={candidate.id}>候选 {index + 1}</Radio>
                <label className="input-shell title-candidate__input">
                  <span className="sr-only">候选 {index + 1} 标题文本</span>
                  <Input
                    value={candidate.text}
                    onChange={(value) => updateCandidate(candidate.id, String(value))}
                    disabled={readOnly}
                    status={selected && errors.selectedTitle ? 'error' : 'default'}
                  />
                </label>
              </div>
            );
          })}
        </RadioGroup>
        <FieldError message={errors.selectedTitle} testId="title-error" />
      </SectionCard>

      <SectionCard testId="intro-section" title="节目简介" subtitle="120-300 字，作为节目在会员空间内的介绍文案。">
        <div className="field">
          <div className="field-label-row">
            <span className="field-label">简介内容</span>
            <FieldCounter count={charLength(draft.intro)} max={INTRO_MAX} min={INTRO_MIN} testId="intro-counter" />
          </div>
          <label className="input-shell input-shell--block" data-testid="intro-input">
            <span className="sr-only">节目简介</span>
            <Textarea
              value={draft.intro}
              onChange={(value) => onChange({ intro: String(value) })}
              status={errors.intro ? 'error' : 'default'}
              autosize={{ minRows: 7, maxRows: 12 }}
              disabled={readOnly}
              placeholder="介绍本期主题、嘉宾观点与可复用的方法（120-300 字）"
            />
          </label>
          <p className="field-hint">少于 {INTRO_MIN} 字或多于 {INTRO_MAX} 字时计数标红，且保存与提交不可用。</p>
          <FieldError message={errors.intro} testId="intro-error" />
        </div>
      </SectionCard>

      <SectionCard testId="guest-intro-section" title="嘉宾介绍" subtitle="不超过 80 字，随节目一起展示。">
        <div className="field">
          <div className="field-label-row">
            <span className="field-label">嘉宾信息</span>
            <FieldCounter count={charLength(draft.guestIntro)} max={GUEST_INTRO_MAX} testId="guest-intro-counter" />
          </div>
          <label className="input-shell input-shell--block" data-testid="guest-intro-input">
            <span className="sr-only">嘉宾介绍</span>
            <Textarea
              value={draft.guestIntro}
              onChange={(value) => onChange({ guestIntro: String(value) })}
              status={errors.guestIntro ? 'error' : 'default'}
              autosize={{ minRows: 2, maxRows: 4 }}
              disabled={readOnly}
              placeholder="姓名、职务与关注方向（80 字以内）"
            />
          </label>
          <FieldError message={errors.guestIntro} testId="guest-intro-error" />
        </div>
      </SectionCard>

      <SectionCard
        testId="key-points-section"
        title="本期要点"
        subtitle="3-5 条，可新增、删除与调整顺序，用于节目列表的要点展示。"
        extra={<span className="badge">{draft.keyPoints.length} / {KEY_POINT_MAX} 条</span>}
      >
        <div className="key-points">
          {draft.keyPoints.map((point, index) => (
            <div className="key-point" data-testid={'key-point-' + index} key={'point-' + index}>
              <span className="key-point__index">{index + 1}</span>
              <label className="input-shell key-point__input">
                <span className="sr-only">第 {index + 1} 条要点</span>
                <Input
                  value={point}
                  onChange={(value) => updateKeyPoint(index, String(value))}
                  status={errors.keyPointRows[index] ? 'error' : 'default'}
                  disabled={readOnly}
                  size="small"
                  placeholder="一条可执行的观点或结论"
                />
              </label>
              <div className="key-point__tools">
                <Button
                  size="small"
                  variant="text"
                  onClick={() => moveKeyPoint(index, -1)}
                  disabled={readOnly || index === 0}
                  data-testid={'key-point-up-' + index}
                >
                  上移
                </Button>
                <Button
                  size="small"
                  variant="text"
                  onClick={() => moveKeyPoint(index, 1)}
                  disabled={readOnly || index === draft.keyPoints.length - 1}
                  data-testid={'key-point-down-' + index}
                >
                  下移
                </Button>
                <Button
                  size="small"
                  variant="text"
                  theme="danger"
                  onClick={() => removeKeyPoint(index)}
                  disabled={readOnly || draft.keyPoints.length <= KEY_POINT_MIN}
                  data-testid={'key-point-remove-' + index}
                >
                  删除
                </Button>
              </div>
              <FieldError message={errors.keyPointRows[index]} testId={'key-point-error-' + index} />
            </div>
          ))}
        </div>
        <div className="key-points__footer">
          <Button
            size="small"
            variant="outline"
            onClick={addKeyPoint}
            disabled={readOnly || draft.keyPoints.length >= KEY_POINT_MAX}
            data-testid="btn-add-key-point"
          >
            新增要点
          </Button>
          <span className="field-hint">需保留 {KEY_POINT_MIN}-{KEY_POINT_MAX} 条。</span>
        </div>
        <FieldError message={errors.keyPointsCount} testId="key-points-count-error" />
      </SectionCard>
    </div>
  );
}
