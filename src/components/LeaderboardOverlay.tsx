import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AwardedSeasonMedal,
  COIN_MEDAL_THRESHOLDS,
  LeaderboardEntry,
  MEDAL_ORDER,
  MEDAL_TIERS,
  MedalTier,
  RankMode,
  fetchLeaderboard,
  formatSeasonCountdown,
  getBaseMedalForCoins,
  getBaseMedalForTime,
  getNextCoinMedalProgress,
  getNextMedalProgress,
  getSeasonInfo,
  getSeasonRankValues,
  getStoredSeasonMedal,
  pickHighestSingleMedal,
  recordSeasonCheckpoint,
  sanitizeDisplayName,
  signInWithGoogle,
  signOutPlayer,
  syncLeaderboardEntry,
} from '../firebase';
import { CoinIcon, TrophyIcon } from './GameIcons';

export function formatPlayTimeLong(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function formatCoinsCompact(coins: number): string {
  const n = Math.max(0, Math.floor(coins));
  return n.toLocaleString('pt-BR');
}

export function MedalBadgeIcon({
  tier,
  className = 'w-7 h-7',
}: {
  tier: MedalTier;
  className?: string;
}) {
  if (tier === 'campeao') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none" aria-label="Medalha Campeão">
        <path d="M5 13L11 16L9 24L3 19L5 13Z" fill="#EA580C" stroke="#FEF08A" strokeWidth="1.2" />
        <path d="M31 13L25 16L27 24L33 19L31 13Z" fill="#EA580C" stroke="#FEF08A" strokeWidth="1.2" />
        <polygon
          points="18,4 27,10 25,24 18,31 11,24 9,10"
          fill="#9A3412"
          stroke="#FDE68A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon points="18,8 23.5,12 22,22 18,27 14,22 12.5,12" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.3" />
        <polygon points="18,8 21,15 18,27 15,15" fill="#BAE6FD" fillOpacity="0.65" />
      </svg>
    );
  }
  if (tier === 'obsidia') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none" aria-label="Medalha Obsídia">
        <path d="M12 31L15 21H21L24 31L18 28L12 31Z" fill="#581C87" stroke="#C4B5FD" strokeWidth="1.2" />
        <polygon
          points="18,3 29,11 25,25 11,25 7,11"
          fill="#1E1B4B"
          stroke="#C4B5FD"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <polygon points="18,7.5 24,13 21.5,21.5 14.5,21.5 12,13" fill="#6D28D9" stroke="#F5D0FE" strokeWidth="1.2" />
        <circle cx="18" cy="15" r="2.8" fill="#E879F9" />
      </svg>
    );
  }
  if (tier === 'diamante') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none" aria-label="Medalha Diamante">
        <path d="M12 32L15.5 21H20.5L24 32L18 28.5L12 32Z" fill="#6D28D9" stroke="#DDD6FE" strokeWidth="1.1" />
        <polygon
          points="18,4 30,13 18,27 6,13"
          fill="#0284C7"
          stroke="#E0F2FE"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <polygon points="18,4 23.5,13 18,27 12.5,13" fill="#7DD3FC" fillOpacity="0.72" />
        <line x1="6" y1="13" x2="30" y2="13" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>
    );
  }
  if (tier === 'ouro') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none" aria-label="Medalha Ouro">
        <path d="M12 32L15 21H21L24 32L18 28.5L12 32Z" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.1" />
        <circle cx="18" cy="15" r="10.5" fill="#EAB308" stroke="#FEF08A" strokeWidth="2.2" />
        <circle cx="18" cy="15" r="7" fill="#FACC15" stroke="#B45309" strokeWidth="1.2" />
        <polygon
          points="18,9.5 19.7,13.2 23.7,13.6 20.6,16.2 21.5,20.2 18,18.1 14.5,20.2 15.4,16.2 12.3,13.6 16.3,13.2"
          fill="#FEF9C3"
          stroke="#A16207"
          strokeWidth="0.9"
        />
      </svg>
    );
  }
  if (tier === 'prata') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none" aria-label="Medalha Prata">
        <path d="M12 32L15 21H21L24 32L18 28.5L12 32Z" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.1" />
        <circle cx="18" cy="15" r="10.5" fill="#94A3B8" stroke="#F8FAFC" strokeWidth="2.2" />
        <circle cx="18" cy="15" r="7" fill="#CBD5E1" stroke="#475569" strokeWidth="1.2" />
        <polygon
          points="18,9.5 19.7,13.2 23.7,13.6 20.6,16.2 21.5,20.2 18,18.1 14.5,20.2 15.4,16.2 12.3,13.6 16.3,13.2"
          fill="#FFFFFF"
          stroke="#64748B"
          strokeWidth="0.9"
        />
      </svg>
    );
  }
  if (tier === 'bronze') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill="none" aria-label="Medalha Bronze">
        <path d="M12 32L15 21H21L24 32L18 28.5L12 32Z" fill="#16A34A" stroke="#86EFAC" strokeWidth="1.1" />
        <circle cx="18" cy="15" r="10.5" fill="#C2410C" stroke="#FED7AA" strokeWidth="2.2" />
        <circle cx="18" cy="15" r="7" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.2" />
        <polygon
          points="18,9.5 19.7,13.2 23.7,13.6 20.6,16.2 21.5,20.2 18,18.1 14.5,20.2 15.4,16.2 12.3,13.6 16.3,13.2"
          fill="#FFEDD5"
          stroke="#9A3412"
          strokeWidth="0.9"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-label="Sem Classificação">
      <path d="M12 32L15 21H21L24 32L18 28.5L12 32Z" fill="#334155" stroke="#64748B" strokeWidth="1.1" />
      <circle cx="18" cy="15" r="10" fill="#475569" stroke="#94A3B8" strokeWidth="2" />
      <circle cx="18" cy="15" r="6" fill="#334155" stroke="#64748B" strokeWidth="1.2" />
      <line x1="14" y1="15" x2="22" y2="15" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const TIER_STYLES: Record<
  MedalTier,
  {
    headerBg: string;
    sectionBg: string;
    borderTop: string;
    pillBg: string;
    rowBg: string;
    myRowBg: string;
  }
