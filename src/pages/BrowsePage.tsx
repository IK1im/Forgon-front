import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { systemCollectionsApi } from '../api';
import { GameTile } from '../components/GameTile';
import type { Game } from '../types';

export function BrowseGenresPage() {
  const [genres, setGenres] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    systemCollectionsApi
      .genres()
      .then(setGenres)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div data-testid="browse-genres">
      <div className="section-head">
        <div>
          <h2>Подборки по жанрам</h2>
          <p style={{ margin: 0 }}>Системные подборки из каталога</p>
        </div>
        <Link to="/browse/years" className="btn btn-ghost">
          По годам
        </Link>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="chips">
        {genres.map((g) => (
          <Link key={g} to={`/browse/genres/${encodeURIComponent(g)}`} className="chip">
            {g}
          </Link>
        ))}
      </div>
      {genres.length === 0 && !error && (
        <div className="empty">Жанры пока не найдены</div>
      )}
    </div>
  );
}

export function BrowseGenreGamesPage() {
  const { genre = '' } = useParams();
  const [games, setGames] = useState<Game[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    systemCollectionsApi
      .byGenre(genre)
      .then(setGames)
      .catch((err: Error) => setError(err.message));
  }, [genre]);

  return (
    <div>
      <div className="section-head">
        <div>
          <h2>Жанр: {genre}</h2>
        </div>
        <Link to="/browse/genres" className="btn btn-ghost">
          Все жанры
        </Link>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="game-grid">
        {games.map((g) => (
          <GameTile key={g.id} game={g} />
        ))}
      </div>
    </div>
  );
}

export function BrowseYearsPage() {
  const [years, setYears] = useState<number[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    systemCollectionsApi
      .years()
      .then(setYears)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div data-testid="browse-years">
      <div className="section-head">
        <div>
          <h2>Подборки по годам</h2>
        </div>
        <Link to="/browse/genres" className="btn btn-ghost">
          По жанрам
        </Link>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="chips">
        {years.map((y) => (
          <Link key={y} to={`/browse/years/${y}`} className="chip">
            {y}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BrowseYearGamesPage() {
  const { year = '' } = useParams();
  const yearNum = Number(year);
  const [games, setGames] = useState<Game[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!Number.isFinite(yearNum)) return;
    systemCollectionsApi
      .byYear(yearNum)
      .then(setGames)
      .catch((err: Error) => setError(err.message));
  }, [yearNum]);

  return (
    <div>
      <div className="section-head">
        <div>
          <h2>Год: {year}</h2>
        </div>
        <Link to="/browse/years" className="btn btn-ghost">
          Все годы
        </Link>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <div className="game-grid">
        {games.map((g) => (
          <GameTile key={g.id} game={g} />
        ))}
      </div>
    </div>
  );
}
