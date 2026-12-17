import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collectionsApi, usersApi } from '../api';
import type { CollectionView, UserView } from '../types';
import { PRIVACY_LABELS } from '../types';

export function UserPage() {
  const { id } = useParams();
  const userId = Number(id);
  const [user, setUser] = useState<UserView | null>(null);
  const [collections, setCollections] = useState<CollectionView[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!Number.isFinite(userId)) return;
    Promise.all([usersApi.get(userId), collectionsApi.byUser(userId)])
      .then(([u, c]) => {
        setUser(u);
        setCollections(c);
      })
      .catch((err: Error) => setError(err.message));
  }, [userId]);

  if (error) return <div className="error-banner">{error}</div>;
  if (!user) return <div className="muted">Загрузка…</div>;

  return (
    <div data-testid="user-page">
      <div className="section-head">
        <div>
          <h2>{user.username}</h2>
          <p style={{ margin: 0 }}>@{user.login}</p>
        </div>
      </div>
      <div className="panel">
        <h3>Доступные подборки</h3>
        {collections.length === 0 && (
          <p className="muted">Нет видимых подборок</p>
        )}
        <ul>
          {collections.map((c) => (
            <li key={c.id}>
              <Link to={`/collections/${c.id}`}>{c.name}</Link> —{' '}
              {PRIVACY_LABELS[c.privacy]} · {c.gameCount} игр
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
