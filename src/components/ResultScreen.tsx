import React, { useState } from 'react';
import { Home, RotateCcw, BookOpen, CheckCircle2, XCircle } from 'lucide-react';
import { AnswerRecord } from '../types/game';
import { PoliceOfficerIllustration } from './Illustrations';
import { soundEngine } from '../audio/soundEngine';

interface ResultScreenProps {
  finalScore: number;
  levelLabel: string;
  isVictory: boolean;
  history: AnswerRecord[];
  onMainMenu: () => void;
  onPlayAgain: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  finalScore,
  levelLabel,
  isVictory,
  history,
  onMainMenu,
  onPlayAgain,
}) => {
  const [showReview, setShowReview] = useState(false);
  const correctCount = history.filter((h) => h.isCorrect).length;

  return (
    <div className="relative z-10 w-full h-full flex flex-col items-center justify-between p-4 sm:p-6 pointer-events-none">
      {/* Top Scoreboard Section matching Storyboard Panel 4 */}
      <div className="pointer-events-auto flex flex-col items-center gap-3 mt-1 sm:mt-3 w-full max-w-md">
        {/* GAME SELESAI Banner */}
        <div
          className={`px-8 py-2.5 rounded-2xl border-2 border-slate-950 shadow-[0_5px_0_#0f172a] ${
            isVictory ? 'bg-slate-800 text-amber-300' : 'bg-red-600 text-white'
          }`}
        >
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-wider uppercase">
            {isVictory ? 'GAME SELESAI' : 'TERTANGKAP POLISI!'}
          </h2>
        </div>

        {/* Skor Akhir | Level Box */}
        <div className="w-full bg-slate-900/95 border-2 border-slate-700 rounded-2xl px-6 py-3.5 shadow-xl grid grid-cols-2 divide-x divide-slate-700 text-center">
          <div className="pr-3">
            <div className="text-xs sm:text-sm font-semibold text-slate-300">
              Skor Akhir
            </div>
            <div className="font-mono-num font-bold text-3xl sm:text-4xl text-amber-300 mt-0.5">
              {finalScore}
            </div>
          </div>
          <div className="pl-3 flex flex-col justify-center">
            <div className="text-xs sm:text-sm font-semibold text-slate-300">
              Level
            </div>
            <div className="font-display font-bold text-2xl sm:text-3xl text-white mt-0.5">
              {levelLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Center stays open so the 3D Sport Car & Police Car parked in front of Borobudur remain visible! */}
      <div className="flex-1" />

      {/* Bottom Result Summary + Friendly Police Officer + Action Buttons matching Storyboard Panel 4 */}
      <div className="pointer-events-auto w-full max-w-xl flex flex-col items-center gap-3 mb-1 sm:mb-3">
        {showReview && history.length > 0 && (
          <div className="w-full max-h-52 overflow-y-auto bg-slate-900/95 border-2 border-slate-700 rounded-2xl p-3.5 space-y-2.5 shadow-2xl">
            <div className="text-xs font-bold text-amber-300">
              Ringkasan Jawaban ({correctCount} benar dari {history.length} soal)
            </div>
            {history.map((item, idx) => (
              <div
                key={item.question.id + idx}
                className="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs space-y-1"
              >
                <div className="flex items-start gap-2 font-semibold text-white">
                  {item.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <span>{item.question.question}</span>
                </div>
                <p className="text-slate-300 pl-6 leading-relaxed">
                  {item.question.explanation}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="w-full bg-slate-100 text-slate-900 border-2 border-slate-900 rounded-2xl p-4 sm:p-5 shadow-2xl flex items-center gap-4">
          <PoliceOfficerIllustration isVictory={isVictory} />
          <div className="flex-1 space-y-2">
            <p className="font-bold text-sm sm:text-base text-slate-950 leading-relaxed">
              {isVictory
                ? 'Hebat! Kamu berhasil menghindari kejaran dan menambah pengetahuan tentang Asal Usul Nenek Moyang Bangsa Indonesia.'
                : 'Mobilmu berhasil dikejar polisi! Ayo pelajari lagi materi Asal Usul Nenek Moyang Bangsa Indonesia dan coba tantang lagi!'}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
              <span>
                Jawaban Benar: {correctCount}/{history.length}
              </span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowReview((v) => !v);
                  }}
                  className="cursor-pointer inline-flex items-center gap-1 text-sky-700 hover:text-sky-900 underline font-bold"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>
                    {showReview ? 'Tutup Ringkasan' : 'Lihat Ringkasan Materi'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Menu Utama & Main Lagi Buttons matching Storyboard Panel 4 */}
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onMainMenu();
            }}
            className="arcade-btn-3d cursor-pointer flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-display font-bold text-base sm:text-xl py-3.5 rounded-2xl border-2 border-slate-950 shadow-[0_5px_0_#075985] min-h-[48px]"
          >
            <Home className="w-5 h-5" />
            <span>Menu Utama</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onPlayAgain();
            }}
            className="arcade-btn-3d cursor-pointer flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base sm:text-xl py-3.5 rounded-2xl border-2 border-slate-950 shadow-[0_5px_0_#92400e] min-h-[48px]"
          >
            <RotateCcw className="w-5 h-5 stroke-[2.5]" />
            <span>Main Lagi</span>
          </button>
        </div>
      </div>
    </div>
  );
};