> = {
  campeao: {
    headerBg: 'from-[#6D28D9] via-[#9333EA] to-[#A855F7]',
    sectionBg: 'from-[#7E22CE] via-[#A855F7] to-[#D946EF]',
    borderTop: 'border-t-2 border-fuchsia-200/80',
    pillBg: 'bg-amber-400 text-[#2E1065] border-amber-200',
    rowBg: 'bg-[#3B0764]/45 border-fuchsia-200/25',
    myRowBg: 'bg-[#172554]/92 border-amber-300',
  },
  obsidia: {
    headerBg: 'from-[#1E1B4B] via-[#312E81] to-[#4C1D95]',
    sectionBg: 'from-[#1E1B4B] via-[#312E81] to-[#581C87]',
    borderTop: 'border-t-2 border-violet-300/70',
    pillBg: 'bg-[#4C1D95] text-violet-100 border-violet-300/70',
    rowBg: 'bg-[#0F0E2A]/60 border-violet-300/20',
    myRowBg: 'bg-[#172554]/95 border-amber-300',
  },
  diamante: {
    headerBg: 'from-[#0369A1] via-[#0EA5E9] to-[#38BDF8]',
    sectionBg: 'from-[#0284C7] via-[#0EA5E9] to-[#60A5FA]',
    borderTop: 'border-t-2 border-sky-200/90',
    pillBg: 'bg-[#0369A1]/85 text-sky-50 border-sky-100/80',
    rowBg: 'bg-[#0C4A6E]/48 border-sky-100/25',
    myRowBg: 'bg-[#0F294A]/95 border-amber-300',
  },
  ouro: {
    headerBg: 'from-[#B45309] via-[#EAB308] to-[#FACC15]',
    sectionBg: 'from-[#B45309] via-[#D97706] to-[#F59E0B]',
    borderTop: 'border-t-2 border-yellow-100/90',
    pillBg: 'bg-[#78350F]/80 text-yellow-100 border-yellow-200/80',
    rowBg: 'bg-[#78350F]/48 border-yellow-100/25',
    myRowBg: 'bg-[#0F294A]/95 border-amber-300',
  },
  prata: {
    headerBg: 'from-[#475569] via-[#64748B] to-[#94A3B8]',
    sectionBg: 'from-[#475569] via-[#64748B] to-[#94A3B8]',
    borderTop: 'border-t-2 border-slate-100/85',
    pillBg: 'bg-[#1E293B]/80 text-slate-100 border-slate-200/70',
    rowBg: 'bg-[#1E293B]/52 border-white/20',
    myRowBg: 'bg-[#0F294A]/95 border-amber-300',
  },
  bronze: {
    headerBg: 'from-[#9A3412] via-[#C2410C] to-[#EA580C]',
    sectionBg: 'from-[#9A3412] via-[#C2410C] to-[#F97316]',
    borderTop: 'border-t-2 border-orange-200/85',
    pillBg: 'bg-[#431407]/80 text-orange-100 border-orange-200/70',
    rowBg: 'bg-[#431407]/48 border-orange-100/20',
    myRowBg: 'bg-[#0F294A]/95 border-amber-300',
  },
  unranked: {
    headerBg: 'from-[#1E3A8A] via-[#1D4ED8] to-[#2563EB]',
    sectionBg: 'from-[#1E3A8A] via-[#2563EB] to-[#3B82F6]',
    borderTop: 'border-t-2 border-blue-200/80',
    pillBg: 'bg-[#0F2B6B]/85 text-blue-100 border-blue-200/75',
    rowBg: 'bg-[#0F2B6B]/55 border-blue-100/20',
    myRowBg: 'bg-[#0F294A]/95 border-amber-300',
  },
};

const PROFILE_AVATAR_KEY = 'neon_swarm_profile_avatar_v1';

type ShipThemeId = 'cyan' | 'gold' | 'crimson' | 'violet' | 'emerald';
type FrameColorId = 'amber' | 'cyan' | 'fuchsia' | 'emerald' | 'rose' | 'white';

interface ProfileAvatarConfig {
  kind: 'initial' | 'ship' | 'photo';
  shipTheme: ShipThemeId;
  frameColor: FrameColorId;
  photoDataUrl?: string;
}

const DEFAULT_AVATAR: ProfileAvatarConfig = {
  kind: 'ship',
  shipTheme: 'cyan',
  frameColor: 'amber',
};

const SHIP_THEMES: Record<
  ShipThemeId,
  { label: string; bg: string; hull: string; wing: string; accent: string; core: string }
