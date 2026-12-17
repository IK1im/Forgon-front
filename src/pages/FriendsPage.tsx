import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { friendsApi } from '../api';
import { ApiError } from '../api/client';
import type { FriendView, UserView } from '../types';

export function FriendsPage() {
  const [friends, setFriends] = useState<FriendView[]>([]);
  const [requests, setRequests] = useState<FriendView[]>([]);
  const [results, setResults] = useState<UserView[]>([]);
  const [query, setQuery] = useState('');
  const [codeOrNick, setCodeOrNick] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function reload() {
    const [f, r] = await Promise.all([
      friendsApi.list(),
      friendsApi.requests(),
    ]);
    setFriends(f);
    setRequests(r);
  }

  useEffect(() => {
    reload().catch((err: Error) => setError(err.message));
  }, []);

  async function onSearch(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const data = await friendsApi.search(query.trim());
      setResults(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка поиска');
    }
  }

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await friendsApi.add(codeOrNick.trim());
      setMessage('Заявка отправлена');
      setCodeOrNick('');
      await reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось добавить');
    }
  }

  async function onRemove(id: number) {
    try {
      await friendsApi.remove(id);
      await reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Не удалось удалить');
    }
  }

  return (
    <div data-testid="friends-page">
      <div className="section-head">
        <div>
          <h2>Друзья</h2>
          <p style={{ margin: 0 }}>
            Поиск по нику или добавление по friend-коду
          </p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}

      <form className="panel" onSubmit={onAdd} style={{ marginBottom: '1rem' }}>
        <h3>Добавить друга</h3>
        <div className="field">
          <label>Код или ник</label>
          <input
            value={codeOrNick}
            onChange={(e) => setCodeOrNick(e.target.value)}
            data-testid="friend-add-input"
            required
          />
        </div>
        <button className="btn btn-primary" type="submit" data-testid="friend-add-submit">
          Отправить заявку
        </button>
      </form>

      <form className="panel" onSubmit={onSearch} style={{ marginBottom: '1rem' }}>
        <h3>Поиск</h3>
        <div className="field">
          <label>Ник</label>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            data-testid="friend-search-input"
          />
        </div>
        <button className="btn" type="submit" data-testid="friend-search-submit">
          Найти
        </button>
        {results.length > 0 && (
          <ul data-testid="friend-search-results">
            {results.map((u) => (
              <li key={u.id}>
                {u.username} (@{u.login}) · код {u.friendCode}
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ marginLeft: '0.5rem' }}
                  onClick={() => setCodeOrNick(u.friendCode)}
                >
                  Выбрать
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>

      <div className="panel" style={{ marginBottom: '1rem' }}>
        <h3>Заявки</h3>
        {requests.length === 0 && <p className="muted">Нет входящих заявок</p>}
        <ul data-testid="friend-requests">
          {requests.map((r) => (
            <li key={r.friendshipId}>
              {r.user.username} — {r.status}
              <button
                type="button"
                className="btn btn-danger"
                style={{ marginLeft: '0.5rem' }}
                onClick={() => void onRemove(r.friendshipId)}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="panel">
        <h3>Список друзей</h3>
        {friends.length === 0 && <p className="muted">Пока нет друзей</p>}
        <ul data-testid="friends-list">
          {friends.map((f) => (
            <li key={f.friendshipId}>
              <Link to={`/users/${f.user.id}`}>{f.user.username}</Link> —{' '}
              {f.status}
              <button
                type="button"
                className="btn btn-danger"
                style={{ marginLeft: '0.5rem' }}
                data-testid="friend-remove"
                onClick={() => void onRemove(f.friendshipId)}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
