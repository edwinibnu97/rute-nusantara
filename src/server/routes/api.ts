import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import {
  KM_PER_UNIT,
  dailyCities,
  isValidOrder,
  optimalRoute,
  routeDistance,
  scoreRoute,
  shareText,
  starsForScore,
  titleForStars,
  todayDateString,
  yesterdayDateString,
} from '../../shared/puzzle';
import type { InitResponse, SubmitRequest, SubmitResponse } from '../../shared/api';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

const streakKey = (username: string) => `rute:streak:${username}`;
const lastPlayedKey = (username: string) => `rute:last:${username}`;
const bestTodayKey = (username: string, date: string) => `rute:best:${username}:${date}`;

api.get('/init', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }
  const date = todayDateString();
  try {
    const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
    const [streakRaw, lastRaw, bestRaw, playsRaw, bestScoreRaw, bestPlayerRaw] =
      await Promise.all([
        redis.get(streakKey(username)),
        redis.get(lastPlayedKey(username)),
        redis.get(bestTodayKey(username, date)),
        redis.get(`rute:plays:${postId}:${date}`),
        redis.get(`rute:postbest:${postId}:${date}`),
        redis.get(`rute:postbestuser:${postId}:${date}`),
      ]);

    return c.json<InitResponse>({
      type: 'init',
      postId,
      username,
      date,
      cities: dailyCities(date),
      streak: streakRaw ? parseInt(streakRaw) : 0,
      alreadyPlayed: lastRaw === date,
      bestScoreToday: bestRaw ? parseInt(bestRaw) : null,
      community: {
        playsToday: playsRaw ? parseInt(playsRaw) : 0,
        bestScore: bestScoreRaw ? parseInt(bestScoreRaw) : null,
        bestPlayer: bestPlayerRaw ?? null,
      },
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Init failed' }, 500);
  }
});

api.post('/submit', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }
  const body = (await c.req.json().catch(() => null)) as SubmitRequest | null;
  const date = todayDateString();
  const cities = dailyCities(date);

  if (!body || !isValidOrder(cities, body.order)) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Urutan rute tidak valid — harus 6 kota hari ini, masing-masing sekali.' },
      400
    );
  }

  try {
    const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
    const playerDist = routeDistance(cities, body.order);
    const optimal = optimalRoute(cities);
    const score = scoreRoute(playerDist, optimal.distance);
    const stars = starsForScore(score);

    // Streak: +1 kalau terakhir main kemarin; 1 kalau putus; tetap kalau sudah main hari ini.
    const [lastRaw, streakRaw, prevBestRaw, postBestRaw] = await Promise.all([
      redis.get(lastPlayedKey(username)),
      redis.get(streakKey(username)),
      redis.get(bestTodayKey(username, date)),
      redis.get(`rute:postbest:${postId}:${date}`),
    ]);
    const prevStreak = streakRaw ? parseInt(streakRaw) : 0;
    let streak = prevStreak;
    if (lastRaw === date) {
      streak = prevStreak; // sudah main hari ini — streak tidak berubah
    } else if (lastRaw === yesterdayDateString()) {
      streak = prevStreak + 1;
    } else {
      streak = 1;
    }

    const prevBest = prevBestRaw ? parseInt(prevBestRaw) : 0;
    const isNewBest = score > prevBest;
    const postBest = postBestRaw ? parseInt(postBestRaw) : 0;
    // Hitung "pemain hari ini" hanya dari permainan pertama tiap user
    // per hari — submit ulang (perbaiki skor) tidak menambah hitungan.
    const firstPlayToday = lastRaw !== date;

    await Promise.all([
      redis.set(lastPlayedKey(username), date),
      redis.set(streakKey(username), String(streak)),
      redis.set(bestTodayKey(username, date), String(Math.max(score, prevBest))),
      ...(firstPlayToday ? [redis.incrBy(`rute:plays:${postId}:${date}`, 1)] : []),
      ...(score > postBest
        ? [
            redis.set(`rute:postbest:${postId}:${date}`, String(score)),
            redis.set(`rute:postbestuser:${postId}:${date}`, username),
          ]
        : []),
    ]);

    return c.json<SubmitResponse>({
      type: 'submit',
      score,
      stars,
      title: titleForStars(stars),
      playerKm: Math.round(playerDist * KM_PER_UNIT),
      optimalKm: Math.round(optimal.distance * KM_PER_UNIT),
      streak,
      isNewBest,
      shareText: shareText(date, score, stars, streak),
    });
  } catch (error) {
    console.error(`API Submit Error for post ${postId}:`, error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Submit failed' }, 500);
  }
});
