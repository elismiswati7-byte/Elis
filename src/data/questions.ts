import { GameLevel, LevelConfig, QuestionItem } from '../types/game';

export const LEVEL_CONFIGS: Record<GameLevel, LevelConfig> = {
  mudah: {
    id: 'mudah',
    label: 'Mudah',
    subtitle: 'Kecepatan santai · 6 Soal',
    totalQuestions: 6,
    baseSpeedKmh: 95,
    maxSpeedKmh: 165,
    policePressurePerSec: 1.4,
    pointsPerCorrect: 100,
    accentHex: '#22C55E',
  },
  sedang: {
    id: 'sedang',
    label: 'Sedang',
    subtitle: 'Kejaran seimbang · 8 Soal',
    totalQuestions: 8,
    baseSpeedKmh: 120,
    maxSpeedKmh: 205,
    policePressurePerSec: 2.3,
    pointsPerCorrect: 150,
    accentHex: '#F59E0B',
  },
  sulit: {
    id: 'sulit',
    label: 'Sulit',
    subtitle: 'Kejaran cepat · 10 Soal',
    totalQuestions: 10,
    baseSpeedKmh: 145,
    maxSpeedKmh: 245,
    policePressurePerSec: 3.4,
    pointsPerCorrect: 200,
    accentHex: '#EF4444',
  },
};

