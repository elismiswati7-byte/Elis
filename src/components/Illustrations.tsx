import React from 'react';
import { GameLevel, QuestionTopic } from '../types/game';

export const ShipBadgeIllustration: React.FC<{ level: GameLevel }> = ({
  level,
}) => {
  const skyGrad =
    level === 'mudah'
      ? { top: '#38bdf8', bot: '#bbf7d0', sea: '#0284c7' }
      : level === 'sedang'
      ? { top: '#fbbf24', bot: '#fef08a', sea: '#0369a1' }
      : { top: '#334155', bot: '#94a3b8', sea: '#1e3a8a' };

  const sailColor =
    level === 'mudah'
      ? '#fef3c7'
      : level === 'sedang'
      ? '#fed7aa'
      : '#f8fafc';

  return (
    <svg
      viewBox="0 0 120 88"
      className="w-full h-24 rounded-lg border border-slate-900/20"
      role="img"
      aria-label={`Ilustrasi Kapal Nusantara Level ${level}`}
    >
      <defs>
        <linearGradient id={`sky-${level}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyGrad.top} />
          <stop offset="100%" stopColor={skyGrad.bot} />
        </linearGradient>
      </defs>
      {/* Sky */}
      <rect width="120" height="62" fill={`url(#sky-${level})`} />
      {/* Sun */}
      <circle
        cx={level === 'sulit' ? 92 : 28}
        cy="22"
        r="9"
        fill={level === 'sulit' ? '#fde047' : '#fef08a'}
        opacity="0.9"
      />
      {/* Sea */}
      <rect y="58" width="120" height="30" fill={skyGrad.sea} />
      <path
        d="M0 64 Q15 60 30 64 T60 64 T90 64 T120 64"
        fill="none"
        stroke="#e0f2fe"
        strokeWidth="2"
        opacity="0.7"
      />
      {/* Nusantara Hull */}
      <path
        d="M22 57 Q60 68 98 57 L90 66 Q60 72 30 66 Z"
        fill="#78350f"
        stroke="#451a03"
        strokeWidth="1.5"
      />
      {/* Outrigger / Cadik */}
      <line x1="36" y1="62" x2="32" y2="69" stroke="#92400e" strokeWidth="2" />
      <line x1="84" y1="62" x2="88" y2="69" stroke="#92400e" strokeWidth="2" />
      <line x1="25" y1="69" x2="95" y2="69" stroke="#b45309" strokeWidth="2.5" strokeLinecap="round" />
      {/* Masts */}
      <line x1="46" y1="58" x2="46" y2="16" stroke="#451a03" strokeWidth="2.5" />
      <line x1="74" y1="58" x2="74" y2="20" stroke="#451a03" strokeWidth="2.5" />
      {/* Sails */}
      <path
        d="M46 18 Q64 26 62 50 L46 48 Z"
        fill={sailColor}
        stroke="#78350f"
        strokeWidth="1.3"
      />
      <path
        d="M74 22 Q92 30 89 51 L74 49 Z"
        fill={sailColor}
        stroke="#78350f"
        strokeWidth="1.3"
      />
      {/* Pennant */}
      {level === 'sulit' && (
        <path d="M46 16 L36 19 L46 22 Z" fill="#ef4444" />
      )}
    </svg>
  );
};

export const TopicThumbnail: React.FC<{ topic: QuestionTopic }> = ({
  topic,
}) => {
  return (
    <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-xl overflow-hidden border-2 border-slate-300 bg-sky-100 flex items-center justify-center shadow-inner">
      {topic === 'ship' && (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="54" fill="#7dd3fc" />
          <circle cx="18" cy="18" r="8" fill="#fef08a" />
          <rect y="52" width="80" height="28" fill="#0284c7" />
          <path d="M14 52 Q40 62 66 52 L60 60 Q40 65 20 60 Z" fill="#78350f" />
          <line x1="32" y1="53" x2="32" y2="16" stroke="#451a03" strokeWidth="2" />
          <line x1="50" y1="53" x2="50" y2="22" stroke="#451a03" strokeWidth="2" />
          <path d="M32 18 Q48 25 46 46 L32 45 Z" fill="#fef3c7" stroke="#78350f" strokeWidth="1" />
          <path d="M50 24 Q64 30 62 47 L50 46 Z" fill="#fed7aa" stroke="#78350f" strokeWidth="1" />
        </svg>
      )}
      {topic === 'map' && (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#bae6fd" />
          {/* Archipelago silhouettes */}
          <path d="M8 20 Q22 14 28 28 Q20 34 10 28 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.2" />
          <path d="M22 44 Q38 40 46 49 Q34 56 20 50 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.2" />
          <path d="M48 28 Q62 24 66 38 Q54 44 48 35 Z" fill="#4ade80" stroke="#166534" strokeWidth="1.2" />
          <path d="M52 54 Q66 50 72 60 Q60 66 50 59 Z" fill="#22c55e" stroke="#166534" strokeWidth="1.2" />
          {/* Migration route */}
          <path
            d="M18 12 Q34 24 34 45 M34 22 Q54 22 58 34"
            fill="none"
            stroke="#ef4444"
            strokeWidth="2.4"
            strokeDasharray="4 3"
          />
          <circle cx="18" cy="12" r="3" fill="#ef4444" />
        </svg>
      )}
      {topic === 'artifact' && (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#fef3c7" />
          {/* Bronze Nekara / Stone Axe */}
          <path
            d="M24 22 L56 22 L50 38 L56 58 L24 58 L30 38 Z"
            fill="#b45309"
            stroke="#451a03"
            strokeWidth="2"
          />
          <ellipse cx="40" cy="22" rx="16" ry="4" fill="#d97706" stroke="#451a03" strokeWidth="1.5" />
          <path d="M30 38 L50 38" stroke="#fde047" strokeWidth="2" />
          <path d="M28 48 L52 48" stroke="#fde047" strokeWidth="2" />
        </svg>
      )}
      {topic === 'temple' && (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#fed7aa" />
          <circle cx="60" cy="20" r="9" fill="#fef08a" />
          <rect x="10" y="58" width="60" height="10" fill="#57534e" />
          <rect x="18" y="48" width="44" height="10" fill="#78716c" />
          <rect x="26" y="38" width="28" height="10" fill="#57534e" />
          <path d="M33 38 Q40 20 47 38 Z" fill="#44403c" />
          <line x1="40" y1="24" x2="40" y2="14" stroke="#44403c" strokeWidth="2.5" />
        </svg>
      )}
      {topic === 'people' && (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <rect width="80" height="80" fill="#dcfce7" />
          {/* Three Nusantara ancestor figures */}
          <circle cx="24" cy="30" r="7" fill="#d97706" />
          <path d="M14 58 Q24 40 34 58 Z" fill="#0284c7" />
          <circle cx="40" cy="26" r="8" fill="#b45309" />
          <path d="M28 60 Q40 38 52 60 Z" fill="#dc2626" />
          <circle cx="56" cy="30" r="7" fill="#92400e" />
          <path d="M46 58 Q56 40 66 58 Z" fill="#16a34a" />
        </svg>
      )}
    </div>
  );
};

export const PoliceOfficerIllustration: React.FC<{ isVictory: boolean }> = ({
  isVictory,
}) => {
  return (
    <svg
      viewBox="0 0 140 190"
      className="w-28 h-36 sm:w-32 sm:h-44 shrink-0 drop-shadow-lg"
      role="img"
      aria-label="Karakter Polisi Indonesia"
    >
      {/* Police Cap */}
      <ellipse cx="70" cy="26" rx="28" ry="12" fill="#1e293b" />
      <path d="M44 26 Q70 10 96 26 L92 38 L48 38 Z" fill="#334155" />
      <path d="M46 36 Q70 43 94 36 L90 42 Q70 48 50 42 Z" fill="#0f172a" />
      <circle cx="70" cy="24" r="5" fill="#facc15" />

      {/* Head & Friendly Face */}
      <circle cx="70" cy="56" r="19" fill="#f5cba7" stroke="#92400e" strokeWidth="1.5" />
      {/* Eyes */}
      <circle cx="63" cy="54" r="2.3" fill="#0f172a" />
      <circle cx="77" cy="54" r="2.3" fill="#0f172a" />
      {/* Smile or serious expression */}
      {isVictory ? (
        <path
          d="M62 63 Q70 70 78 63"
          fill="none"
          stroke="#7c2d12"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ) : (
        <line
          x1="63"
          y1="65"
          x2="77"
          y2="65"
          stroke="#7c2d12"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {/* Police Uniform Jacket (Indonesian Khaki/Brown-Grey) */}
      <path
        d="M42 82 Q70 74 98 82 L104 134 L36 134 Z"
        fill="#a89070"
        stroke="#574734"
        strokeWidth="2"
      />
      {/* Tie & Collar */}
      <path d="M62 78 L70 92 L78 78 Z" fill="#f8fafc" />
      <path d="M68 85 L72 85 L73 116 L70 120 L67 116 Z" fill="#1e293b" />
      {/* Badge */}
      <polygon
        points="84,94 87,100 93,101 88,105 90,111 84,108 78,111 80,105 75,101 81,100"
        fill="#facc15"
        stroke="#92400e"
        strokeWidth="1"
      />

      {/* Belt */}
      <rect x="37" y="126" width="66" height="8" fill="#1e293b" />
      <rect x="64" y="125" width="12" height="10" rx="2" fill="#facc15" />

      {/* Pants & Boots */}
      <rect x="44" y="134" width="22" height="40" fill="#5c4d3c" />
      <rect x="74" y="134" width="22" height="40" fill="#5c4d3c" />
      <rect x="40" y="172" width="26" height="10" rx="4" fill="#0f172a" />
      <rect x="74" y="172" width="26" height="10" rx="4" fill="#0f172a" />

      {/* Arms (Thumbs up on Victory!) */}
      {isVictory ? (
        <>
          <path
            d="M42 86 L24 102 L26 118"
            fill="none"
            stroke="#a89070"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="27" cy="120" r="6" fill="#f5cba7" />
          {/* Right arm raised with thumbs up */}
          <path
            d="M98 86 L116 74 L118 58"
            fill="none"
            stroke="#a89070"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="118" cy="54" r="7" fill="#f5cba7" />
          <path
            d="M118 50 L118 40"
            stroke="#f5cba7"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M42 86 L26 112"
            fill="none"
            stroke="#a89070"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M98 86 L116 74"
            fill="none"
            stroke="#a89070"
            strokeWidth="13"
            strokeLinecap="round"
          />
          {/* Stop sign */}
          <polygon
            points="114,42 126,42 134,50 134,62 126,70 114,70 106,62 106,50"
            fill="#dc2626"
            stroke="#ffffff"
            strokeWidth="2.5"
          />
          <text
            x="120"
            y="60"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="9"
            fontWeight="bold"
          >
            STOP
          </text>
        </>
      )}
    </svg>
  );
};
