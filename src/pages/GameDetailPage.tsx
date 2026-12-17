import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gamesApi, libraryApi } from '../api';
import { ApiError } from '../api/client';
import { useAuthStore } from '../auth/store';
import { coverFallback } from '../components/GameTile';
import { StateBlock } from '../components/StateBlock';
import type { Game, GameStatus, LibraryEntry } from '../types';
import { GAME_STATUS_LABELS } from '../types';

export function GameDetailPage() {
  const { id } = useParams();
  const gameId = Number(id);
  const token = useAuthStore((s) => s.token);

  const [game, setGame] = useState<Game | null>(null);
  const [libraryEntry, setLibraryEntry] = useState<LibraryEntry | null>(null);
  const [additions, setAdditions] = useState<number | null>(null);
  const [status, setStatus] = useState<GameStatus>('BACKLOG');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!Number.isFinite(gameId)) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setLibraryEntry(null);

    const loadLibrary = token
      ? libraryApi
          .list()
          .then((list) => list.find((e) => e.game.id === gameId) ?? null)
          .catch(() => null)
      : Promise.resolve(null);

    Promise.all([gamesApi.get(gameId), loadLibrary])
      .then(async ([g, entry]) => {
        if (cancelled) return;
        setGame(g);
        setLibraryEntry(entry);
        if (entry) setStatus(entry.status);
        try {
          const stats = await gamesApi.stats(gameId);
          if (!cancelled) setAdditions(stats.additionsCount);
        } catch {
          /* no-op */
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [gameId, token]);

  async function addToLibrary(e: FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const entry = await libraryApi.add(gameId, status);
      setLibraryEntry(entry);
      setMessage('Игра добавлена в библиотеку');
      setAdditions((n) => (n == null ? 1 : n + 1));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка добавления');
    }
  }

  if (loading) {
    return (
      <div data-testid="game-detail-loading">
        <StateBlock loading />
      </div>
    );
  }

  if (!game) {
    return (
      <div data-testid="game-detail-error">
        <StateBlock error={error || 'Игра не найдена'} />
      </div>
    );
  }

  const inLibrary = Boolean(libraryEntry);

  return (
    <div data-testid="game-detail">
      <div className="detail-layout">
        <div>
          <div className="detail-cover">
            <img
              src={game.coverUrl || coverFallback(game.title)}
              alt={game.title}
              onError={(e) => {
                e.currentTarget.src = coverFallback(game.title);
              }}
            />
          </div>
          {token ? (
            inLibrary ? (
              <div className="panel" style={{ marginTop: '1rem' }}>
                <div className="success-banner" style={{ marginBottom: '0.75rem' }}>
                  Уже в библиотеке
                  {libraryEntry
                    ? ` · ${GAME_STATUS_LABELS[libraryEntry.status]}`
                    : ''}
                </div>
                <Link
                  to="/library"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  data-testid="open-in-library"
                >
                  Открыть в библиотеке
                </Link>
              </div>
            ) : (
              <form onSubmit={addToLibrary} style={{ marginTop: '1rem' }}>
                <div className="field">
                  <label htmlFor="lib-status">Статус</label>
                  <select
                    id="lib-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as GameStatus)}
                    data-testid="add-status"
                  >
                    {(Object.keys(GAME_STATUS_LABELS) as GameStatus[]).map(
                      (s) => (
                        <option key={s} value={s}>
                          {GAME_STATUS_LABELS[s]}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <button
                  className="btn btn-primary"
                  type="submit"
                  data-testid="add-to-library"
                  style={{ width: '100%' }}
                >
                  В библиотеку
                </button>
              </form>
            )
          ) : (
            <p style={{ marginTop: '1rem' }}>
              <Link to="/login">Войдите</Link>, чтобы добавить игру.
            </p>
          )}
        </div>

        <div>
          <h1 data-testid="game-title">{game.title}</h1>
          {message && <div className="success-banner">{message}</div>}
          {error && <div className="error-banner">{error}</div>}
          <p data-testid="game-description">
            {game.description || 'Описание пока не добавлено.'}
          </p>

          <dl className="meta-list" data-testid="game-meta">
            <div>
              <dt>Жанр</dt>
              <dd>{game.genre || '—'}</dd>
            </div>
            <div>
              <dt>Издатель</dt>
              <dd>{game.publisher || '—'}</dd>
            </div>
            <div>
              <dt>Разработчик</dt>
              <dd>{game.developer || '—'}</dd>
            </div>
            <div>
              <dt>Дата выхода</dt>
              <dd>{game.releaseDate || '—'}</dd>
            </div>
            <div>
              <dt>Metacritic</dt>
              <dd>{game.metacriticScore ?? '—'}</dd>
            </div>
            <div>
              <dt>В библиотеках</dt>
              <dd>{additions ?? '—'}</dd>
            </div>
            <div>
              <dt>Локализация</dt>
              <dd>{game.localizationInfo || '—'}</dd>
            </div>
          </dl>

          <div className="panel" style={{ marginBottom: '1rem' }}>
            <h3>Минимальные требования ПК</h3>
            <p data-testid="pc-min" style={{ whiteSpace: 'pre-wrap' }}>
              {game.minPcRequirements || 'Нет данных'}
            </p>
            <h3>Рекомендуемые требования ПК</h3>
            <p data-testid="pc-rec" style={{ whiteSpace: 'pre-wrap' }}>
              {game.recommendedPcRequirements || 'Нет данных'}
            </p>
          </div>

          {game.screenshotUrls && game.screenshotUrls.length > 0 && (
            <>
              <h3>Скриншоты</h3>
              <div className="screenshots">
                {game.screenshotUrls.map((url) => (
                  <img key={url} src={url} alt="" loading="lazy" />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
