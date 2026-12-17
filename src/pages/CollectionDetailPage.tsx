import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collectionsApi, gamesApi } from '../api';
import { ApiError } from '../api/client';
import { useAuthStore } from '../auth/store';
import { GameTile } from '../components/GameTile';
import type {
  CollectionGameEntry,
  CollectionView,
  Game,
  Privacy,
} from '../types';
import { PRIVACY_LABELS } from '../types';

export function CollectionDetailPage() {
  const { id } = useParams();
  const collectionId = Number(id);
  const user = useAuthStore((s) => s.user);

  const [collection, setCollection] = useState<CollectionView | null>(null);
  const [games, setGames] = useState<CollectionGameEntry[]>([]);
  const [catalog, setCatalog] = useState<Game[]>([]);
  const [gameId, setGameId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState<Privacy>('PRIVATE');
  const [score, setScore] = useState(5);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const isOwner = user && collection && collection.owner.id === user.id;

  async function load() {
    const data = await collectionsApi.get(collectionId);
    setCollection(data.collection);
    setGames(data.games);
    setName(data.collection.name);
    setDescription(data.collection.description ?? '');
    setPrivacy(data.collection.privacy);
  }

  useEffect(() => {
    if (!Number.isFinite(collectionId)) return;
    load().catch((err: Error) => setError(err.message));
    gamesApi.search(undefined, 100).then(setCatalog).catch(() => undefined);
  }, [collectionId]);

  async function onUpdate(e: FormEvent) {
    e.preventDefault();
    if (!isOwner) return;
    setError('');
    try {
      const updated = await collectionsApi.update(collectionId, {
        name: name.trim(),
        description: description.trim() || undefined,
        privacy,
      });
      setCollection(updated);
      setMessage('Подборка обновлена');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка обновления');
    }
  }

  async function onAddGame(e: FormEvent) {
    e.preventDefault();
    if (!isOwner) return;
    try {
      await collectionsApi.addGame(collectionId, Number(gameId));
      setGameId('');
      await load();
      setMessage('Игра добавлена');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось добавить игру');
    }
  }

  async function onRemoveGame(gameIdToRemove: number) {
    try {
      await collectionsApi.removeGame(collectionId, gameIdToRemove);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось удалить');
    }
  }

  async function onRate(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await collectionsApi.rate(collectionId, score);
      if (collection) {
        setCollection({
          ...collection,
          avgRating: res.avgRating,
          ratingCount: res.ratingCount,
        });
      }
      setMessage('Оценка сохранена');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось оценить');
    }
  }

  if (!collection && !error) return <div className="muted">Загрузка…</div>;
  if (!collection) return <div className="error-banner">{error}</div>;

  return (
    <div data-testid="collection-detail">
      <div className="section-head">
        <div>
          <h2 data-testid="collection-title">{collection.name}</h2>
          <p style={{ margin: 0 }}>
            {PRIVACY_LABELS[collection.privacy]} · владелец{' '}
            {collection.owner.username} · рейтинг{' '}
            {collection.avgRating.toFixed(1)} ({collection.ratingCount})
          </p>
        </div>
        <Link to="/collections" className="btn btn-ghost">
          Назад
        </Link>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      {collection.description && <p>{collection.description}</p>}

      {isOwner && (
        <>
          <form className="panel" onSubmit={onUpdate} style={{ marginBottom: '1rem' }}>
            <h3>Настройки</h3>
            <div className="form-grid">
              <div className="field">
                <label>Название</label>
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="field">
                <label>Приватность</label>
                <select
                  value={privacy}
                  onChange={(e) => setPrivacy(e.target.value as Privacy)}
                  data-testid="edit-collection-privacy"
                >
                  {(Object.keys(PRIVACY_LABELS) as Privacy[]).map((p) => (
                    <option key={p} value={p}>
                      {PRIVACY_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label>Описание</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
            <button className="btn btn-primary" type="submit">
              Сохранить
            </button>
          </form>

          <form className="panel" onSubmit={onAddGame} style={{ marginBottom: '1rem' }}>
            <h3>Добавить игру</h3>
            <div className="field">
              <label>Игра</label>
              <select
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
                required
                data-testid="collection-add-game"
              >
                <option value="">Выберите…</option>
                {catalog.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn" type="submit" data-testid="collection-add-game-submit">
              Добавить
            </button>
          </form>
        </>
      )}

      <form className="panel" onSubmit={onRate} style={{ marginBottom: '1rem' }}>
        <h3>Оценить подборку</h3>
        <div className="field">
          <label>Оценка (1–10)</label>
          <input
            type="number"
            min={1}
            max={10}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            data-testid="collection-rate"
          />
        </div>
        <button className="btn btn-primary" type="submit">
          Отправить
        </button>
      </form>

      <div className="section-head">
        <h3>Игры ({games.length})</h3>
      </div>
      <div className="game-grid">
        {games.map((entry) => (
          <div key={entry.id}>
            <GameTile game={entry.game} />
            {isOwner && (
              <button
                type="button"
                className="btn btn-danger"
                style={{ marginTop: '0.5rem', width: '100%' }}
                onClick={() => void onRemoveGame(entry.game.id)}
              >
                Убрать
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
