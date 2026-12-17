import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { statsApi, usersApi } from '../api';
import { ApiError } from '../api/client';
import { useAuthStore } from '../auth/store';
import type { MonthlyStats, ProfileStats, TopGameEntry } from '../types';
import { GAME_STATUS_LABELS } from '../types';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [monthly, setMonthly] = useState<MonthlyStats | null>(null);
  const [top, setTop] = useState<TopGameEntry[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [username, setUsername] = useState(user?.username ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [status, setStatus] = useState(user?.status ?? '');
  const [region, setRegion] = useState(user?.region ?? '');
  const [steam, setSteam] = useState(user?.steamId?.toString() ?? '');
  const [epic, setEpic] = useState(user?.egsId?.toString() ?? '');

  useEffect(() => {
    if (user) {
      setUsername(user.username);
      setAvatarUrl(user.avatarUrl ?? '');
      setStatus(user.status ?? '');
      setRegion(user.region ?? '');
      setSteam(user.steamId?.toString() ?? '');
      setEpic(user.egsId?.toString() ?? '');
    }
  }, [user]);

  useEffect(() => {
    Promise.all([statsApi.me(), statsApi.monthly(6), statsApi.top(5)])
      .then(([s, m, t]) => {
        setStats(s);
        setMonthly(m);
        setTop(t);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const updated = await usersApi.updateMe({
        username: username.trim(),
        avatarUrl: avatarUrl.trim() || undefined,
        status: status.trim() || undefined,
        region: region.trim() || undefined,
        steam: steam ? Number(steam) : null,
        epic: epic ? Number(epic) : null,
      });
      setUser(updated);
      setMessage('Профиль сохранён');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Ошибка сохранения');
    }
  }

  if (!user) {
    return (
      <div data-testid="profile-page" className="muted">
        Загрузка профиля…
      </div>
    );
  }

  const inviteLink = `forgon://add?code=${user.friendCode}`;

  return (
    <div data-testid="profile-page">
      <div className="section-head">
        <div>
          <h2>Профиль</h2>
          <p style={{ margin: 0 }}>
            {user.username} · код друга{' '}
            <code data-testid="friend-code">{user.friendCode}</code>
          </p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}

      <div className="stats-row" data-testid="profile-stats">
        <div className="stat-box">
          <div className="value" data-testid="stat-total-games">
            {stats?.totalGames ?? '—'}
          </div>
          <div className="label">Игр в библиотеке</div>
        </div>
        <div className="stat-box">
          <div className="value" data-testid="stat-played">
            {stats?.playedGames ?? '—'}
          </div>
          <div className="label">Пройдено</div>
        </div>
        <div className="stat-box">
          <div className="value" data-testid="stat-hours">
            {stats?.totalHours ?? '—'}
          </div>
          <div className="label">Часов сыграно</div>
        </div>
        <div className="stat-box">
          <div className="value">{stats?.totalAchievements ?? '—'}</div>
          <div className="label">Ачивок</div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '1.25rem' }}>
        <h3>Ссылка для добавления в друзья</h3>
        <p data-testid="friend-invite">{inviteLink}</p>
      </div>

      <form className="panel" onSubmit={onSave} data-testid="profile-form">
        <h3>Редактирование</h3>
        <div className="form-grid">
          <div className="field">
            <label>Отображаемое имя</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              data-testid="profile-username"
              required
            />
          </div>
          <div className="field">
            <label>Статус</label>
            <input
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Аватар URL</label>
            <input
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Регион</label>
            <input
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Steam ID</label>
            <input
              value={steam}
              onChange={(e) => setSteam(e.target.value)}
              data-testid="profile-steam"
            />
          </div>
          <div className="field">
            <label>Epic / EGS ID</label>
            <input
              value={epic}
              onChange={(e) => setEpic(e.target.value)}
              data-testid="profile-epic"
            />
          </div>
        </div>
        <button className="btn btn-primary" type="submit" data-testid="profile-save">
          Сохранить
        </button>
      </form>

      <div className="panel" style={{ marginTop: '1.25rem' }}>
        <h3>Топ по часам</h3>
        {top.length === 0 && <p className="muted">Пока нет данных</p>}
        <ul>
          {top.map((item) => (
            <li key={item.game.id}>
              <Link to={`/games/${item.game.id}`}>{item.game.title}</Link>
              {' — '}
              {item.hoursPlayed ?? 0} ч · {GAME_STATUS_LABELS[item.status]}
            </li>
          ))}
        </ul>
      </div>

      {monthly && (
        <div className="panel" style={{ marginTop: '1.25rem' }}>
          <h3>Активность по месяцам</h3>
          <ul>
            {monthly.series.map((point) => (
              <li key={point.month}>
                {point.month}: +{point.gamesAdded} игр, {point.sessions} запусков
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
