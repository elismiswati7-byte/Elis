import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnswerRecord,
  GameLevel,
  GameScreen,
  QuestionItem,
} from './types/game';
import { LEVEL_CONFIGS, selectQuestionsForLevel } from './data/questions';
import { ChaseGameCanvas } from './three/ChaseGameCanvas';
import { TitleScreen } from './components/TitleScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { GameplayHUD } from './components/GameplayHUD';
import { ResultScreen } from './components/ResultScreen';
import { soundEngine } from './audio/soundEngine';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('title');
  const [selectedLevel, setSelectedLevel] = useState<GameLevel>('sedang');

  // Active gameplay state
  const [score, setScore] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(120);
  const [policeGap, setPoliceGap] = useState(65);
  const [targetLane, setTargetLane] = useState(0);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [questionCursor, setQuestionCursor] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState<QuestionItem | null>(
    null
  );
  const [answerFeedback, setAnswerFeedback] = useState<{
    selectedIndex: number;
    isCorrect: boolean;
  } | null>(null);
  const [history, setHistory] = useState<AnswerRecord[]>([]);
  const [isVictory, setIsVictory] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Signals for 3D FX
  const [boostSignal, setBoostSignal] = useState(0);
  const [surgeSignal, setSurgeSignal] = useState(0);

  // Keep refs for synchronous callbacks from 3D loop
  const gameOverLockRef = useRef(false);

  const startGame = useCallback(
    (levelToPlay: GameLevel = selectedLevel) => {
      const cfg = LEVEL_CONFIGS[levelToPlay];
      const deck = selectQuestionsForLevel(levelToPlay);
      gameOverLockRef.current = false;
      setQuestions(deck);
      setQuestionCursor(0);
      setActiveQuestion(null);
      setAnswerFeedback(null);
      setHistory([]);
      setScore(0);
      setSpeedKmh(cfg.baseSpeedKmh);
      setPoliceGap(65);
      setTargetLane(0);
      setIsVictory(true);
      setScreen('playing');
    },
    [selectedLevel]
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) soundEngine.playClick();
      return next;
    });
  }, []);

  const handleSteer = useCallback((dir: -1 | 1) => {
    setTargetLane((prev) => Math.max(-1, Math.min(1, prev + dir)));
  }, []);

  const handleTriggerQuestion = useCallback(() => {
    setActiveQuestion((current) => {
      if (current) return current;
      return questions[questionCursor] ?? null;
    });
    setAnswerFeedback(null);
  }, [questions, questionCursor]);

  const handlePoliceTick = useCallback(
    (dt: number) => {
      if (gameOverLockRef.current) return;
      const cfg = LEVEL_CONFIGS[selectedLevel];
      setPoliceGap((prev) => {
        const next = prev - cfg.policePressurePerSec * dt;
        if (next <= 0) {
          gameOverLockRef.current = true;
          soundEngine.playWrongSiren();
          setIsVictory(false);
          setScreen('result');
          return 0;
        }
        return next;
      });
    },
    [selectedLevel]
  );

  const handleSelectAnswer = useCallback(
    (selectedIndex: number) => {
      if (!activeQuestion || answerFeedback) return;
      const cfg = LEVEL_CONFIGS[selectedLevel];
      const isCorrect = selectedIndex === activeQuestion.correctIndex;

      setAnswerFeedback({ selectedIndex, isCorrect });
      setHistory((prev) => [
        ...prev,
        { question: activeQuestion, selectedIndex, isCorrect },
      ]);

      if (isCorrect) {
        soundEngine.playCorrectBoost();
        setScore((s) => s + cfg.pointsPerCorrect);
        setSpeedKmh((spd) => Math.min(cfg.maxSpeedKmh, spd + 25));
        setPoliceGap((gap) => Math.min(100, gap + 22));
        setBoostSignal((n) => n + 1);
      } else {
        soundEngine.playWrongSiren();
        setSpeedKmh((spd) => Math.max(70, spd - 20));
        setPoliceGap((gap) => Math.max(0, gap - 28));
        setSurgeSignal((n) => n + 1);
      }
    },
    [activeQuestion, answerFeedback, selectedLevel]
  );

  const handleNextChase = useCallback(() => {
    if (policeGap <= 0) {
      gameOverLockRef.current = true;
      setIsVictory(false);
      setActiveQuestion(null);
      setAnswerFeedback(null);
      setScreen('result');
      return;
    }

    const nextIdx = questionCursor + 1;
    if (nextIdx >= questions.length) {
      // Escaped! Add escape bonus so total score feels crisp & rewarding
      gameOverLockRef.current = true;
      setScore((s) => s + 100);
      setIsVictory(true);
      setActiveQuestion(null);
      setAnswerFeedback(null);
      soundEngine.playVictory();
      setScreen('result');
      return;
    }

    setQuestionCursor(nextIdx);
    setActiveQuestion(null);
    setAnswerFeedback(null);
  }, [policeGap, questionCursor, questions.length]);

  // Keyboard shortcuts for steering & answering
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'playing') return;

      if (!activeQuestion) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          soundEngine.playSteer();
          handleSteer(-1);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          soundEngine.playSteer();
          handleSteer(1);
        }
      } else {
        if (!answerFeedback) {
          if (e.key === '1' || e.key === 'a' || e.key === 'A') {
            handleSelectAnswer(0);
          } else if (e.key === '2' || e.key === 'b' || e.key === 'B') {
            handleSelectAnswer(1);
          } else if (e.key === '3' || e.key === 'c' || e.key === 'C') {
            handleSelectAnswer(2);
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          soundEngine.playClick();
          handleNextChase();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    activeQuestion,
    answerFeedback,
    handleSteer,
    handleSelectAnswer,
    handleNextChase,
  ]);

  const currentLevelConfig = LEVEL_CONFIGS[selectedLevel];

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {/* Persistent 3D Three.js World Canvas */}
      <ChaseGameCanvas
        screen={screen}
        targetLane={targetLane}
        speedKmh={speedKmh}
        policeGap={policeGap}
        isQuestionOpen={activeQuestion !== null}
        boostSignal={boostSignal}
        surgeSignal={surgeSignal}
        isVictory={isVictory}
        onLaneSelect={setTargetLane}
        onTriggerQuestion={handleTriggerQuestion}
        onPoliceTick={handlePoliceTick}
      />

      {/* Screen 1: Halaman Judul */}
      {screen === 'title' && (
        <TitleScreen onStart={() => setScreen('dashboard')} />
      )}

      {/* Screen 2: Halaman Dashboard */}
      {screen === 'dashboard' && (
        <DashboardScreen
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          onContinue={() => startGame(selectedLevel)}
          onBack={() => setScreen('title')}
        />
      )}

      {/* Screen 3: Halaman Permainan */}
      {screen === 'playing' && (
        <GameplayHUD
          score={score}
          levelLabel={currentLevelConfig.label}
          speedKmh={speedKmh}
          policeGap={policeGap}
          answeredCount={history.length}
          totalQuestions={questions.length}
          targetLane={targetLane}
          isMuted={isMuted}
          activeQuestion={activeQuestion}
          answerFeedback={answerFeedback}
          onToggleMute={handleToggleMute}
          onExitToMenu={() => {
            setActiveQuestion(null);
            setAnswerFeedback(null);
            setScreen('dashboard');
          }}
          onSteer={handleSteer}
          onSelectAnswer={handleSelectAnswer}
          onNextChase={handleNextChase}
        />
      )}

      {/* Screen 4: Halaman Hasil Permainan */}
      {screen === 'result' && (
        <ResultScreen
          finalScore={score}
          levelLabel={currentLevelConfig.label}
          isVictory={isVictory}
          history={history}
          onMainMenu={() => setScreen('title')}
          onPlayAgain={() => startGame(selectedLevel)}
        />
      )}
    </main>
  );
}