> = {
  cyan: {
    label: 'Ciano',
    bg: 'from-[#061830] to-[#0C4A6E]',
    hull: '#0F294A',
    wing: '#22D3EE',
    accent: '#38BDF8',
    core: '#ECFEFF',
  },
  gold: {
    label: 'Ouro',
    bg: 'from-[#2E1065] to-[#78350F]',
    hull: '#451A03',
    wing: '#FACC15',
    accent: '#E879F9',
    core: '#FEF9C3',
  },
  crimson: {
    label: 'Rubi',
    bg: 'from-[#3B0718] to-[#881337]',
    hull: '#4C0519',
    wing: '#FB7185',
    accent: '#FDE047',
    core: '#FFF1F2',
  },
  violet: {
    label: 'Astral',
    bg: 'from-[#1E1B4B] to-[#581C87]',
    hull: '#2E1065',
    wing: '#C084FC',
    accent: '#38BDF8',
    core: '#F5D0FE',
  },
  emerald: {
    label: 'Plasma',
    bg: 'from-[#022C22] to-[#065F46]',
    hull: '#064E3B',
    wing: '#34D399',
    accent: '#67E8F9',
    core: '#ECFDF5',
  },
};

const FRAME_COLORS: Record<FrameColorId, { label: string; border: string; swatch: string }> = {
  amber: { label: 'Ouro', border: 'border-amber-300', swatch: '#FCD34D' },
  cyan: { label: 'Ciano', border: 'border-cyan-300', swatch: '#67E8F9' },
  fuchsia: { label: 'Neon', border: 'border-fuchsia-300', swatch: '#F0ABFC' },
  emerald: { label: 'Verde', border: 'border-emerald-300', swatch: '#6EE7B7' },
  rose: { label: 'Rubi', border: 'border-rose-300', swatch: '#FDA4AF' },
  white: { label: 'Branco', border: 'border-white', swatch: '#FFFFFF' },
};

function loadProfileAvatar(): ProfileAvatarConfig {
  try {
    const raw = window.localStorage.getItem(PROFILE_AVATAR_KEY);
    if (!raw) return DEFAULT_AVATAR;
    const parsed = JSON.parse(raw) as Partial<ProfileAvatarConfig>;
    const shipTheme: ShipThemeId =
      parsed.shipTheme && parsed.shipTheme in SHIP_THEMES ? parsed.shipTheme : 'cyan';
    const frameColor: FrameColorId =
      parsed.frameColor && parsed.frameColor in FRAME_COLORS ? parsed.frameColor : 'amber';
    const kind: ProfileAvatarConfig['kind'] =
      parsed.kind === 'photo' && typeof parsed.photoDataUrl === 'string' && parsed.photoDataUrl.startsWith('data:image/')
        ? 'photo'
        : parsed.kind === 'initial'
          ? 'initial'
          : 'ship';
    return {
      kind,
      shipTheme,
      frameColor,
      photoDataUrl:
        typeof parsed.photoDataUrl === 'string' && parsed.photoDataUrl.startsWith('data:image/')
          ? parsed.photoDataUrl
          : undefined,
    };
  } catch {
    return DEFAULT_AVATAR;
  }
}

