import type { ReactNode } from 'react';

export interface FieldCounterProps {
  count: number;
  max: number;
  min?: number;
  testId?: string;
}

/** Character counter that turns red as soon as the value leaves the allowed range. */
export function FieldCounter({ count, max, min = 0, testId }: FieldCounterProps) {
  const state = count > max ? 'over' : count < min ? 'under' : 'ok';
  return (
    <span className={'counter counter--' + state} data-testid={testId} data-state={state}>
      {count} / {max}
    </span>
  );
}

export interface FieldErrorProps {
  message?: string;
  testId?: string;
}

export function FieldError({ message, testId }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p className="field-error" role="alert" data-testid={testId}>
      {message}
    </p>
  );
}

export interface SectionCardProps {
  testId?: string;
  title: string;
  subtitle?: string;
  extra?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function SectionCard({ testId, title, subtitle, extra, className, children }: SectionCardProps) {
  return (
    <section className={'section-card' + (className ? ' ' + className : '')} data-testid={testId}>
      <header className="section-card__head">
        <div>
          <h2 className="section-card__title">{title}</h2>
          {subtitle ? <p className="section-card__subtitle">{subtitle}</p> : null}
        </div>
        {extra ? <div className="section-card__extra">{extra}</div> : null}
      </header>
      <div className="section-card__body">{children}</div>
    </section>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="field-label">{children}</span>;
}
