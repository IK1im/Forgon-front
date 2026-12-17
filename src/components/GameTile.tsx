import { Link } from 'react-router-dom';
import type { Game } from '../types';

function coverFallback(title: string) {
  const initials = title.slice(0, 2).toUpperCase();
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#1a2636"/><stop offset="1" stop-color="#0f1620"/>
      </linearGradient></defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <text x="50%" y="50%" fill="#7eb6d9" font-size="64" font-family="sans-serif"
        text-anchor="middle" dominant-baseline="middle">${initials}</text>
    </svg>`,
  )}`;
}

export function GameTile({ game }: { game: Game }) {
  return (
    <Link to={`/games/${game.id}`} className="game-tile" data-testid="game-tile">
      <div className="game-cover">
        <img
          src={game.coverUrl || coverFallback(game.title)}
          alt={game.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = coverFallback(game.title);
          }}
        />
      </div>
      <div className="game-tile-title">{game.title}</div>
      {game.genre && <div className="game-tile-meta">{game.genre}</div>}
    </Link>
  );
}

export { coverFallback };
