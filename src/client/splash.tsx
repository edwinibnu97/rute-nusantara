import './index.css';

import { requestExpandedMode, context } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Tanggal UTC (tampilan saja). Server memakai tanggal UTC sebagai seed
// puzzle dan sumber kebenaran — lihat src/shared/puzzle.ts.
const todayDateString = (): string => new Date().toISOString().slice(0, 10);

export const Splash = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white px-4 dark:bg-gray-900">
      <p className="text-5xl">🗺️</p>
      <h1 className="text-center text-2xl font-bold text-gray-900 dark:text-white">
        Rute Nusantara
      </h1>
      <p className="max-w-sm text-center text-base text-gray-600 dark:text-gray-300">
        {todayDateString()} — 6 kota, 1 peta. Susun rute terpendek keliling
        Indonesia dan kalahkan rute optimalnya!
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Hai {context.username ?? 'penjelajah'} 👋 · Main 2 menit · Streak harian 🔥
      </p>
      <button
        className="mt-2 rounded-full bg-[#d93900] px-6 py-2.5 font-bold text-white hover:bg-[#c23300]"
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        ▶ Main sekarang
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
