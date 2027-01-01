import { ShopUpgradeId, UpgradeId } from '../game/types';

export function TitleLockup() {
  return (
    <svg
      viewBox="0 0 680 164"
      className="w-full max-w-[560px] h-auto overflow-visible"
      role="img"
      aria-label="NEON SWARM: EVOLUTION"
    >
      <defs>
        <linearGradient id="ns-main-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="48%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id="ns-evo-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="52%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#E879F9" />
        </linearGradient>
        <filter id="ns-glow" x="-15%" y="-30%" width="130%" height="160%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle geometric reticle line behind lockup */}
      <g opacity="0.55">
        <line x1="78" y1="126" x2="210" y2="126" stroke="#22D3EE" strokeWidth="2" />
        <line x1="470" y1="126" x2="602" y2="126" stroke="#E879F9" strokeWidth="2" />
        <polygon points="68,126 76,121 76,131" fill="#22D3EE" />
        <polygon points="612,126 604,121 604,131" fill="#E879F9" />
      </g>

      {/* Main Title */}
      <text
        x="340"
        y="86"
        textAnchor="middle"
        fill="url(#ns-main-grad)"
        filter="url(#ns-glow)"
        style={{
          fontFamily: '"Bahnschrift", "DIN Alternate", "Franklin Gothic Medium", "Segoe UI", sans-serif',
          fontSize: '72px',
          fontWeight: 800,
          letterSpacing: '0.07em',
        }}
      >
        NEON SWARM
      </text>

      {/* Evolution Subtitle */}
      <text
        x="340"
        y="134"
        textAnchor="middle"
        fill="url(#ns-evo-grad)"
        style={{
          fontFamily: '"Bahnschrift", "DIN Alternate", "Segoe UI", sans-serif',
          fontSize: '28px',
          fontWeight: 700,
          letterSpacing: '0.38em',
        }}
      >
        EVOLUTION
      </text>
    </svg>
  );
}

