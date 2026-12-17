import type { ReactNode } from 'react';

type StateBlockProps = {
  loading?: boolean;
  error?: string;
  empty?: boolean;
  emptyTitle?: string;
  emptyHint?: ReactNode;
  emptyTestId?: string;
  children?: ReactNode;
};

export function StateBlock({
  loading,
  error,
  empty,
  emptyTitle = 'Пока пусто',
  emptyHint,
  emptyTestId = 'state-empty',
  children,
}: StateBlockProps) {
  if (loading) {
    return (
      <div className="state-block state-loading" data-testid="state-loading">
        <div className="state-spinner" aria-hidden />
        <p>Загрузка…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-block state-error" data-testid="state-error">
        <strong>Не удалось загрузить</strong>
        <p>{error}</p>
      </div>
    );
  }

  if (empty) {
    return (
      <div className="state-block state-empty" data-testid={emptyTestId}>
        <strong>{emptyTitle}</strong>
        {emptyHint ? <div className="state-hint">{emptyHint}</div> : null}
      </div>
    );
  }

  return <>{children}</>;
}
