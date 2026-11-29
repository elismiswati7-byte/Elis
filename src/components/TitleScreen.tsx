import React from 'react';
import { Play } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface TitleScreenProps {
  onStart: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  return (
    <div className="relative z-10 w-full h-full flex flex-col items-center justify-between py-8 sm:py-12 px-4 pointer-events-none">
      {/* Top Title Header matching Storyboard Panel 1 */}
      <div className="flex flex-col items-center text-center max-w-2xl mt-2 sm:mt-4">
        <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl tracking-wide uppercase leading-none text-red-500 arcade-title-stroke">
          MOBIL SPORT
          <span className="block text-amber-300 mt-1">DI KEJAR POLISI</span>
        </h1>

        <div className="mt-4 bg-amber-400 border-2 border-slate-900 rounded-xl px-5 py-2.5 shadow-[0_5px_0_#0f172a]">
          <p className="font-bold text-slate-950 text-sm sm:text-base md:text-lg leading-snug">
            Asal Usul Kedatangan Nenek Moyang Bangsa Indonesia
          </p>
        </div>
      </div>

      {/* Center remains 100% open to showcase the 3D Sport Car & Police Car Chase! */}
      <div className="flex-1" />

      {/* Bottom Primary CTA matching Storyboard Panel 1 */}
      <div className="pointer-events-auto mb-4 sm:mb-8 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onStart();
          }}
          className="arcade-btn-3d cursor-pointer flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-2xl sm:text-3xl tracking-wider px-12 py-4 rounded-2xl border-2 border-slate-950 shadow-[0_6px_0_#064e3b] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
        >
          <Play className="w-7 h-7 fill-slate-950" />
          <span>MULAI</span>
        </button>
      </div>
    </div>
  );
};