export function UpgradeIcon({ id, className = 'w-7 h-7' }: { id: UpgradeId; className?: string }) {
  switch (id) {
    case 'multishot':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 5L19.5 14L16 12L12.5 14L16 5Z" fill="currentColor" />
          <path d="M6 12L13.5 17.5L9.5 18L7.5 21.5L6 12Z" fill="currentColor" opacity="0.88" />
          <path d="M26 12L18.5 17.5L22.5 18L24.5 21.5L26 12Z" fill="currentColor" opacity="0.88" />
          <circle cx="16" cy="23" r="3.2" fill="currentColor" />
          <path d="M16 13V20M11 18L14 21M21 18L18 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'orbital':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" opacity="0.7" />
          <circle cx="16" cy="16" r="3.2" fill="currentColor" opacity="0.45" />
          <circle cx="16" cy="6.5" r="3.5" fill="currentColor" />
          <circle cx="24.2" cy="20.8" r="3.5" fill="currentColor" />
          <circle cx="7.8" cy="20.8" r="3.5" fill="currentColor" />
        </svg>
      );
    case 'chain':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M19 3L7 17H15L12 29L25 14H17L19 3Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'haste':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M6 21L13 11L17 16L25 7" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 7H25V13" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 25H26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        </svg>
      );
    case 'magnet':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M9 7V16C9 19.866 12.134 23 16 23C19.866 23 23 19.866 23 16V7"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <rect x="6.5" y="5" width="5" height="5" rx="1" fill="currentColor" />
          <rect x="20.5" y="5" width="5" height="5" rx="1" fill="currentColor" />
          <path d="M16 11V17M13 14H19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'missile':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M25 7C21 7 15 11 11 15L17 21C21 17 25 11 25 7Z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M11 15L7 14L6 18L11 19" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M17 21L18 25L14 26L13 21" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="19" cy="13" r="2.2" fill="currentColor" />
          <path d="M8 24L5 27M11 23L9 25" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'nova':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8" strokeDasharray="4 3" opacity="0.7" />
          <circle cx="16" cy="16" r="7.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="3.4" fill="currentColor" />
          <path d="M16 2V6M16 26V30M2 16H6M26 16H30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'blade':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M16 4C22 4 27 8 28 14C23 11 19 11 16 14C13 11 9 11 4 14C5 8 10 4 16 4Z"
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16 28C10 28 5 24 4 18C9 21 13 21 16 18C19 21 23 21 28 18C27 24 22 28 16 28Z"
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="3" fill="currentColor" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M16 4L6 8V15.5C6 21.6 10.2 26.8 16 28.5C21.8 26.8 26 21.6 26 15.5V8L16 4Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M16 9L11 11.2V15.4C11 18.8 13.1 21.7 16 22.8C18.9 21.7 21 18.8 21 15.4V11.2L16 9Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'drone':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 7L21 18L16 15.5L11 18L16 7Z" fill="currentColor" />
          <path d="M5 17L10 14L11 19L6 22L5 17Z" fill="currentColor" opacity="0.82" />
          <path d="M27 17L22 14L21 19L26 22L27 17Z" fill="currentColor" opacity="0.82" />
          <circle cx="16" cy="22" r="3" fill="currentColor" opacity="0.7" />
          <path d="M16 2V6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'frost':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M16 3V29M3 16H29" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M7 7L25 25M25 7L7 25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <path d="M16 8L12.5 5M16 8L19.5 5M16 24L12.5 27M16 24L19.5 27" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="16" r="3.4" fill="currentColor" />
        </svg>
      );
    case 'turret':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M10 26H22L19 18H13L10 26Z" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="16" cy="14" r="5" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="2" />
          <path d="M20 12L28 8M21 15L28 15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16" cy="14" r="2.1" fill="currentColor" />
        </svg>
      );
    case 'lightning':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M14 2H18V16H14V2Z" fill="currentColor" opacity="0.4" />
          <path d="M18 3L10 17H16L13 28L23 13H17L18 3Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="16" cy="27" rx="9" ry="2.6" stroke="currentColor" strokeWidth="1.8" opacity="0.8" />
        </svg>
      );
    case 'saw':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M16 3L19.5 8.5L26 6L24.5 12.5L30 16L24.5 19.5L26 26L19.5 23.5L16 29L12.5 23.5L6 26L7.5 19.5L2 16L7.5 12.5L6 6L12.5 8.5L16 3Z"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="4.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="16" cy="16" r="1.8" fill="currentColor" />
        </svg>
      );
    case 'blackhole':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.65" />
          <path d="M6 16C6 10.5 11.5 7 17.5 9C23.5 11 26 16.5 24 22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M26 16C26 21.5 20.5 25 14.5 23C8.5 21 6 15.5 8 10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
          <circle cx="16" cy="16" r="4.5" fill="#0B051A" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M16 3C16 3 25 10.5 25 19C25 24 21 28 16 28C11 28 7 24 7 19C7 14 10.5 10.5 12 9C12 12 13.5 13 13.5 13C13.5 13 13 8 16 3Z"
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M16 14C16 14 20 17.5 20 21C20 23.2 18.2 25 16 25C13.8 25 12 23.2 12 21C12 18.5 14.5 16 16 14Z" fill="currentColor" />
        </svg>
      );
    case 'meteor':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M27 5L14 18" stroke="#F97316" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
          <path d="M26 6L15 17" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="12" cy="20" r="7" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="10" cy="18" r="2.2" fill="#FEF08A" />
          <circle cx="24" cy="12" r="1.8" fill="#FDE047" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <polygon points="16,3 27,16 16,29 5,16" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="16,9 21,16 16,23 11,16" fill="#E879F9" fillOpacity="0.45" stroke="#E879F9" strokeWidth="1.6" />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case 'pulse':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="12.5" stroke="currentColor" strokeWidth="1.8" opacity="0.45" />
          <circle cx="16" cy="16" r="8.5" stroke="currentColor" strokeWidth="2.2" opacity="0.78" />
          <circle cx="16" cy="16" r="4.2" fill="currentColor" />
        </svg>
      );
    case 'shuriken':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path
            d="M16 3L19.5 12.5L29 16L19.5 19.5L16 29L12.5 19.5L3 16L12.5 12.5L16 3Z"
            fill="currentColor"
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="3.4" fill="#0B1022" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'laserRing':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="5" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2" />
          <path d="M16 2V9M16 23V30M2 16H9M23 16H30M6 6L11 11M21 21L26 26M26 6L21 11M11 21L6 26" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'homingArc':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M5 24C8 14 14 8 25 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M19 4L26 7L22 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 27C14 21 19 18 27 17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.72" />
          <circle cx="6" cy="24" r="2.6" fill="currentColor" />
        </svg>
      );
    case 'nanoBees':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <polygon points="16,5 21,10 16,15 11,10" fill="currentColor" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.8" />
          <polygon points="8,18 13,22 8,26 4,22" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.8" />
          <polygon points="24,18 28,22 24,26 19,22" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="16" cy="10" r="1.8" fill="currentColor" />
          <circle cx="8.5" cy="22" r="1.6" fill="currentColor" />
          <circle cx="23.5" cy="22" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'cometRain':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M27 4L14 17" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" opacity="0.55" />
          <path d="M26 5L14 17" stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="20" r="6.2" fill="currentColor" fillOpacity="0.38" stroke="#E0F2FE" strokeWidth="2" />
          <path d="M18 19L24 25M20 27L23 23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'plasmaStorm':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none">
          <path d="M4 26L26 4" stroke="#E879F9" strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          <path d="M4 26L26 4" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M4 26L26 4" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M11 7L13 12L18 14L13 16L11 21L9 16L4 14L9 12L11 7Z" fill="#FEF08A" />
          <circle cx="25" cy="7" r="2.8" fill="#22D3EE" />
          <circle cx="24" cy="22" r="2.5" fill="#E879F9" />
        </svg>
      );
  }
}