function saveProfileAvatar(cfg: ProfileAvatarConfig): void {
  try {
    window.localStorage.setItem(PROFILE_AVATAR_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function StarfighterAvatarSvg({ theme }: { theme: ShipThemeId }) {
  const c = SHIP_THEMES[theme];
  return (
    <svg viewBox="0 0 40 40" className="w-full h-full p-0.5" fill="none" aria-label="Personagem">
      <g transform="rotate(-45 20 20)">
        {/* Thruster flame */}
        <polygon points="9,17 2,20 9,23" fill={c.accent} opacity="0.85" />
        {/* Main swept wings */}
        <polygon
          points="33,20 23,14 16,6 9,8 12,15 8,20 12,25 9,32 16,34 23,26"
          fill={c.hull}
          stroke={c.wing}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Inner armor */}
        <polygon points="27,20 18,14 13,20 18,26" fill={c.accent} opacity="0.35" />
        {/* Cockpit core */}
        <ellipse cx="19" cy="20" rx="4.5" ry="3.2" fill="#051526" stroke={c.accent} strokeWidth="1.2" />
        <polygon points="22,20 19,17.8 16.5,20 19,22.2" fill={c.core} />
      </g>
    </svg>
  );
}

const AVATAR_PALETTES = [
  'from-cyan-400 to-blue-600',
  'from-amber-400 to-orange-600',
  'from-fuchsia-400 to-purple-700',
  'from-emerald-400 to-teal-700',
  'from-rose-400 to-red-700',
  'from-indigo-400 to-violet-700',
];

function PilotAvatar({
  name,
  isMe,
  size = 'md',
  custom,
}: {
  name: string;
  isMe?: boolean;
  size?: 'sm' | 'md' | 'lg';
  custom?: ProfileAvatarConfig;
}) {
  const dim =
    size === 'lg' ? 'w-16 h-16 text-2xl' : size === 'sm' ? 'w-8 h-8 text-sm' : 'w-9 h-9 text-base';
  const borderCls =
    isMe && custom
      ? FRAME_COLORS[custom.frameColor].border
      : isMe
        ? 'border-amber-300'
        : 'border-white/75';

  if (isMe && custom?.kind === 'photo' && custom.photoDataUrl) {
    return (
      <div className={`${dim} rounded-lg overflow-hidden shrink-0 shadow-inner border-2 ${borderCls} bg-[#061224]`}>
        <img
          src={custom.photoDataUrl}
          alt={name}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (isMe && custom?.kind === 'ship') {
    const t = SHIP_THEMES[custom.shipTheme];
    return (
      <div
        className={`${dim} rounded-lg bg-gradient-to-br ${t.bg} flex items-center justify-center shrink-0 shadow-inner border-2 ${borderCls}`}
      >
        <StarfighterAvatarSvg theme={custom.shipTheme} />
      </div>
    );
  }

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_PALETTES.length;
  }
  const grad = AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
  const initial = (name.trim()[0] || 'P').toUpperCase();
  return (
    <div
      className={`${dim} rounded-lg bg-gradient-to-br ${grad} flex items-center justify-center font-display font-black text-white shrink-0 shadow-inner border-2 ${borderCls}`}
    >
      {initial}
    </div>
  );
}

interface LeaderboardOverlayProps {
  user: User | null;
  totalPlayTime: number;
  totalCoins: number;
  bestRunTime: number;
  bestWave: number;
  onSyncPlayTime: (customName?: string) => Promise<number | null>;
  onClose: () => void;
}

export function LeaderboardOverlay({
  user,
  totalPlayTime,
  totalCoins,
  bestRunTime,
  bestWave,
  onSyncPlayTime,
  onClose,
}: LeaderboardOverlayProps) {
  const [mode, setMode] = useState<RankMode>('time');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [season, setSeason] = useState(() => getSeasonInfo());
  const [earnedMedal, setEarnedMedal] = useState<AwardedSeasonMedal | null>(() =>
    getStoredSeasonMedal()
  );
  const [nickname, setNickname] = useState<string>(() => {
    try {
      return window.localStorage.getItem('neon_swarm_pilot_name') || user?.displayName || '';
    } catch {
      return user?.displayName || '';
    }
  });
  const [avatarCfg, setAvatarCfg] = useState<ProfileAvatarConfig>(() => loadProfileAvatar());
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  const updateAvatar = (next: ProfileAvatarConfig) => {
    setAvatarCfg(next);
    saveProfileAvatar(next);
  };

  const handlePhotoUpload = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Center-crop and compress to a compact 128x128 square JPEG for localStorage
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        updateAvatar({ ...avatarCfg, kind: 'photo', photoDataUrl: dataUrl });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = getSeasonInfo();
      setSeason((prev) => {
        if (next.seasonNumber > prev.seasonNumber) {
          void loadRank();
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadRank = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await fetchLeaderboard();
      setEntries(list);
    } catch {
      setErrorMsg('Não foi possível carregar o ranking agora.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!nickname && user?.displayName) {
      setNickname(sanitizeDisplayName(user.displayName));
    }
  }, [user, nickname]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      if (user) {
        try {
          await onSyncPlayTime(nickname || user.displayName || undefined);
        } catch {
          // Ignore sync failure during initial read
        }
      }
      if (active) await loadRank();
    };
    void init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setErrorMsg(null);
    try {
      const signed = await signInWithGoogle();
      if (signed) {
        const chosen = sanitizeDisplayName(nickname || signed.displayName || 'Piloto Neon');
        setNickname(chosen);
        try {
          window.localStorage.setItem('neon_swarm_pilot_name', chosen);
        } catch {
          // ignore
        }
        await syncLeaderboardEntry({
          displayName: chosen,
          totalPlayTime,
          totalCoins,
          bestRunTime,
          bestWave,
        });
        await loadRank();
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Falha ao entrar com Google. Tente novamente.';
      setErrorMsg(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveNameAndSync = async () => {
    if (!user) return;
    setSyncing(true);
    setErrorMsg(null);
    try {
      const safe = sanitizeDisplayName(nickname);
      setNickname(safe);
      try {
        window.localStorage.setItem('neon_swarm_pilot_name', safe);
      } catch {
        // ignore
      }
      await onSyncPlayTime(safe);
      await loadRank();
    } catch {
      setErrorMsg('Não foi possível salvar seu recorde agora.');
    } finally {
      setSyncing(false);
    }
  };

  const seasonalMy = getSeasonRankValues(season.seasonNumber, totalPlayTime, totalCoins);
  const displayEntries = entries.map((entry) => {
    if (user && entry.ownerId === user.uid) {
      return {
        ...entry,
        totalPlayTime: seasonalMy.rankPlayTime,
        totalCoins: seasonalMy.rankCoins,
      };
    }
    return entry;
  });

  // Re-rank displayed entries cleanly using seasonal values
  displayEntries.sort((a, b) =>
    b.totalPlayTime !== a.totalPlayTime ? b.totalPlayTime - a.totalPlayTime : b.totalCoins - a.totalCoins
  );
  displayEntries.forEach((item, idx) => {
    item.rank = idx + 1;
    item.medal =
      idx === 0 && item.totalPlayTime > 0
        ? 'campeao'
        : getBaseMedalForTime(item.totalPlayTime);
  });
  const sortedDisplayCoins = [...displayEntries].sort((a, b) =>
    b.totalCoins !== a.totalCoins ? b.totalCoins - a.totalCoins : b.totalPlayTime - a.totalPlayTime
  );
  sortedDisplayCoins.forEach((item, idx) => {
    item.coinRank = idx + 1;
    item.coinMedal =
      idx === 0 && item.totalCoins > 0
        ? 'campeao'
        : getBaseMedalForCoins(item.totalCoins);
  });

  const myEntry = user ? displayEntries.find((e) => e.ownerId === user.uid) ?? null : null;
  const effectiveMyTime = seasonalMy.rankPlayTime;
  const effectiveMyCoins = seasonalMy.rankCoins;
  const myTimeMedal: MedalTier = myEntry?.medal ?? getBaseMedalForTime(effectiveMyTime);
  const myCoinMedal: MedalTier = myEntry?.coinMedal ?? getBaseMedalForCoins(effectiveMyCoins);
  const mySingleProjectedMedal = pickHighestSingleMedal(myTimeMedal, myCoinMedal);
  const bestModeForMedal: RankMode =
    myCoinMedal === mySingleProjectedMedal && myTimeMedal !== mySingleProjectedMedal
      ? 'coins'
      : 'time';

  useEffect(() => {
    const claimed = recordSeasonCheckpoint(
      season.seasonNumber,
      mySingleProjectedMedal,
      bestModeForMedal
    );
    setEarnedMedal(claimed);
  }, [season.seasonNumber, mySingleProjectedMedal, bestModeForMedal]);

  const effectiveMyName = sanitizeDisplayName(
    nickname || myEntry?.displayName || user?.displayName || 'Você'
  );
  const activeMyMedal = mode === 'time' ? myTimeMedal : myCoinMedal;
  const activeMyRank = mode === 'time' ? myEntry?.rank : myEntry?.coinRank;
  const timeProgress = getNextMedalProgress(effectiveMyTime);
  const coinProgress = getNextCoinMedalProgress(effectiveMyCoins);

  // Group entries into ordered tier bands for the selected ranking mode
  const grouped: Record<MedalTier, LeaderboardEntry[]> = {
    campeao: [],
    obsidia: [],
    diamante: [],
    ouro: [],
    prata: [],
    bronze: [],
    unranked: [],
  };
  const sortedForMode =
    mode === 'time'
      ? displayEntries
      : [...displayEntries].sort((a, b) => a.coinRank - b.coinRank);

  for (const entry of sortedForMode) {
    const r = mode === 'time' ? entry.rank : entry.coinRank;
    const m = mode === 'time' ? entry.medal : entry.coinMedal;
    if (r === 1) {
      grouped.campeao.push(entry);
    } else {
      const fallback =
        mode === 'time'
          ? getBaseMedalForTime(entry.totalPlayTime)
          : getBaseMedalForCoins(entry.totalCoins);
      grouped[m === 'campeao' ? fallback : m].push(entry);
    }
  }

  return (
    <div className="absolute inset-0 bg-[#030712]/88 flex items-center justify-center p-2 sm:p-5">
      <div className="animate-modal-enter w-full max-w-2xl max-h-[95dvh] rounded-2xl bg-[#0B1D3B] border-2 border-sky-300/60 overflow-hidden flex flex-col shadow-2xl">
        {/* Top Run-inspired bright header with 7-day countdown */}
        <div className="bg-gradient-to-r from-[#0EA5E9] via-[#2563EB] to-[#3B82F6] px-4 py-3 border-b-2 border-sky-200/80 shrink-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {mode === 'time' ? (
                <TrophyIcon className="w-7 h-7 text-amber-300 drop-shadow shrink-0" />
              ) : (
                <CoinIcon className="w-7 h-7 text-amber-300 drop-shadow shrink-0" />
              )}
              <div className="min-w-0">
                <h2 className="font-display font-black text-xl sm:text-2xl text-white tracking-wide drop-shadow-[0_2px_0_rgba(12,35,74,0.85)] leading-none">
                  {mode === 'time' ? 'TOP TEMPO JOGADO' : 'TOP MAIS MOEDAS'}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0B2347]/85 border border-sky-200/50 text-[10px] font-num font-black text-white">
                    ⏱ TERMINA EM: <span className="text-amber-300">{formatSeasonCountdown(season.remainingMs)}</span>
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#3B0764]/80 border border-fuchsia-200/50 text-[10px] font-display font-extrabold text-fuchsia-100">
                    TEMP. #{season.seasonNumber} · 1 MEDALHA POR JOGADOR
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => void loadRank()}
              className="px-3 py-1.5 rounded-lg bg-[#0F294A]/90 border border-sky-200/70 text-[11px] font-display font-extrabold text-white hover:bg-[#173A69] transition-colors cursor-pointer shrink-0"
            >
              ATUALIZAR
            </button>
          </div>

          {/* 7-day rule & single earned medal indicator */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 bg-[#081A38]/75 border border-sky-200/30 rounded-lg px-2.5 py-1.5 text-[10px] sm:text-[11px] text-sky-100 font-bold">
            <span>
              Ao fim da temporada, <strong className="text-amber-300">tempo e moedas do rank zeram</strong> (suas moedas do Hangar ficam intactas!) e cada jogador recebe <strong className="text-amber-300">1 medalha</strong>.
            </span>
            {earnedMedal ? (
              <span className="inline-flex items-center gap-1 bg-amber-400/20 border border-amber-300/70 text-amber-200 rounded-md px-2 py-0.5 font-display font-black shrink-0">
                <MedalBadgeIcon tier={earnedMedal.medal} className="w-4 h-4" />
                GANHA T#{earnedMedal.seasonNumber}: {MEDAL_TIERS[earnedMedal.medal].name}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-slate-900/70 border border-sky-200/30 text-sky-200 rounded-md px-2 py-0.5 font-display font-bold shrink-0">
                EM DISPUTA: {MEDAL_TIERS[mySingleProjectedMedal].name}
              </span>
            )}
          </div>

          {/* Progress & Auth bar */}
          <div className="mt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            {mode === 'time' ? (
              timeProgress.next && timeProgress.next !== 'campeao' ? (
                <div className="flex-1 min-w-0 bg-[#0B2347]/70 border border-sky-200/35 rounded-lg px-2.5 py-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-sky-100 mb-1">
                    <span>
                      PRÓXIMA LIGA:{' '}
                      <strong style={{ color: MEDAL_TIERS[timeProgress.next].color }}>
                        {MEDAL_TIERS[timeProgress.next].name}
                      </strong>
                    </span>
                    <span className="font-num">faltam {formatPlayTimeLong(timeProgress.remainingSeconds)}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#041126] rounded-full overflow-hidden">
                    <div
                      className="h-full transition-[width] duration-200"
                      style={{
                        width: `${Math.min(100, Math.round(timeProgress.progress * 100))}%`,
                        backgroundColor: MEDAL_TIERS[timeProgress.next].color,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-w-0 bg-[#2E1065]/75 border border-amber-300/60 rounded-lg px-2.5 py-1.5 text-[11px] font-display font-extrabold text-amber-300 truncate">
                  {activeMyRank === 1
                    ? 'LIDERANDO COMO ÚNICO CAMPEÃO (#1)!'
                    : 'OBSÍDIA! DISPUTE O #1 CAMPEÃO ATÉ O FIM DOS 7 DIAS'}
                </div>
              )
            ) : coinProgress.next && coinProgress.next !== 'campeao' ? (
              <div className="flex-1 min-w-0 bg-[#0B2347]/70 border border-sky-200/35 rounded-lg px-2.5 py-1.5">
                <div className="flex justify-between text-[10px] font-bold text-sky-100 mb-1">
                  <span>
                    PRÓXIMA LIGA:{' '}
                    <strong style={{ color: MEDAL_TIERS[coinProgress.next].color }}>
                      {MEDAL_TIERS[coinProgress.next].name}
                    </strong>
                  </span>
                  <span className="font-num">faltam {formatCoinsCompact(coinProgress.remaining)} moedas</span>
                </div>
                <div className="w-full h-1.5 bg-[#041126] rounded-full overflow-hidden">
                  <div
                    className="h-full transition-[width] duration-200"
                    style={{
                      width: `${Math.min(100, Math.round(coinProgress.progress * 100))}%`,
                      backgroundColor: MEDAL_TIERS[coinProgress.next].color,
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 min-w-0 bg-[#2E1065]/75 border border-amber-300/60 rounded-lg px-2.5 py-1.5 text-[11px] font-display font-extrabold text-amber-300 truncate">
                {activeMyRank === 1
                  ? 'MAGNATA #1! ÚNICO CAMPEÃO DE MOEDAS!'
                  : 'OBSÍDIA! DISPUTE O #1 CAMPEÃO DE MOEDAS'}
              </div>
            )}

            {!user ? (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                disabled={authBusy}
                className="shrink-0 min-h-[40px] px-3.5 py-1.5 rounded-lg bg-amber-400 text-[#1C1003] font-display font-black text-xs border border-yellow-100 hover:bg-amber-300 transition-colors cursor-pointer touch-manipulation"
              >
                {authBusy ? 'ENTRANDO...' : 'ENTRAR COM GOOGLE'}
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="text"
                  value={nickname}
                  maxLength={32}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Seu apelido"
                  className="w-28 sm:w-32 px-2.5 py-1.5 rounded-lg bg-[#081934] border border-sky-200/50 text-xs font-bold text-white focus:outline-none focus:border-amber-300"
                />
                <button
                  onClick={() => void handleSaveNameAndSync()}
                  disabled={syncing}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-[#1C1003] font-display font-black text-[11px] border border-yellow-100 hover:bg-amber-300 transition-colors cursor-pointer"
                >
                  {syncing ? '...' : 'SALVAR'}
                </button>
                <button
                  onClick={() => void signOutPlayer()}
                  className="px-2 py-1.5 rounded-lg bg-[#0F294A] border border-sky-200/40 text-sky-100 text-[11px] font-bold hover:text-white cursor-pointer"
                >
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Pinned Current Player Bar */}
        <div className="bg-[#0B2242] border-b-2 border-amber-300/80 px-3 py-2 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setShowAvatarModal(true)}
              className="relative group cursor-pointer shrink-0"
              title="Decorar perfil com personagem ou foto da galeria"
            >
              <PilotAvatar name={effectiveMyName} isMe size="sm" custom={avatarCfg} />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-400 border border-[#0B2242] text-[9px] font-black text-[#1C1003] flex items-center justify-center group-hover:scale-110 transition-transform">
                ✎
              </span>
            </button>
            <div className="min-w-0 flex items-center gap-2">
              <span className="font-display font-black text-sm text-amber-300 truncate tracking-wide drop-shadow">
                {effectiveMyName}
              </span>
              <span title="Liga em disputa (entregue ao fim dos 7 dias)">
                <MedalBadgeIcon tier={activeMyMedal} className="w-6 h-6 shrink-0 opacity-90" />
              </span>
              <button
                onClick={() => setShowAvatarModal(true)}
                className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-sky-500/20 border border-sky-300/50 text-[10px] font-display font-extrabold text-sky-100 hover:bg-sky-500/35 cursor-pointer shrink-0"
              >
                DECORAR PERFIL
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeMyRank && (
              <span className="font-num font-black text-xs text-sky-300">#{activeMyRank}</span>
            )}
            <span className="font-num font-black text-sm sm:text-base text-white tracking-tight inline-flex items-center gap-1">
              {mode === 'coins' && <CoinIcon className="w-4 h-4 text-amber-300" />}
              {mode === 'time'
                ? formatPlayTimeLong(effectiveMyTime)
                : formatCoinsCompact(effectiveMyCoins)}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="mx-3 mt-2 text-xs font-bold text-rose-200 bg-rose-950/75 border border-rose-400/60 rounded-lg px-3 py-1.5 shrink-0">
            {errorMsg}
          </div>
        )}

        {/* Stacked Full-Width Colored Tier Sections */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="text-center py-12 font-display font-bold text-sm text-sky-200">
              Carregando ranking global...
            </div>
          ) : (
            <div className="flex flex-col">
              {MEDAL_ORDER.map((tier) => {
                const meta = MEDAL_TIERS[tier];
                const style = TIER_STYLES[tier];
                const list = grouped[tier];
                const thresholdText =
                  mode === 'time' ? meta.requirementLabel : COIN_MEDAL_THRESHOLDS[tier];

                return (
                  <section
                    key={tier}
                    className={`bg-gradient-to-b ${style.sectionBg} ${style.borderTop} pb-2.5`}
                  >
                    {/* Tier Header Strip */}
                    <div
                      className={`bg-gradient-to-r ${style.headerBg} px-3 py-2 flex items-center justify-between gap-2 border-b border-white/20`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MedalBadgeIcon tier={tier} className="w-8 h-8 shrink-0 drop-shadow" />
                        <span className="font-display font-black text-base sm:text-lg text-white tracking-wide drop-shadow-[0_2px_0_rgba(0,0,0,0.5)] truncate">
                          {meta.name}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-display font-black tracking-wide shrink-0 ${style.pillBg}`}
                      >
                        {thresholdText}
                      </span>
                    </div>

                    {/* Tier Player Rows */}
                    <div className="px-2.5 pt-2 flex flex-col gap-1.5">
                      {list.length === 0 ? (
                        <div className={`rounded-xl border px-3 py-2.5 text-center ${style.rowBg}`}>
                          <span className="font-display font-bold text-xs text-white/80">
                            {tier === 'campeao'
                              ? 'Trono vago — vença os 7 dias como #1 Campeão único!'
                              : 'Nenhum jogador nesta liga ainda'}
                          </span>
                        </div>
                      ) : (
                        list.map((entry) => {
                          const isMe = Boolean(user && entry.ownerId === user.uid);
                          const displayRank = mode === 'time' ? entry.rank : entry.coinRank;
                          const displayMedal = mode === 'time' ? entry.medal : entry.coinMedal;
                          return (
                            <div
                              key={entry.ownerId}
                              className={`rounded-xl border px-2.5 py-2 flex items-center justify-between gap-2 shadow-sm ${
                                isMe ? style.myRowBg : style.rowBg
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <PilotAvatar
                                  name={entry.displayName}
                                  isMe={isMe}
                                  custom={isMe ? avatarCfg : undefined}
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`font-display font-black text-sm sm:text-base truncate drop-shadow-[0_1px_0_rgba(0,0,0,0.65)] ${
                                        isMe ? 'text-amber-300' : 'text-white'
                                      }`}
                                    >
                                      {entry.displayName}
                                    </span>
                                    <MedalBadgeIcon tier={displayMedal} className="w-5 h-5 shrink-0 opacity-90" />
                                  </div>
                                  <div className="text-[10px] font-bold text-white/75 font-num">
                                    #{displayRank} · Onda {entry.bestWave}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="font-num font-black text-sm sm:text-base text-white drop-shadow-[0_1px_0_rgba(0,0,0,0.6)] inline-flex items-center gap-1">
                                  {mode === 'coins' && <CoinIcon className="w-4 h-4 text-amber-300" />}
                                  {mode === 'time'
                                    ? formatPlayTimeLong(entry.totalPlayTime)
                                    : formatCoinsCompact(entry.totalCoins)}
                                </span>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Switcher Tabs (Top Run / Amigos style!) + Close */}
        <div className="bg-[#0B2242] border-t-2 border-sky-300/50 px-2.5 py-2 flex items-center gap-2 shrink-0">
          <div className="flex-1 grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setMode('time')}
              className={`min-h-[42px] px-3 py-1.5 rounded-xl font-display font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                mode === 'time'
                  ? 'bg-gradient-to-b from-sky-400 to-blue-600 text-white border-sky-100 shadow-inner'
                  : 'bg-[#081730] text-sky-200/80 border-slate-700 hover:text-white'
              }`}
            >
              <TrophyIcon className="w-4 h-4 shrink-0" />
              <span>Tempo Jogado</span>
            </button>
            <button
              onClick={() => setMode('coins')}
              className={`min-h-[42px] px-3 py-1.5 rounded-xl font-display font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
                mode === 'coins'
                  ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1F1102] border-yellow-100 shadow-inner'
                  : 'bg-[#081730] text-amber-200/80 border-slate-700 hover:text-amber-100'
              }`}
            >
              <CoinIcon className="w-4 h-4 shrink-0" />
              <span>Mais Moedas</span>
            </button>
          </div>
          <button
            onClick={onClose}
            className="min-h-[42px] px-5 py-1.5 rounded-xl bg-rose-500 text-white font-display font-black text-xs sm:text-sm border border-rose-200 hover:bg-rose-400 transition-colors cursor-pointer shrink-0"
          >
            VOLTAR
          </button>
        </div>

        {/* Profile Avatar Decoration Modal */}
        {showAvatarModal && (
          <div className="absolute inset-0 bg-[#030712]/80 flex items-center justify-center p-4 z-20">
            <div className="animate-modal-enter w-full max-w-md rounded-2xl bg-[#0B1D3B] border-2 border-amber-300/70 p-4 sm:p-5 flex flex-col gap-4 shadow-2xl">
              <div className="flex items-center justify-between gap-2 border-b border-sky-200/20 pb-2.5">
                <h3 className="font-display font-black text-lg text-white">Decorar Perfil</h3>
                <button
                  onClick={() => setShowAvatarModal(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs font-bold hover:text-white cursor-pointer"
                >
                  Fechar
                </button>
              </div>

              {/* Preview + Editable Profile Name */}
              <div className="flex items-center gap-3.5 bg-[#08152B] border border-sky-200/25 rounded-xl p-3">
                <PilotAvatar
                  name={sanitizeDisplayName(nickname || user?.displayName || 'Você')}
                  isMe
                  size="lg"
                  custom={avatarCfg}
                />
                <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                  <label className="text-[10px] font-display font-extrabold tracking-wider text-sky-200">
                    NOME DO PERFIL
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    maxLength={32}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNickname(val);
                      try {
                        window.localStorage.setItem('neon_swarm_pilot_name', val);
                      } catch {
                        // ignore
                      }
                    }}
                    placeholder="Escreva seu nome"
                    className="w-full px-3 py-1.5 rounded-lg bg-[#050E1E] border border-sky-300/50 text-sm font-display font-black text-amber-300 placeholder:text-slate-500 focus:outline-none focus:border-amber-300"
                  />
                  <div className="text-[10px] text-sky-200/75">
                    {user
                      ? 'Ao tocar em PRONTO, seu nome é atualizado no ranking.'
                      : 'Salvo no dispositivo. Entre com Google para aparecer no ranking.'}
                  </div>
                </div>
              </div>

              {/* Protagonist Starfighter Themes */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-display font-extrabold tracking-wider text-sky-200">
                  NOSSO PERSONAGEM (NAVE)
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {(Object.keys(SHIP_THEMES) as ShipThemeId[]).map((tid) => {
                    const t = SHIP_THEMES[tid];
                    const active = avatarCfg.kind === 'ship' && avatarCfg.shipTheme === tid;
                    return (
                      <button
                        key={tid}
                        onClick={() => updateAvatar({ ...avatarCfg, kind: 'ship', shipTheme: tid })}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                          active
                            ? 'border-amber-300 bg-sky-500/20 scale-[1.03]'
                            : 'border-slate-700 bg-[#08152B] hover:border-sky-300/60'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-lg bg-gradient-to-br ${t.bg} flex items-center justify-center`}
                        >
                          <StarfighterAvatarSvg theme={tid} />
                        </div>
                        <span className="text-[9px] font-display font-bold text-slate-200">
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gallery Photo Upload + Initial */}
              <div className="grid grid-cols-2 gap-2">
                <label className="min-h-[42px] px-3 py-2 rounded-xl bg-gradient-to-b from-cyan-400 to-sky-500 text-[#04101B] font-display font-black text-xs border border-sky-100 flex items-center justify-center cursor-pointer hover:brightness-110 transition-all text-center">
                  FOTO DA GALERIA
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handlePhotoUpload(e.target.files?.[0] ?? null);
                      e.target.value = '';
                    }}
                  />
                </label>
                <button
                  onClick={() => updateAvatar({ ...avatarCfg, kind: 'initial' })}
                  className={`min-h-[42px] px-3 py-2 rounded-xl font-display font-black text-xs border cursor-pointer transition-all ${
                    avatarCfg.kind === 'initial'
                      ? 'bg-amber-400 text-[#1A1002] border-yellow-100'
                      : 'bg-[#08152B] text-slate-200 border-slate-700 hover:border-sky-300/60'
                  }`}
                >
                  LETRA INICIAL
                </button>
              </div>

              {/* Frame color */}
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-display font-extrabold tracking-wider text-sky-200">
                  COR DA BORDA
                </span>
                <div className="flex items-center gap-2">
                  {(Object.keys(FRAME_COLORS) as FrameColorId[]).map((fid) => {
                    const f = FRAME_COLORS[fid];
                    const active = avatarCfg.frameColor === fid;
                    return (
                      <button
                        key={fid}
                        onClick={() => updateAvatar({ ...avatarCfg, frameColor: fid })}
                        title={f.label}
                        className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                          active ? 'scale-115 border-white shadow-lg' : 'border-slate-600'
                        }`}
                        style={{ backgroundColor: f.swatch }}
                      />
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => {
                  const safe = sanitizeDisplayName(nickname || user?.displayName || 'Piloto Neon');
                  setNickname(safe);
                  try {
                    window.localStorage.setItem('neon_swarm_pilot_name', safe);
                  } catch {
                    // ignore
                  }
                  setShowAvatarModal(false);
                  if (user && safe !== myEntry?.displayName) {
                    void handleSaveNameAndSync();
                  }
                }}
                disabled={syncing}
                className="min-h-[42px] w-full rounded-xl bg-amber-400 text-[#1A1002] font-display font-black text-sm border border-yellow-100 hover:bg-amber-300 cursor-pointer"
              >
                {syncing ? 'SALVANDO...' : 'PRONTO'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