export const QUESTION_BANK: QuestionItem[] = [
  {
    id: 'q1',
    level: 'all',
    topic: 'ship',
    question: 'Dari manakah asal bangsa Proto Melayu?',
    options: ['Yunan (Tiongkok Selatan)', 'Afrika', 'Eropa'],
    correctIndex: 0,
    explanation:
      'Bangsa Proto Melayu (Melayu Tua) bermigrasi dari wilayah Yunan di Tiongkok Selatan sekitar tahun 1500 SM menuju Nusantara.',
  },
  {
    id: 'q2',
    level: 'mudah',
    topic: 'people',
    question: 'Istilah lain untuk menyebut bangsa Proto Melayu adalah...',
    options: ['Melayu Muda', 'Melayu Tua', 'Melanesoid'],
    correctIndex: 1,
    explanation:
      'Proto Melayu disebut juga Melayu Tua karena merupakan gelombang migrasi ras Mongoloid pertama yang datang ke Nusantara.',
  },
  {
    id: 'q3',
    level: 'mudah',
    topic: 'people',
    question: 'Suku di Indonesia yang termasuk keturunan bangsa Proto Melayu adalah...',
    options: ['Suku Toraja, Dayak, dan Batak', 'Suku Jawa, Sunda, dan Bali', 'Suku Asmat dan Dani'],
    correctIndex: 0,
    explanation:
      'Keturunan Proto Melayu di Indonesia antara lain suku Batak, Dayak, Toraja, Sasak, dan Kubu.',
  },
  {
    id: 'q4',
    level: 'mudah',
    topic: 'ship',
    question: 'Sarana transportasi utama yang digunakan nenek moyang untuk berlayar ke Nusantara adalah...',
    options: ['Kereta kuda', 'Perahu bercadik', 'Kapal uap'],
    correctIndex: 1,
    explanation:
      'Nenek moyang bangsa Indonesia adalah pelaut ulung yang menggunakan perahu bercadik agar stabil menerjang ombak samudra.',
  },
  {
    id: 'q5',
    level: 'mudah',
    topic: 'artifact',
    question: 'Hasil kebudayaan utama yang dibawa oleh bangsa Proto Melayu adalah kebudayaan zaman...',
    options: ['Batu Baru (Neolitikum)', 'Logam Besi Modern', 'Megalitikum Akhir'],
    correctIndex: 0,
    explanation:
      'Bangsa Proto Melayu membawa kebudayaan Neolitikum (Batu Baru) yang menghasilkan kapak persegi dan kapak lonjong.',
  },
  {
    id: 'q6',
    level: 'mudah',
    topic: 'people',
    question: 'Gelombang kedatangan ras Mongoloid kedua sekitar tahun 500 SM disebut bangsa...',
    options: ['Melanesoid', 'Deutero Melayu', 'Negrito'],
    correctIndex: 1,
    explanation:
      'Deutero Melayu atau Melayu Muda datang sekitar tahun 500 SM dengan kemampuan mengolah logam.',
  },
  {
    id: 'q7',
    level: 'sedang',
    topic: 'map',
    question: 'Dua jalur migrasi bangsa Proto Melayu menuju Kepulauan Nusantara adalah...',
    options: [
      'Jalur Utara dan Jalur Selatan',
      'Jalur Barat dan Jalur Timur',
      'Jalur Darat dan Jalur Udara',
    ],
    correctIndex: 1,
    explanation:
      'Proto Melayu masuk melalui Jalur Barat (via Semenanjung Malaya–Sumatra) dan Jalur Timur (via Filipina–Sulawesi–Maluku).',
  },
  {
    id: 'q8',
    level: 'sedang',
    topic: 'artifact',
    question: 'Kebudayaan logam perunggu yang dibawa oleh bangsa Deutero Melayu berpusat di...',
    options: ['Dongson (Vietnam Utara)', 'Lembah Sungai Nil', 'Lembah Sungai Indus'],
    correctIndex: 0,
    explanation:
      'Bangsa Deutero Melayu membawa kebudayaan Dongson dari Vietnam Utara dengan keahlian mengecor logam perunggu.',
  },
  {
    id: 'q9',
    level: 'sedang',
    topic: 'artifact',
    question: 'Contoh peninggalan kebudayaan perunggu khas bangsa Deutero Melayu adalah...',
    options: ['Kapak Genggam dan Chopper', 'Nekara, Moko, dan Kapak Corong', 'Menhir dan Sarkofagus'],
    correctIndex: 1,
    explanation:
      'Nekara, moko, bejana perunggu, dan kapak corong merupakan hasil teknologi logam bangsa Deutero Melayu.',
  },
  {
    id: 'q10',
    level: 'sedang',
    topic: 'people',
    question: 'Suku bangsa di Indonesia yang merupakan keturunan Deutero Melayu antara lain...',
    options: [
      'Suku Jawa, Bugis, dan Minangkabau',
      'Suku Dayak dan Mentawai',
      'Suku Asmat dan Sentani',
    ],
    correctIndex: 0,
    explanation:
      'Keturunan Deutero Melayu meliputi sebagian besar penduduk Indonesia bagian barat dan tengah seperti suku Jawa, Sunda, Bugis, Bali, dan Minangkabau.',
  },
  {
    id: 'q11',
    level: 'sedang',
    topic: 'people',
    question: 'Rumpun bangsa berkulit gelap yang mendiami Papua, Maluku, dan Nusa Tenggara Timur adalah...',
    options: ['Proto Melayu', 'Melanesoid', 'Deutero Melayu'],
    correctIndex: 1,
    explanation:
      'Bangsa Melanesoid (Austromelanesoid) telah mendiami wilayah timur Indonesia seperti Papua dan Maluku sejak akhir zaman es.',
  },
  {
    id: 'q12',
    level: 'sedang',
    topic: 'map',
    question: 'Menurut Teori Out of Taiwan, nenek moyang penutur bahasa Austronesia berasal dari...',
    options: ['Formosa (Taiwan)', 'Madagaskar', 'India Selatan'],
    correctIndex: 0,
    explanation:
      'Teori Out of Taiwan menyatakan bahwa penutur bahasa Austronesia bermigrasi dari Taiwan sekitar 4000–3000 SM menuju Filipina dan Nusantara.',
  },
  {
    id: 'q13',
    level: 'sulit',
    topic: 'artifact',
    question: 'Jenis kapak batu yang menyebar melalui Jalur Timur migrasi Proto Melayu adalah...',
    options: ['Kapak Lonjong', 'Kapak Persegi', 'Kapak Perimbas'],
    correctIndex: 0,
    explanation:
      'Kapak lonjong dibawa Proto Melayu lewat Jalur Timur (Taiwan–Filipina–Sulawesi–Maluku–Papua), sedangkan kapak persegi lewat Jalur Barat.',
  },
  {
    id: 'q14',
    level: 'sulit',
    topic: 'map',
    question: 'Tokoh arkeolog yang mengemukakan Teori Yunan berdasarkan kesamaan kapak tua adalah...',
    options: ['Robert Barron von Heine Geldern', 'Muhammad Yamin', 'Charles Darwin'],
    correctIndex: 0,
    explanation:
      'Von Heine Geldern meneliti kesamaan bentuk kapak persegi di Nusantara dengan artefak di Asia Tengah dan Yunan.',
  },
  {
    id: 'q15',
    level: 'sulit',
    topic: 'temple',
    question: 'Bukti kecakapan maritim leluhur Nusantara tampak pada relief kapal bercadik di dinding...',
    options: ['Candi Borobudur', 'Prasasti Kedukan Bukit', 'Benteng Rotterdam'],
    correctIndex: 0,
    explanation:
      'Relief Candi Borobudur abad ke-8 Masehi mengabadikan kapal layar bercadik besar yang sanggup mengarungi Samudra Hindia.',
  },
  {
    id: 'q16',
    level: 'sulit',
    topic: 'map',
    question: 'Salah satu tokoh pendukung Teori Nusantara yang berpendapat leluhur berasal dari Indonesia sendiri adalah...',
    options: ['Prof. Moh. Yamin', 'Prof. Kern', 'Peter Bellwood'],
    correctIndex: 0,
    explanation:
      'Prof. Muhammad Yamin berpendapat bangsa Indonesia berasal dari wilayah Nusantara sendiri karena banyaknya temuan fosil manusia purba di Jawa.',
  },
  {
    id: 'q17',
    level: 'sulit',
    topic: 'people',
    question: 'Dasar penelitian Prof. H. Kern tentang Teori Yunan adalah persamaan...',
    options: ['Rumpun bahasa Austronesia', 'Bentuk rumah panggung', 'Corak batik pesisir'],
    correctIndex: 0,
    explanation:
      'Ahli bahasa H. Kern menemukan kemiripan kosakata bahasa daerah di Nusantara dengan bahasa di daratan Asia Tenggara (Champa/Yunan).',
  },
  {
    id: 'q18',
    level: 'sulit',
    topic: 'map',
    question: 'Paparan daratan yang pernah menghubungkan Sumatra, Jawa, dan Kalimantan dengan benua Asia pada Zaman Es adalah...',
    options: ['Paparan Sunda (Sundaland)', 'Paparan Sahul', 'Palung Mariana'],
    correctIndex: 0,
    explanation:
      'Pada masa glasial, permukaan laut turun sehingga Paparan Sunda menjadi daratan yang memudahkan migrasi awal manusia purba dan fauna.',
  },
  {
    id: 'q19',
    level: 'all',
    topic: 'ship',
    question: 'Fungsi utama cadik (outrigger) pada perahu nenek moyang bangsa Indonesia adalah...',
    options: [
      'Menjaga keseimbangan perahu di ombak besar',
      'Menyimpan bahan bakar batu bara',
      'Menghias haluan perahu saat upacara',
    ],
    correctIndex: 0,
    explanation:
      'Cadik di sisi kiri-kanan perahu berfungsi sebagai penyeimbang agar perahu tidak mudah terbalik saat berlayar di laut lepas.',
  },
  {
    id: 'q20',
    level: 'all',
    topic: 'people',
    question: 'Faktor pendorong utama migrasi bangsa Proto Melayu dan Deutero Melayu dari Asia daratan ke selatan adalah...',
    options: [
      'Tekanan suku lain dan pencarian wilayah subur',
      'Pembangunan jalur kereta api trans-Asia',
      'Mencari lokasi tambang minyak bumi',
    ],
    correctIndex: 0,
    explanation:
      'Desakan suku-suku pengembara dari utara serta keinginan mencari lahan pertanian dan perairan subur mendorong migrasi ke Nusantara.',
  },
];

export function selectQuestionsForLevel(level: GameLevel): QuestionItem[] {
  const count = LEVEL_CONFIGS[level].totalQuestions;
  const storyboardFirst = QUESTION_BANK[0]; // Ensure "Dari manakah asal bangsa Proto Melayu?" is early in the run
  const levelSpecific = QUESTION_BANK.slice(1).filter(
    (q) => q.level === level || q.level === 'all'
  );
  const others = QUESTION_BANK.slice(1).filter(
    (q) => q.level !== level && q.level !== 'all'
  );

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const pool = [storyboardFirst, ...shuffle(levelSpecific), ...shuffle(others)];
  return pool.slice(0, count);
}
