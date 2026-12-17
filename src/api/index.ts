import { api } from './client';
import type {
  AuthResponse,
  CollectionGameEntry,
  CollectionView,
  FriendView,
  Game,
  GameRequest,
  GameStatus,
  LibraryEntry,
  MonthlyStats,
  Privacy,
  ProfileStats,
  PurchasePlatform,
  TopGameEntry,
  UserView,
} from '../types';

export const authApi = {
  register: (body: {
    login: string;
    username: string;
    email: string;
    password: string;
  }) =>
    api<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  login: (body: { login: string; password: string }) =>
    api<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  logout: () => api<void>('/api/auth/logout', { method: 'POST' }),
  me: () => api<UserView | null>('/api/auth/me'),
};

export const gamesApi = {
  search: (q?: string, limit = 50) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    params.set('limit', String(limit));
    return api<Game[]>(`/api/games?${params}`);
  },
  get: (id: number) => api<Game>(`/api/games/${id}`),
  stats: (id: number) =>
    api<{ additionsCount: number }>(`/api/games/${id}/stats`),
  create: (body: GameRequest) =>
    api<Game>('/api/games', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: number, body: GameRequest) =>
    api<Game>(`/api/games/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  remove: (id: number) =>
    api<void>(`/api/games/${id}`, { method: 'DELETE' }),
};

export const libraryApi = {
  list: () => api<LibraryEntry[]>('/api/library'),
  add: (gameId: number, status?: GameStatus) =>
    api<LibraryEntry>('/api/library', {
      method: 'POST',
      body: JSON.stringify({ gameId, status }),
    }),
  update: (
    id: number,
    body: {
      status?: GameStatus;
      personalRating?: number | null;
      hoursPlayed?: number | null;
      playCount?: number | null;
      achievementsCount?: number | null;
      purchased?: boolean | null;
      platforms?: PurchasePlatform[] | null;
      note?: string | null;
    },
  ) =>
    api<LibraryEntry>(`/api/library/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  remove: (id: number) =>
    api<void>(`/api/library/${id}`, { method: 'DELETE' }),
};

export const usersApi = {
  me: () => api<UserView>('/api/users/me'),
  get: (id: number) => api<UserView>(`/api/users/${id}`),
  updateMe: (body: {
    username?: string;
    avatarUrl?: string;
    status?: string;
    region?: string;
    timezone?: string;
    birthDate?: string;
    steam?: number | null;
    epic?: number | null;
  }) =>
    api<UserView>('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
};

export const statsApi = {
  me: () => api<ProfileStats>('/api/stats/me'),
  monthly: (months = 12) =>
    api<MonthlyStats>(`/api/stats/me/monthly?months=${months}`),
  top: (limit = 10) =>
    api<TopGameEntry[]>(`/api/stats/me/top?limit=${limit}`),
};

export const friendsApi = {
  list: () => api<FriendView[]>('/api/friends'),
  requests: () => api<FriendView[]>('/api/friends/requests'),
  add: (codeOrNick: string) =>
    api<FriendView>('/api/friends', {
      method: 'POST',
      body: JSON.stringify({ codeOrNick }),
    }),
  remove: (friendshipId: number) =>
    api<void>(`/api/friends/${friendshipId}`, { method: 'DELETE' }),
  search: (q: string) =>
    api<UserView[]>(`/api/friends/search?q=${encodeURIComponent(q)}`),
};

export const collectionsApi = {
  mine: () => api<CollectionView[]>('/api/collections/mine'),
  create: (body: { name: string; description?: string; privacy?: Privacy }) =>
    api<CollectionView>('/api/collections', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  get: (id: number) =>
    api<{ collection: CollectionView; games: CollectionGameEntry[] }>(
      `/api/collections/${id}`,
    ),
  update: (
    id: number,
    body: { name: string; description?: string; privacy?: Privacy },
  ) =>
    api<CollectionView>(`/api/collections/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  remove: (id: number) =>
    api<void>(`/api/collections/${id}`, { method: 'DELETE' }),
  addGame: (id: number, gameId: number, note?: string) =>
    api<CollectionGameEntry>(`/api/collections/${id}/games`, {
      method: 'POST',
      body: JSON.stringify({ gameId, note }),
    }),
  removeGame: (id: number, gameId: number) =>
    api<void>(`/api/collections/${id}/games/${gameId}`, { method: 'DELETE' }),
  rate: (id: number, score: number) =>
    api<{ avgRating: number; ratingCount: number }>(
      `/api/collections/${id}/rate`,
      { method: 'POST', body: JSON.stringify({ score }) },
    ),
  byUser: (userId: number) =>
    api<CollectionView[]>(`/api/collections/user/${userId}`),
};

export const systemCollectionsApi = {
  genres: () => api<string[]>('/api/system-collections/genres'),
  byGenre: (genre: string) =>
    api<Game[]>(`/api/system-collections/by-genre/${encodeURIComponent(genre)}`),
  years: () => api<number[]>('/api/system-collections/years'),
  byYear: (year: number) =>
    api<Game[]>(`/api/system-collections/by-year/${year}`),
};
