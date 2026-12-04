import { useCallback, useEffect, useState } from 'react';
import type { City } from '../../shared/puzzle';
import type { InitResponse, SubmitResponse } from '../../shared/api';

// Jarak live HANYA untuk tampilan. Skor resmi dihitung server
// (src/shared/puzzle.ts) dan rute pemain divalidasi ulang di sana.
const KM_PER_UNIT = 4;
const liveDistanceKm = (cities: City[], order: string[]): number => {
  const byId = new Map(cities.map((c) => [c.id, c]));
  let total = 0;
  for (let i = 1; i < order.length; i++) {
    const a = byId.get(order[i - 1] ?? '');
    const b = byId.get(order[i] ?? '');
    if (!a || !b) return 0;
    total += Math.hypot(a.x - b.x, a.y - b.y);
  }
  return Math.round(total * KM_PER_UNIT);
};

export type GamePhase = 'loading' | 'playing' | 'done' | 'error';

export const useGame = () => {
  const [init, setInit] = useState<InitResponse | null>(null);
  const [phase, setPhase] = useState<GamePhase>('loading');
  const [order, setOrder] = useState<string[]>([]);
  const [result, setResult] = useState<SubmitResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/init');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: InitResponse = await res.json();
        if (data.type !== 'init') throw new Error('Unexpected response');
        setInit(data);
        setPhase('playing');
      } catch (err) {
        console.error('Failed to init game', err);
        setError('Gagal memuat puzzle hari ini. Coba lagi.');
        setPhase('error');
      }
    };
    void load();
  }, []);

  const tapCity = useCallback(
    (id: string) => {
      if (phase !== 'playing') return;
      setOrder((prev) => {
        if (prev.includes(id)) return prev; // tiap kota sekali saja
        if (prev.length >= (init?.cities.length ?? 6)) return prev;
        return [...prev, id];
      });
    },
    [phase, init]
  );

  const undo = useCallback(() => {
    if (phase !== 'playing') return;
    setOrder((prev) => prev.slice(0, -1));
  }, [phase]);

  const reset = useCallback(() => {
    if (phase !== 'playing') return;
    setOrder([]);
  }, [phase]);

  const submit = useCallback(async () => {
    if (!init || order.length !== init.cities.length) return;
    setPhase('loading');
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SubmitResponse = await res.json();
      setResult(data);
      setPhase('done');
    } catch (err) {
      console.error('Failed to submit', err);
      setError('Gagal mengirim rute. Coba lagi.');
      setPhase('playing');
    }
  }, [init, order]);

  const liveKm = (cities: City[]): number => liveDistanceKm(cities, order);

  return { init, phase, order, result, error, tapCity, undo, reset, submit, liveKm } as const;
};
