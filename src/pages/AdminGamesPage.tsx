import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { gamesApi } from '../api';
import { ApiError } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { Game, GameRequest } from '../types';

const emptyForm: GameRequest = {
  title: '',
  description: '',
  genre: '',
  publisher: '',
  developer: '',
  releaseDate: '',
  coverUrl: '',
  minPcRequirements: '',
  recommendedPcRequirements: '',
};

export function AdminGamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [form, setForm] = useState<GameRequest>(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  async function load() {
    const data = await gamesApi.search(undefined, 200);
    setGames(data);
  }

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
  }, []);

  function startEdit(game: Game) {
    setEditId(game.id);
    setForm({
      title: game.title,
      slug: game.slug ?? undefined,
      description: game.description ?? '',
      genre: game.genre ?? '',
      publisher: game.publisher ?? '',
      developer: game.developer ?? '',
      releaseDate: game.releaseDate ?? '',
      coverUrl: game.coverUrl ?? '',
      websiteUrl: game.websiteUrl ?? '',
      minPcRequirements: game.minPcRequirements ?? '',
      recommendedPcRequirements: game.recommendedPcRequirements ?? '',
      localizationInfo: game.localizationInfo ?? '',
      metacriticScore: game.metacriticScore ?? undefined,
      steamAppId: game.steamAppId ?? undefined,
      egsId: game.egsId ?? undefined,
      screenshotUrls: game.screenshotUrls,
    });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    const payload: GameRequest = {
      ...form,
      title: form.title.trim(),
      metacriticScore: form.metacriticScore
        ? Number(form.metacriticScore)
        : undefined,
      steamAppId: form.steamAppId ? Number(form.steamAppId) : undefined,
      egsId: form.egsId ? Number(form.egsId) : undefined,
    };
    try {
      if (editId) {
        await gamesApi.update(editId, payload);
        setMessage('Игра обновлена');
      } else {
        await gamesApi.create(payload);
        setMessage('Игра создана');
      }
      setForm(emptyForm);
      setEditId(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка сохранения');
    }
  }

  async function confirmDelete() {
    if (pendingDeleteId == null) return;
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    try {
      await gamesApi.remove(id);
      setMessage('Игра удалена из каталога');
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка удаления');
    }
  }

  return (
    <div data-testid="admin-games">
      <div className="section-head">
        <div>
          <h2>Админ: игры</h2>
          <p style={{ margin: 0 }}>CRUD каталога</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}

      <form
        className="panel"
        onSubmit={onSubmit}
        style={{ marginBottom: '1.25rem' }}
        data-testid="admin-game-form"
      >
        <h3>{editId ? 'Редактирование' : 'Новая игра'}</h3>
        <div className="form-grid">
          <div className="field">
            <label>Название</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              data-testid="admin-title"
            />
          </div>
          <div className="field">
            <label>Жанр</label>
            <input
              value={form.genre ?? ''}
              onChange={(e) => setForm({ ...form, genre: e.target.value })}
              data-testid="admin-genre"
            />
          </div>
          <div className="field">
            <label>Издатель</label>
            <input
              value={form.publisher ?? ''}
              onChange={(e) => setForm({ ...form, publisher: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Разработчик</label>
            <input
              value={form.developer ?? ''}
              onChange={(e) => setForm({ ...form, developer: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Дата выхода</label>
            <input
              type="date"
              value={form.releaseDate ?? ''}
              onChange={(e) =>
                setForm({ ...form, releaseDate: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Обложка URL</label>
            <input
              value={form.coverUrl ?? ''}
              onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
            />
          </div>
          <div className="field full">
            <label>Описание</label>
            <textarea
              value={form.description ?? ''}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              data-testid="admin-description"
            />
          </div>
          <div className="field full">
            <label>Мин. требования ПК</label>
            <textarea
              value={form.minPcRequirements ?? ''}
              onChange={(e) =>
                setForm({ ...form, minPcRequirements: e.target.value })
              }
            />
          </div>
          <div className="field full">
            <label>Рек. требования ПК</label>
            <textarea
              value={form.recommendedPcRequirements ?? ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  recommendedPcRequirements: e.target.value,
                })
              }
            />
          </div>
        </div>
        <div className="table-actions">
          <button className="btn btn-primary" type="submit" data-testid="admin-save">
            {editId ? 'Сохранить' : 'Создать'}
          </button>
          {editId && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setEditId(null);
                setForm(emptyForm);
              }}
            >
              Отмена
            </button>
          )}
        </div>
      </form>

      <div className="panel">
        <h3>Каталог ({games.length})</h3>
        {games.map((g) => (
          <div key={g.id} className="library-row">
            <div style={{ gridColumn: '1 / -1', width: '100%' }}>
              <Link to={`/games/${g.id}`}>
                <strong>{g.title}</strong>
              </Link>
              <div className="muted">{g.genre || 'без жанра'}</div>
              <div className="table-actions" style={{ marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => startEdit(g)}
                >
                  Изменить
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setPendingDeleteId(g.id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={pendingDeleteId != null}
        title="Удалить игру?"
        message="Игра будет удалена из общего каталога."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
