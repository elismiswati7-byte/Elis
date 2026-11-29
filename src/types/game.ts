export type GameScreen = 'title' | 'dashboard' | 'playing' | 'result';

export type GameLevel = 'mudah' | 'sedang' | 'sulit';

export type QuestionTopic = 'ship' | 'map' | 'artifact' | 'temple' | 'people';

export interface QuestionItem {
  id: string;
  level: GameLevel | 'all';
  topic: QuestionTopic;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
}

export interface LevelConfig {
  id: GameLevel;
  label: string;
  subtitle: string;
  totalQuestions: number;
  baseSpeedKmh: number;
  maxSpeedKmh: number;
  policePressurePerSec: number;
  pointsPerCorrect: number;
  accentHex: string;
}

export interface AnswerRecord {
  question: QuestionItem;
  selectedIndex: number;
  isCorrect: boolean;
}
