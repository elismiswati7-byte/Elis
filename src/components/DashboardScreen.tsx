import React from 'react';
import { ArrowLeft, ChevronRight, HelpCircle } from 'lucide-react';
import { GameLevel } from '../types/game';
import { LEVEL_CONFIGS } from '../data/questions';
import { ShipBadgeIllustration } from './Illustrations';
import { soundEngine } from '../audio/soundEngine';

interface DashboardScreenProps {
  selectedLevel: GameLevel;
  onSelectLevel: (level: GameLevel) => void;
  onContinue: () => void;
  onBack: () => void;
}

const LEVELS: GameLevel[] = ['mudah', 'sedang', 'sulit'];

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  selectedLevel,
  onSelectLevel,
  onContinue,
  onBack,
}) => {
  return (
    <div className="relative z-10 w-full h-full flex items-center justify-center p-4 sm:p-6 bg-slate-950/65">
      <div className="w-full max-w-2xl bg-slate-900/95 border-2 border-slate-700 rounded-2xl p-5 sm:p-8 shadow-2xl flex flex-col items-center gap-6">
        {/* Top Row: Back & Header matching Storyboard Panel 2 */}
        <div className="w-full flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            className="cursor-pointer inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 hover:text-white px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 transition-colors min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <div className="bg-red-600 border-2 border-slate-950 rounded-xl px-6 py-2 shadow-[0_4px_0_#450a0a]">
            <h2 className="font-display font-bold text-lg sm:text-xl text-white tracking-wide">
              Pilih Level Permainan
            </h2>
          </div>

          <div className="w-20 hidden sm:block" aria-hidden="true" />
        </div>

        {/* 3 Level Cards with Nusantara Ship Illustrations */}
        <div className="w-full grid grid-cols-3 gap-3 sm:gap-5">
          {LEVELS.map((lvl) => {
            const cfg = LEVEL_CONFIGS[lvl];
            const isSelected = selectedLevel === lvl;

            const cardTheme =
              lvl === 'mudah'
                ? isSelected
                  ? 'bg-emerald-500 border-amber-300 text-slate-950 ring-4 ring-emerald-400/50'
                  : 'bg-emerald-600/85 border-emerald-400/50 text-white hover:bg-emerald-500'
                : lvl === 'sedang'
                ? isSelected
                  ? 'bg-amber-400 border-white text-slate-950 ring-4 ring-amber-300/60'
                  : 'bg-amber-500/85 border-amber-300/50 text-slate-950 hover:bg-amber-400'
                : isSelected
                ? 'bg-slate-200 border-red-400 text-slate-950 ring-4 ring-red-400/50'
                : 'bg-slate-300/90 border-slate-400 text-slate-950 hover:bg-slate-200';

            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectLevel(lvl);
                }}
                className={`cursor-pointer rounded-xl border-2 p-2.5 sm:p-3.5 flex flex-col items-center gap-2.5 transition-all duration-150 shadow-[0_4px_0_rgba(15,23,42,0.85)] ${cardTheme} ${
                  isSelected ? '-translate-y-1' : ''
                }`}
              >
                <ShipBadgeIllustration level={lvl} />
                <div className="text-center">
                  <div className="font-display font-bold text-base sm:text-xl">
                    {cfg.label}
                  </div>
                  <div
                    className={`text-[11px] sm:text-xs font-medium mt-0.5 ${
                      isSelected || lvl !== 'mudah'
                        ? 'text-slate-900/85'
                        : 'text-emerald-50'
                    }`}
                  >
                    {cfg.totalQuestions} Soal · {cfg.baseSpeedKmh} km/j
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Cara Bermain Box matching Storyboard Panel 2 */}
        <div className="w-full bg-slate-800/95 border border-slate-700 rounded-xl p-4 sm:p-5 text-center space-y-2">
          <div className="inline-flex items-center gap-2 font-display font-bold text-amber-300 text-base sm:text-lg">
            <HelpCircle className="w-5 h-5" />
            <span>Cara Bermain :</span>
          </div>
          <p className="text-slate-100 text-sm sm:text-base font-medium leading-relaxed max-w-lg mx-auto">
            Pilih kotak tanda tanya di jalan untuk menjawab pertanyaan tentang
            Asal Usul Nenek Moyang.
          </p>
          <p className="text-slate-400 text-xs sm:text-sm">
            Kendalikan mobil dengan tombol panah <span className="text-slate-200 font-semibold">← / →</span>, tombol{' '}
            <span className="text-slate-200 font-semibold">A / D</span>, atau klik langsung kotak <span className="text-amber-300 font-bold">?</span> di jalan.
          </p>
        </div>

        {/* LANJUT Button matching Storyboard Panel 2 */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onContinue();
          }}
          className="arcade-btn-3d cursor-pointer inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xl sm:text-2xl tracking-wider px-12 py-3.5 rounded-2xl border-2 border-slate-950 shadow-[0_6px_0_#92400e] min-h-[48px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200"
        >
          <span>LANJUT</span>
          <ChevronRight className="w-6 h-6 stroke-[3]" />
        </button>
      </div>
    </div>
  );
};
