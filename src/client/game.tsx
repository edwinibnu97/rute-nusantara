import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo, showToast } from '@devvit/web/client';
import { useGame } from './hooks/useGame';
import type { InitResponse } from '../shared/api';

type City = InitResponse['cities'][number];

/** Gumpalan pulau bergaya (bukan peta akurat) — latar peta. */
const ISLAND_BLOBS = [
  'M60,120 Q110,60 170,110 Q200,150 150,180 Q90,190 60,120Z', // Sumatra
  'M240,370 Q300,350 360,380 Q380,410 320,425 Q250,420 240,370Z', // Jawa
  'M380,400 Q420,390 440,415 Q420,440 385,430Z', // Bali
  'M540,420 Q580,410 600,435 Q570,460 540,420Z', // NTT
  'M270,230 Q320,200 350,240 Q330,290 280,280 Q260,250 270,230Z', // Kalimantan
  'M470,220 Q520,200 540,260 Q520,330 480,320 Q460,260 470,220Z', // Sulawesi
  'M640,280 Q680,270 700,300 Q680,330 645,315Z', // Maluku
  'M710,230 Q800,210 880,260 Q900,300 820,310 Q720,300 710,230Z', // Papua
];

const MapView = ({
  cities,
  order,
  onTap,
  interactive,
}: {
  cities: City[];
  order: string[];
  onTap: (id: string) => void;
  interactive: boolean;
}) => {
  const byId = new Map(cities.map((c) => [c.id, c]));
  const points = order.map((id) => byId.get(id)).filter((c): c is City => !!c);
  // Penempatan label: coba di bawah kota (y+44), lalu lebih bawah (y+70),
  // lalu di atas (y-38), lalu jauh di atas (y-64) — ambil posisi pertama
  // yang tidak menabrak label kota lain. Klaster Jawa (Jakarta/Yogyakarta/
  // Surabaya) butuh ini karena kotanya berdekatan di peta.
  const labelYs = (() => {
    const placed: { x: number; y: number; w: number }[] = [];
    const width = (name: string) => name.length * 9.5;
    return cities.map((city) => {
      const w = width(city.name);
      const candidates = [44, 70, -38, -64].map((dy) => ({ x: city.x, y: city.y + dy, w }));
      const pos =
        candidates.find(
          (p) =>
            !placed.some(
              (q) => Math.abs(p.x - q.x) < (p.w + q.w) / 2 && Math.abs(p.y - q.y) < 20
            )
        ) ?? candidates[0]!;
      placed.push(pos);
      return pos.y;
    });
  })();
  return (
    <svg viewBox="0 0 1000 600" className="w-full rounded-xl bg-sky-100 dark:bg-sky-950">
      {ISLAND_BLOBS.map((d, i) => (
        <path key={i} d={d} fill="#86c98a" opacity="0.55" />
      ))}
      {points.length > 1 && (
        <polyline
          points={points.map((c) => `${c.x},${c.y}`).join(' ')}
          fill="none"
          stroke="#d93900"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {cities.map((city, ci) => {
        const idx = order.indexOf(city.id);
        const picked = idx >= 0;
        return (
          <g
            key={city.id}
            onClick={() => interactive && onTap(city.id)}
            className={interactive ? 'cursor-pointer' : ''}
          >
            <circle
              cx={city.x}
              cy={city.y}
              r={picked ? 24 : 20}
              fill={picked ? '#d93900' : '#ffffff'}
              stroke="#1a1a1a"
              strokeWidth="2"
            />
            <text
              x={city.x}
              y={city.y + 6}
              textAnchor="middle"
              fontSize="19"
              fontWeight="bold"
              fill={picked ? '#ffffff' : '#1a1a1a'}
            >
              {picked ? idx + 1 : '•'}
            </text>
            <text
              x={city.x}
              y={labelYs[ci] ?? city.y + 44}
              textAnchor="middle"
              fontSize="17"
              fontWeight="600"
              fill="#1a1a1a"
              className="dark:fill-white"
            >
              {city.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const App = () => {
  const { init, phase, order, result, error, tapCity, undo, reset, submit, liveKm } =
    useGame();

  if (phase === 'loading' && !init) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-300">Memuat peta hari ini… 🗺️</p>
      </div>
    );
  }

  if (phase === 'error' || !init) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white dark:bg-gray-900">
        <p className="text-gray-800 dark:text-gray-100">{error ?? 'Terjadi kesalahan.'}</p>
        <button
          className="rounded-full bg-[#d93900] px-4 py-2 text-white"
          onClick={() => window.location.reload()}
        >
          Coba lagi
        </button>
      </div>
    );
  }

  const done = phase === 'done' && result;
  const complete = order.length === init.cities.length;

  const copyShare = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.shareText);
      showToast('Hasil disalin — tempel di komentar! 🎉');
    } catch {
      showToast(result.shareText);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center gap-3 bg-white px-3 py-4 dark:bg-gray-900">
      <header className="w-full max-w-xl text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">🗺️ Rute Nusantara</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          {init.date} · Ketuk 6 kota berurutan — rute terpendek menang!
          {init.streak > 0 && ` · 🔥 Streak ${init.streak} hari`}
        </p>
      </header>

      <div className="w-full max-w-xl">
        <MapView cities={init.cities} order={order} onTap={tapCity} interactive={!done} />
      </div>

      {!done && (
        <>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {order.length === 0
              ? 'Ketuk kota pertama…'
              : order.length < init.cities.length
                ? `Jarak sementara: ${liveKm(init.cities)} km · ${order.length}/${init.cities.length} kota`
                : `Rute lengkap: ${liveKm(init.cities)} km — siap dikirim?`}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              className="rounded-full bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-800 disabled:opacity-40 dark:bg-gray-700 dark:text-gray-100"
              onClick={undo}
              disabled={order.length === 0}
            >
              ↩ Urungkan
            </button>
            <button
              className="rounded-full bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-800 disabled:opacity-40 dark:bg-gray-700 dark:text-gray-100"
              onClick={reset}
              disabled={order.length === 0}
            >
              🔄 Ulangi
            </button>
            <button
              className="rounded-full bg-[#d93900] px-5 py-2 text-sm font-bold text-white disabled:opacity-40"
              onClick={submit}
              disabled={!complete}
            >
              ✅ Kirim rute
            </button>
          </div>
          {init.community.playsToday > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Hari ini sudah {init.community.playsToday} pemain main di post ini
              {init.community.bestScore !== null &&
                ` · skor terbaik ${init.community.bestScore}/100 oleh u/${init.community.bestPlayer}`}
            </p>
          )}
          {init.alreadyPlayed && init.bestScoreToday !== null && (
            <p className="text-sm text-amber-600 dark:text-amber-400">
              Kamu sudah main hari ini — skor terbaikmu {init.bestScoreToday}/100. Besok ada peta baru!
            </p>
          )}
        </>
      )}

      {done && (
        <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-amber-50 p-4 text-center dark:border-gray-700 dark:bg-gray-800">
          <p className="text-3xl">{'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)}</p>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {result.title} — {result.score}/100
          </h2>
          <p className="mt-1 text-gray-700 dark:text-gray-300">
            Rutemu {result.playerKm} km · rute optimal {result.optimalKm} km
          </p>
          <p className="text-gray-700 dark:text-gray-300">
            🔥 Streak: {result.streak} hari
            {result.isNewBest ? ' · 🎉 Skor terbaikmu hari ini!' : ''}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button
              className="rounded-full bg-[#d93900] px-5 py-2 text-sm font-bold text-white"
              onClick={copyShare}
            >
              📋 Salin hasil ke komentar
            </button>
            <button
              className="rounded-full bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-800 dark:bg-gray-700 dark:text-gray-100"
              onClick={() => navigateTo('https://www.reddit.com/r/rute_nusantara_dev/')}
            >
              💬 Diskusi di r/rute_nusantara_dev
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Peta baru besok — kembali lagi untuk menjaga streak!
          </p>
        </div>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
