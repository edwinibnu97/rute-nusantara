import type { City } from './puzzle';

export type InitResponse = {
  type: 'init';
  postId: string;
  username: string;
  date: string;
  cities: City[];
  /** Streak pemain sebelum main hari ini. */
  streak: number;
  /** Apakah pemain sudah menyelesaikan puzzle hari ini. */
  alreadyPlayed: boolean;
  /** Skor terbaik pemain hari ini (kalau sudah main). */
  bestScoreToday: number | null;
  /** Statistik komunitas di post ini. */
  community: {
    playsToday: number;
    bestScore: number | null;
    bestPlayer: string | null;
  };
};

export type SubmitRequest = {
  order: string[];
};

export type SubmitResponse = {
  type: 'submit';
  score: number;
  stars: 1 | 2 | 3;
  title: string;
  playerKm: number;
  optimalKm: number;
  streak: number;
  isNewBest: boolean;
  shareText: string;
};
