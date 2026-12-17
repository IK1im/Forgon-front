import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { libraryApi } from '../api';
import { ApiError } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { coverFallback } from '../components/GameTile';
import { StateBlock } from '../components/StateBlock';
import type { GameStatus, LibraryEntry, PurchasePlatform } from '../types';
import { GAME_STATUS_LABELS, PLATFORM_LABELS } from '../types';

const STATUSES = Object.keys(GAME_STATUS_LABELS) as GameStatus[];
const PLATFORMS = Object.keys(PLATFORM_LABELS) as PurchasePlatform[];

export function LibraryPage() {
  const [entries, setEntries] = useState<LibraryEntry[]>([]);
  const [filter, setFilter] = useState<GameStatus | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState<LibraryEntry | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await libraryApi.list();
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(
    () =>
      filter === 'ALL'
        ? entries
        : entries.filter((e) => e.status === filter),
    [entries, filter],
  );

  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    setError('');
    try {
      const updated = await libraryApi.update(editing.id, {
        status: editing.status,
        personalRating: editing.personalRating,
        hoursPlayed: editing.hoursPlayed,
        playCount: editing.playCount,
        achievementsCount: editing.achievementsCount,
        purchased: editing.purchased,
        platforms: editing.platforms ?? [],
        note: editing.note,
      });
      setEntries((list) =>
        list.map((e) => (e.id === updated.id ? updated : e)),
      );
      setEditing(null);
      setMessage('Изменения сохранены');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось сохранить');
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (pendingDeleteId == null) return;
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    try {
      await libraryApi.remove(id);
      setEntries((list) => list.filter((e) => e.id !== id));
      setMessage('Удалено из библиотеки');
      if (editing?.id === id) setEditing(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось удалить');
    }
  }

  return (
    <div data-testid="library-page">
      <div className="section-head">
        <div>
          <h2>Моя библиотека</h2>
          <p style={{ margin: 0 }}>Статусы, часы, ачивки и покупки</p>
        </div>
      </div>

      <div className="chips" data-testid="library-filters">
        <button
          type="button"
          className={`chip${filter === 'ALL' ? ' active' : ''}`}
          onClick={() => setFilter('ALL')}
        >
          Все
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            className={`chip${filter === s ? ' active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {GAME_STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {message && <div className="success-banner">{message}</div>}

      <StateBlock
        loading={loading}
        error={error && entries.length === 0 ? error : undefined}
        empty={!loading && !error && filtered.length === 0}
        emptyTitle={
          filter === 'ALL' ? 'Библиотека пуста' : 'Нет игр с таким статусом'
        }
        emptyHint={<Link to="/">Открыть каталог</Link>}
        emptyTestId="library-empty"
      >
        {error && entries.length > 0 && (
          <div className="error-banner">{error}</div>
        )}
        <div className="panel" data-testid="library-list">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="library-row"
              data-testid="library-entry"
            >
              <Link to={`/games/${entry.game.id}`}>
                <img
                  src={entry.game.coverUrl || coverFallback(entry.game.title)}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.src = coverFallback(entry.game.title);
                  }}
                />
              </Link>
              <div>
                <Link to={`/games/${entry.game.id}`}>
                  <strong>{entry.game.title}</strong>
                </Link>
                <div className="muted">
                  {GAME_STATUS_LABELS[entry.status]} ·{' '}
                  {entry.hoursPlayed ?? 0} ч · ачивки:{' '}
                  {entry.achievementsCount ?? 0}
                  {entry.purchased ? ' · куплена' : ''}
                </div>
                <div
                  className="progress"
                  style={{ marginTop: '0.5rem', maxWidth: 220 }}
                >
                  <span
                    style={{
                      width: `${Math.min(100, ((entry.achievementsCount ?? 0) / 50) * 100)}%`,
                    }}
                  />
                </div>
              </div>
              <div className="table-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  data-testid="edit-library"
                  onClick={() => setEditing({ ...entry })}
                >
                  Изменить
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  data-testid="remove-library"
                  onClick={() => setPendingDeleteId(entry.id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      </StateBlock>

      {editing && (
        <div
          className="panel"
          style={{ marginTop: '1.25rem' }}
          data-testid="library-edit"
        >
          <h3>Редактирование: {editing.game.title}</h3>
          <div className="form-grid">
            <div className="field">
              <label>Статус</label>
              <select
                value={editing.status}
                data-testid="edit-status"
                onChange={(e) => {
                  const status = e.target.value as GameStatus;
                  setEditing((prev) => (prev ? { ...prev, status } : prev));
                }}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {GAME_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Часы</label>
              <input
                type="number"
                min={0}
                step={0.1}
                value={editing.hoursPlayed ?? 0}
                data-testid="edit-hours"
                onChange={(e) => {
                  const hoursPlayed = Number(e.target.value);
                  setEditing((prev) =>
                    prev ? { ...prev, hoursPlayed } : prev,
                  );
                }}
              />
            </div>
            <div className="field">
              <label>Запуски</label>
              <input
                type="number"
                min={0}
                value={editing.playCount ?? 0}
                onChange={(e) => {
                  const playCount = Number(e.target.value);
                  setEditing((prev) =>
                    prev ? { ...prev, playCount } : prev,
                  );
                }}
              />
            </div>
            <div className="field">
              <label>Ачивки</label>
              <input
                type="number"
                min={0}
                value={editing.achievementsCount ?? 0}
                data-testid="edit-achievements"
                onChange={(e) => {
                  const achievementsCount = Number(e.target.value);
                  setEditing((prev) =>
                    prev ? { ...prev, achievementsCount } : prev,
                  );
                }}
              />
            </div>
            <div className="field">
              <label>Рейтинг (1–10)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={editing.personalRating ?? ''}
                onChange={(e) => {
                  const personalRating = e.target.value
                    ? Number(e.target.value)
                    : null;
                  setEditing((prev) =>
                    prev ? { ...prev, personalRating } : prev,
                  );
                }}
              />
            </div>
            <div className="field">
              <label>Покупка</label>
              <label className="check-card">
                <input
                  type="checkbox"
                  checked={Boolean(editing.purchased)}
                  data-testid="edit-purchased"
                  onChange={(e) => {
                    const purchased = e.target.checked;
                    setEditing((prev) =>
                      prev ? { ...prev, purchased } : prev,
                    );
                  }}
                />
                <span>
                  <strong>Куплена</strong>
                  <small>Отметьте, если лицензия уже есть</small>
                </span>
              </label>
            </div>
            <div className="field full">
              <label>Площадки</label>
              <div className="chips">
                {PLATFORMS.map((p) => {
                  const selected = editing.platforms?.includes(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      className={`chip${selected ? ' active' : ''}`}
                      data-testid={`platform-${p}`}
                      onClick={() => {
                        setEditing((prev) => {
                          if (!prev) return prev;
                          const current = prev.platforms ?? [];
                          return {
                            ...prev,
                            platforms: selected
                              ? current.filter((x) => x !== p)
                              : [...current, p],
                          };
                        });
                      }}
                    >
                      {PLATFORM_LABELS[p]}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="field full">
              <label>Заметка</label>
              <textarea
                value={editing.note ?? ''}
                onChange={(e) => {
                  const note = e.target.value;
                  setEditing((prev) => (prev ? { ...prev, note } : prev));
                }}
              />
            </div>
          </div>
          <div className="table-actions">
            <button
              type="button"
              className="btn btn-primary"
              data-testid="save-library"
              disabled={saving}
              onClick={() => void saveEdit()}
            >
              Сохранить
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setEditing(null)}
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeleteId != null}
        title="Удалить игру?"
        message="Игра будет убрана из вашей библиотеки. Это действие нельзя отменить."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
