import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { QuestionItem } from '../types/game';
import { TopicThumbnail } from './Illustrations';
import { soundEngine } from '../audio/soundEngine';

interface GameplayHUDProps {
  score: number;
  levelLabel: string;
  speedKmh: number;
  policeGap: number; // 0 to 100
  answeredCount: number;
  totalQuestions: number;
  targetLane: number;
  isMuted: boolean;
  activeQuestion: QuestionItem | null;
  answerFeedback: {
    selectedIndex: number;
    isCorrect: boolean;
  } | null;
  onToggleMute: () => void;
  onExitToMenu: () => void;
  onSteer: (dir: -1 | 1) => void;
  onSelectAnswer: (index: number) => void;
  onNextChase: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C'] as const;

export const GameplayHUD: React.FC<GameplayHUDProps> = ({
  score,
  levelLabel,
  speedKmh,
  policeGap,
  answeredCount,
  totalQuestions,
  targetLane,
  isMuted,
  activeQuestion,
  answerFeedback,
  onToggleMute,
  onExitToMenu,
  onSteer,
  onSelectAnswer,
  onNextChase,
}) => {
  const gapStatus =
    policeGap > 55
      ? { label: 'AMAN', barColor: 'bg-emerald-400', textColor: 'text-emerald-300' }
      : policeGap > 28
      ? { label: 'WASPADA', barColor: 'bg-amber-400', textColor: 'text-amber-300' }
      : { label: 'BAHAYA', barColor: 'bg-red-500', textColor: 'text-red-300' };

  return (
    <div className="relative z-10 w-full h-full flex flex-col justify-between p-3 sm:p-5 pointer-events-none">
      {/* Top HUD Bar matching Storyboard Panel 3 */}
      <div className="w-full flex items-start justify-between gap-2 sm:gap-4">
        {/* Top-Left: Skor & Level */}
        <div className="pointer-events-auto bg-slate-950/90 border border-slate-700 rounded-xl px-3.5 py-2.5 shadow-lg">
          <div className="flex items-center gap-3 text-sm sm:text-base font-bold">
            <span className="text-slate-300">Skor :</span>
            <span className="font-mono-num text-amber-300 text-base sm:text-lg">
              {score}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-200 mt-0.5">
            <span>Level : {levelLabel}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="font-mono-num text-sky-300">
              Soal {answeredCount}/{totalQuestions}
            </span>
          </div>
        </div>

        {/* Top-Center: Police Distance Meter */}
        <div className="hidden sm:flex flex-col items-center bg-slate-950/90 border border-slate-700 rounded-xl px-4 py-2 min-w-[200px] shadow-lg">
          <div className="w-full flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="text-slate-300">Jarak Polisi</span>
            <span className={`inline-flex items-center gap-1 ${gapStatus.textColor}`}>
              {policeGap <= 28 && <AlertTriangle className="w-3.5 h-3.5" />}
              {gapStatus.label}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div
              className={`h-full ${gapStatus.barColor} transition-all duration-200`}
              style={{ width: `${Math.max(4, Math.min(100, policeGap))}%` }}
            />
          </div>
        </div>

        {/* Top-Right: Speedometer + Sound + Exit */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="bg-slate-950/90 border border-slate-700 rounded-xl px-3.5 py-2 shadow-lg text-right">
            <div className="font-mono-num font-bold text-base sm:text-xl text-white">
              {Math.round(speedKmh)}{' '}
              <span className="text-xs sm:text-sm font-sans font-semibold text-sky-300">
                km/jam
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onToggleMute();
            }}
            aria-label={isMuted ? 'Aktifkan Suara' : 'Matikan Suara'}
            className="cursor-pointer bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-slate-200 p-2.5 rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5 text-red-400" />
            ) : (
              <Volume2 className="w-5 h-5 text-emerald-400" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onExitToMenu();
            }}
            aria-label="Kembali ke Menu Utama"
            className="cursor-pointer bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-slate-200 p-2.5 rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center transition-colors"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Center-Bottom Area: Either Driving Steer Bar OR Quiz Card */}
      {!activeQuestion ? (
        <div className="w-full flex flex-col items-center gap-2 mb-1 sm:mb-3">
          {/* Mobile Police Distance Strip */}
          <div className="sm:hidden flex items-center gap-2 bg-slate-950/90 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-bold">
            <span className="text-slate-300">Polisi:</span>
            <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${gapStatus.barColor}`}
                style={{ width: `${Math.max(4, Math.min(100, policeGap))}%` }}
              />
            </div>
            <span className={gapStatus.textColor}>{gapStatus.label}</span>
          </div>

          {/* Touch & Click Steering Buttons */}
          <div className="pointer-events-auto flex items-center gap-4">
            <button
              type="button"
              disabled={targetLane <= -1}
              onClick={() => {
                soundEngine.playSteer();
                onSteer(-1);
              }}
              className="cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 bg-slate-950/90 hover:bg-slate-800 active:scale-95 text-white font-display font-bold text-sm sm:text-base px-5 py-3 rounded-xl border-2 border-slate-600 shadow-lg min-h-[46px]"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Kiri</span>
            </button>

            <div className="bg-slate-950/90 border border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-300 text-center">
              Tabrak kotak <span className="text-white font-bold">?</span> untuk jawab soal
            </div>

            <button
              type="button"
              disabled={targetLane >= 1}
              onClick={() => {
                soundEngine.playSteer();
                onSteer(1);
              }}
              className="cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 bg-slate-950/90 hover:bg-slate-800 active:scale-95 text-white font-display font-bold text-sm sm:text-base px-5 py-3 rounded-xl border-2 border-slate-600 shadow-lg min-h-[46px]"
            >
              <span>Kanan</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        /* Quiz Modal Card matching Storyboard Panel 3! */
        <div className="pointer-events-auto w-full max-w-xl mx-auto mb-1 sm:mb-3 flex flex-col items-center">
          {/* Feedback Banner above Card matching Storyboard Panel 3 */}
          {answerFeedback && (
            <div
              className={`mb-2.5 px-5 py-2.5 rounded-xl border-2 border-slate-950 shadow-[0_4px_0_rgba(15,23,42,0.85)] text-center flex items-center gap-2.5 ${
                answerFeedback.isCorrect
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-red-500 text-white'
              }`}
            >
              {answerFeedback.isCorrect ? (
                <CheckCircle2 className="w-6 h-6 shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 shrink-0" />
              )}
              <div className="text-left">
                <div className="font-display font-bold text-base sm:text-lg leading-tight">
                  {answerFeedback.isCorrect
                    ? 'Jawaban Benar!'
                    : 'Jawaban Kurang Tepat!'}
                </div>
                <div className="text-xs sm:text-sm font-bold opacity-95">
                  {answerFeedback.isCorrect
                    ? 'Mobilmu semakin cepat!'
                    : 'Polisi semakin dekat!'}
                </div>
              </div>
            </div>
          )}

          {/* Question Card */}
          <div className="w-full bg-slate-100 text-slate-900 border-2 border-slate-900 rounded-2xl p-4 sm:p-5 shadow-2xl">
            <div className="flex items-center gap-3.5 sm:gap-4 mb-4">
              <TopicThumbnail topic={activeQuestion.topic} />
              <div className="flex-1">
                <div className="text-xs font-bold text-sky-700 mb-1">
                  Pertanyaan Sejarah Nusantara
                </div>
                <h3 className="font-bold text-base sm:text-lg text-slate-950 leading-snug">
                  {activeQuestion.question}
                </h3>
              </div>
            </div>

            {/* A, B, C Choices matching Storyboard Panel 3 */}
            <div className="flex flex-col gap-2">
              {activeQuestion.options.map((optionText, idx) => {
                const isAnswered = answerFeedback !== null;
                const isChosen = answerFeedback?.selectedIndex === idx;
                const isRightOption = activeQuestion.correctIndex === idx;

                let btnStyle =
                  'bg-white hover:bg-amber-50 border-slate-300 text-slate-900';
                let badgeStyle = 'bg-amber-400 text-slate-950 border-slate-900';

                if (isAnswered) {
                  if (isRightOption) {
                    btnStyle =
                      'bg-emerald-100 border-emerald-600 text-emerald-950 ring-2 ring-emerald-500';
                    badgeStyle =
                      'bg-emerald-500 text-white border-emerald-800';
                  } else if (isChosen && !isRightOption) {
                    btnStyle =
                      'bg-red-100 border-red-600 text-red-950 ring-2 ring-red-500';
                    badgeStyle = 'bg-red-500 text-white border-red-800';
                  } else {
                    btnStyle =
                      'bg-slate-200/80 border-slate-300 text-slate-500 opacity-75';
                    badgeStyle =
                      'bg-slate-300 text-slate-600 border-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => onSelectAnswer(idx)}
                    className={`cursor-pointer disabled:cursor-default w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-2 text-left font-semibold text-sm sm:text-base transition-colors min-h-[44px] ${btnStyle}`}
                  >
                    <span
                      className={`w-8 h-8 shrink-0 rounded-full border-2 flex items-center justify-center font-display font-bold text-sm ${badgeStyle}`}
                    >
                      {OPTION_LABELS[idx]}
                    </span>
                    <span className="flex-1 leading-snug">{optionText}</span>
                  </button>
                );
              })}
            </div>

            {/* Brief Educational Explanation + Continue Button after answering */}
            {answerFeedback && (
              <div className="mt-3.5 pt-3 border-t border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed flex-1">
                  <span className="font-bold text-slate-900">Info Sejarah: </span>
                  {activeQuestion.explanation}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onNextChase();
                  }}
                  className="arcade-btn-3d cursor-pointer shrink-0 bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-sm sm:text-base px-5 py-2.5 rounded-xl border-2 border-slate-950 shadow-[0_3px_0_#0c4a6e] min-h-[44px]"
                >
                  Lanjut Balapan
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
