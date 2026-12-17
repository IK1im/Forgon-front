export type GameStatus = 'WISHLIST' | 'BACKLOG' | 'PLAYING' | 'PLAYED' | 'DROPPED';
export type Privacy = 'PUBLIC' | 'FRIENDS' | 'PRIVATE';
export type PurchasePlatform =
  | 'STEAM'
  | 'EPIC'
  | 'GOG'
  | 'XBOX'
  | 'PLAYSTATION'
  | 'NINTENDO'
  | 'OTHER';

export interface Game {
  id: number;
  title: string;
  slug?: string | null;
  description?: string | null;
  genre?: string | null;
  publisher?: string | null;
  developer?: string | null;
  releaseDate?: string | null;
  coverUrl?: string | null;
  screenshotUrls?: string[];
  websiteUrl?: string | null;
  minPcRequirements?: string | null;
  recommendedPcRequirements?: string | null;
  localizationInfo?: string | null;
  metacriticScore?: number | null;
  steamAppId?: number | null;
  egsId?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserView {
  id: number;
  login: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
  status?: string | null;
  friendCode: string;
  steamId?: number | null;
  egsId?: number | null;
  roles: string[];
  birthDate?: string | null;
  region?: string | null;
  timezone?: string | null;
  createdAt?: string;
  lastLoginAt?: string | null;
}

export interface AuthResponse {
  token: string;
  user: UserView;
}

export interface LibraryEntry {
  id: number;
  game: Game;
  status: GameStatus;
  personalRating?: number | null;
  hoursPlayed?: number | null;
  playCount?: number | null;
  achievementsCount?: number | null;
  purchased?: boolean | null;
  platforms?: PurchasePlatform[] | null;
  note?: string | null;
  addedAt?: string;
  completedAt?: string | null;
  lastPlayedAt?: string | null;
}

export interface CollectionView {
  id: number;
  name: string;
  description?: string | null;
  coverUrl?: string | null;
  privacy: Privacy;
  system: boolean;
  owner: UserView;
  gameCount: number;
  avgRating: number;
  ratingCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CollectionGameEntry {
  id: number;
  game: Game;
  note?: string | null;
  addedAt?: string;
}

export interface FriendView {
  friendshipId: number;
  status: string;
  user: UserView;
}

export interface ProfileStats {
  totalGames: number;
  playedGames: number;
  playingGames: number;
  wishlistGames: number;
  backlogGames: number;
  purchasedGames: number;
  totalHours: number;
  totalPlayCount: number;
  totalAchievements: number;
  averageRating: number;
}

export interface MonthlyStats {
  series: Array<{ month: string; gamesAdded: number; sessions: number }>;
  totalHours: number;
  totalAchievements: number;
}

export interface TopGameEntry {
  game: Game;
  hoursPlayed?: number | null;
  playCount?: number | null;
  status: GameStatus;
  personalRating?: number | null;
}

export interface GameRequest {
  title: string;
  slug?: string;
  description?: string;
  genre?: string;
  publisher?: string;
  developer?: string;
  releaseDate?: string;
  coverUrl?: string;
  screenshotUrls?: string[];
  websiteUrl?: string;
  minPcRequirements?: string;
  recommendedPcRequirements?: string;
  localizationInfo?: string;
  metacriticScore?: number;
  steamAppId?: number;
  egsId?: number;
}

export const GAME_STATUS_LABELS: Record<GameStatus, string> = {
  WISHLIST: 'Желаемое',
  BACKLOG: 'Хочу пройти',
  PLAYING: 'Играю',
  PLAYED: 'Пройдено',
  DROPPED: 'Заброшено',
};

export const PRIVACY_LABELS: Record<Privacy, string> = {
  PUBLIC: 'Всем',
  FRIENDS: 'Только друзьям',
  PRIVATE: 'Приватно',
};

export const PLATFORM_LABELS: Record<PurchasePlatform, string> = {
  STEAM: 'Steam',
  EPIC: 'Epic Games',
  GOG: 'GOG',
  XBOX: 'Xbox',
  PLAYSTATION: 'PlayStation',
  NINTENDO: 'Nintendo',
  OTHER: 'Другое',
};