export function ShopIcon({ id, className = 'w-6 h-6' }: { id: ShopUpgradeId; className?: string }) {
  switch (id) {
    case 'damage':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M12 2V6M12 18V22M2 12H6M18 12H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'maxHp':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <path
            d="M12 3L4.5 6.2V11.8C4.5 16.4 7.7 20.5 12 22C16.3 20.5 19.5 16.4 19.5 11.8V6.2L12 3Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M12 8.5V15.5M8.5 12H15.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'speed':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <path d="M4 13L11 5L10 11H20L12 19L13 13H4Z" fill="currentColor" />
        </svg>
      );
    case 'regen':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <path d="M12 20C12 20 4 14.5 4 9.5C4 6.5 6.2 4.5 8.8 4.5C10.5 4.5 11.6 5.4 12 6.4C12.4 5.4 13.5 4.5 15.2 4.5C17.8 4.5 20 6.5 20 9.5C20 14.5 12 20 12 20Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2" />
          <path d="M12 9V15M9 12H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'magnet':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <path d="M7 5V12C7 14.8 9.2 17 12 17C14.8 17 17 14.8 17 12V5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="5" y="3.5" width="4" height="3.5" rx="0.8" fill="currentColor" />
          <rect x="15" y="3.5" width="4" height="3.5" rx="0.8" fill="currentColor" />
        </svg>
      );
    case 'crit':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <path d="M12 2L14.8 8.8L22 9.5L16.5 14.2L18.2 21.5L12 17.6L5.8 21.5L7.5 14.2L2 9.5L9.2 8.8L12 2Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'greed':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <circle cx="10" cy="13" r="6" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />
          <circle cx="15" cy="9" r="5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.3" />
          <path d="M15 6.8V11.2M13.2 9H16.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'xpBoost':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none">
          <polygon
            points="12,2.5 19.5,12 12,21.5 4.5,12"
            fill="currentColor"
            fillOpacity="0.26"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="12,7 15.5,12 12,17 8.5,12" fill="#E9D5FF" />
          <path d="M19.5 5.5L20.5 7.5L22.5 8.5L20.5 9.5L19.5 11.5L18.5 9.5L16.5 8.5L18.5 7.5L19.5 5.5Z" fill="#FDE047" />
        </svg>
      );
  }
}

export function CoinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none">
      <circle cx="10" cy="10" r="8" fill="#FACC15" stroke="#B45309" strokeWidth="1.6" />
      <circle cx="10" cy="10" r="4.5" stroke="#FEF08A" strokeWidth="1.3" />
      <circle cx="10" cy="10" r="2" fill="#FFFBEB" />
    </svg>
  );
}

export function SoundIcon({ muted, className = 'w-5 h-5' }: { muted: boolean; className?: string }) {
  return muted ? (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.2" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.2" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function PauseIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <rect x="6" y="4" width="4.2" height="16" rx="1" />
      <rect x="13.8" y="4" width="4.2" height="16" rx="1" />
    </svg>
  );
}

export function SkullIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 2.5C6.4 2.5 3.5 5.2 3.5 8.5C3.5 10.6 4.7 12.5 6.5 13.5V16.5H13.5V13.5C15.3 12.5 16.5 10.6 16.5 8.5C16.5 5.2 13.6 2.5 10 2.5Z" />
      <circle cx="7.5" cy="9" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12.5" cy="9" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TrophyIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <path d="M6 3H14V8C14 10.5 12.2 12.2 10 12.2C7.8 12.2 6 10.5 6 8V3Z" />
      <path d="M6 5H3.5C3.5 7.5 4.5 9 6 9" />
      <path d="M14 5H16.5C16.5 7.5 15.5 9 14 9" />
      <path d="M10 12.2V16M7 16H13" strokeLinecap="round" />
    </svg>
  );
}
