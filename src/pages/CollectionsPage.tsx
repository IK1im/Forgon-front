import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { collectionsApi } from '../api';
import { ApiError } from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StateBlock } from '../components/StateBlock';
import type { CollectionView, Privacy } from '../types';
import { PRIVACY_LABELS } from '../types';

export function CollectionsPage() {
  const [items, setItems] = useState<CollectionView[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [privacy, setPrivacy] = useState<Privacy>('PRIVATE');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  async function load() {
    const data = await collectionsApi.mine();
    setItems(Array.isArray(data) ? data : []);
  }

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    collectionsApi
      .mine()
      .then((data) => {
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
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
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    const createdName = name.trim();
    try {
      await collectionsApi.create({
        name: createdName,
        description: description.trim() || undefined,
        privacy,
      });
      setMessage('Подборка создана');
      setName('');
      setDescription('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка создания');
    }
    try {
      const data = await collectionsApi.mine();
      setItems(Array.isArray(data) ? data : []);
      if (data.some((c) => c.name === createdName)) {
        setMessage('Подборка создана');
        setError('');
        setName('');
        setDescription('');
      }
    } catch {
      /* no-op */
    }
  }

  async function confirmDelete() {
    if (pendingDeleteId == null) return;
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    try {
      await collectionsApi.remove(id);
      await load();
      setMessage('Подборка удалена');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка удаления');
    }
  }

  return (
    <div data-testid="collections-page">
      <div className="section-head">
        <div>
          <h2>Мои подборки</h2>
          <p style={{ margin: 0 }}>Создавайте и делитесь списками игр</p>
        </div>
        <Link to="/browse/genres" className="btn btn-ghost">
          Системные подборки
        </Link>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}

      <form
        className="panel"
        onSubmit={onCreate}
        style={{ marginBottom: '1.25rem' }}
        data-testid="collection-create"
      >
        <h3>Новая подборка</h3>
        <div className="form-grid">
          <div className="field">
            <label>Название</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-testid="collection-name"
            />
          </div>
          <div className="field">
            <label>Приватность</label>
            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as Privacy)}
              data-testid="collection-privacy"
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
        <button
          className="btn btn-primary"
          type="submit"
          data-testid="collection-create-submit"
        >
          Создать
        </button>
      </form>

      <div className="panel" data-testid="collections-list">
        <StateBlock
          loading={loading}
          empty={!loading && items.length === 0}
          emptyTitle="Подборок пока нет"
          emptyHint="Создайте первую подборку формой выше"
        >
          {items.map((c) => (
            <div
              key={c.id}
              className="library-row"
              data-testid="collection-item"
            >
              <div
                style={{
                  gridColumn: '1 / -1',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  width: '100%',
                }}
              >
                <div>
                  <Link to={`/collections/${c.id}`}>
                    <strong>{c.name}</strong>
                  </Link>
                  <div className="muted">
                    {PRIVACY_LABELS[c.privacy]} · {c.gameCount} игр · рейтинг{' '}
                    {c.avgRating.toFixed(1)} ({c.ratingCount})
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setPendingDeleteId(c.id)}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </StateBlock>
      </div>

      <ConfirmDialog
        open={pendingDeleteId != null}
        title="Удалить подборку?"
        message="Подборка будет удалена без возможности восстановления."
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
