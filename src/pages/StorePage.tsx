import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { gamesApi } from '../api';
import { GameTile, coverFallback } from '../components/GameTile';
import { StateBlock } from '../components/StateBlock';
import type { Game } from '../types';

export function StorePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const q = params.get('q') || '';
  const [draft, setDraft] = useState(q);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(q);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    gamesApi
      .search(q || undefined, 100)
      .then((data) => {
        if (!cancelled) setGames(data);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message || 'Не удалось загрузить каталог');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q]);

  const featured = useMemo(() => games[0], [games]);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const query = draft.trim();
    navigate(query ? `/?q=${encodeURIComponent(query)}` : '/');
  }

  return (
    <div data-testid="store-page">
      <form className="catalog-search" onSubmit={onSearch}>
        <input
          className="search-input"
          placeholder="Найти игру по названию…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          data-testid="search-input"
          aria-label="Поиск игр"
        />
        <button type="submit" className="btn btn-primary">
          Найти
        </button>
      </form>

      {featured && !q && !loading && !error && (
        <section className="hero" data-testid="store-hero">
          <img
            className="hero-media"
            src={featured.coverUrl || coverFallback(featured.title)}
            alt=""
            onError={(e) => {
              e.currentTarget.src = coverFallback(featured.title);
            }}
          />
          <div className="hero-body">
            <span className="hero-eyebrow">Forgon Store</span>
            <h1>{featured.title}</h1>
            <p>
              {featured.description?.slice(0, 180) ||
                'Откройте каталог, добавьте игру в библиотеку и отметьте прогресс.'}
              {featured.description && featured.description.length > 180
                ? '…'
                : ''}
            </p>
            <Link
              to={`/games/${featured.id}`}
              className="btn btn-primary"
              data-testid="hero-cta"
            >
              Подробнее
            </Link>
          </div>
        </section>
      )}

      <div className="section-head">
        <div>
          <h2>{q ? `Поиск: «${q}»` : 'Каталог игр'}</h2>
          <p style={{ margin: 0 }}>
            {loading ? ' ' : `${games.length} игр в каталоге`}
          </p>
        </div>
      </div>

      <StateBlock
        loading={loading}
        error={error}
        empty={!loading && !error && games.length === 0}
        emptyTitle="Игры не найдены"
        emptyHint="Попробуйте изменить поисковый запрос"
        emptyTestId="store-empty"
      >
        <div className="game-grid" data-testid="game-grid">
          {games.map((game) => (
            <GameTile key={game.id} game={game} />
          ))}
        </div>
      </StateBlock>
    </div>
  );
}
