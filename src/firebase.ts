import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export type MedalTier =
  | 'campeao'
  | 'obsidia'
  | 'diamante'
  | 'ouro'
  | 'prata'
  | 'bronze'
  | 'unranked';

export interface MedalMeta {
  id: MedalTier;
  name: string;
  color: string;
  accent: string;
  minSeconds: number;
  requirementLabel: string;
}

export const MEDAL_TIERS: Record<MedalTier, MedalMeta> = {
  campeao: {
    id: 'campeao',
    name: 'CAMPEÃO',
    color: '#FDE047',
    accent: '#A855F7',
    minSeconds: 0,
    requirementLabel: '#1 ÚNICO',
  },
  obsidia: {
    id: 'obsidia',
    name: 'OBSÍDIA',
    color: '#C4B5FD',
    accent: '#1E1B4B',
    minSeconds: 7200, // 2h
    requirementLabel: '2H+ JOGADOS',
  },
  diamante: {
    id: 'diamante',
    name: 'DIAMANTE',
    color: '#7DD3FC',
    accent: '#E0F2FE',
    minSeconds: 3600, // 1h
    requirementLabel: '1H+ JOGADOS',
  },
  ouro: {
    id: 'ouro',
    name: 'OURO',
    color: '#FDE047',
    accent: '#FEF08A',
    minSeconds: 1800, // 30m
    requirementLabel: '30M+ JOGADOS',
  },
  prata: {
    id: 'prata',
    name: 'PRATA',
    color: '#E2E8F0',
    accent: '#F8FAFC',
    minSeconds: 600, // 10m
    requirementLabel: '10M+ JOGADOS',
  },
  bronze: {
    id: 'bronze',
    name: 'BRONZE',
    color: '#FDBA74',
    accent: '#FED7AA',
    minSeconds: 60, // 1m
    requirementLabel: '1M+ JOGADOS',
  },
  unranked: {
    id: 'unranked',
    name: 'SEM CLASSIFICAÇÃO',
    color: '#93C5FD',
    accent: '#64748B',
    minSeconds: 0,
    requirementLabel: 'SUBA COM 1M+',
  },
};

export const MEDAL_ORDER: MedalTier[] = [
  'campeao',
  'obsidia',
  'diamante',
  'ouro',
  'prata',
  'bronze',
  'unranked',
];

export function getBaseMedalForTime(totalSeconds: number): MedalTier {
  if (totalSeconds >= 7200) return 'obsidia';
  if (totalSeconds >= 3600) return 'diamante';
  if (totalSeconds >= 1800) return 'ouro';
  if (totalSeconds >= 600) return 'prata';
  if (totalSeconds >= 60) return 'bronze';
  return 'unranked';
}

export function getMedalForRank(rank: number, totalSeconds: number): MedalTier {
  // STRICTLY ONLY #1 can hold the Campeão medal!
  if (rank === 1) return 'campeao';
  return getBaseMedalForTime(totalSeconds);
}

export function getNextMedalProgress(totalSeconds: number): {
  current: MedalTier;
  next: MedalTier | null;
  progress: number;
  remainingSeconds: number;
} {
  const s = Math.max(0, totalSeconds);
  const current = getBaseMedalForTime(s);
  if (current === 'unranked') {
    return { current, next: 'bronze', progress: s / 60, remainingSeconds: Math.max(0, 60 - s) };
  }
  if (current === 'bronze') {
    return {
      current,
      next: 'prata',
      progress: (s - 60) / 540,
      remainingSeconds: Math.max(0, 600 - s),
    };
  }
  if (current === 'prata') {
    return {
      current,
      next: 'ouro',
      progress: (s - 600) / 1200,
      remainingSeconds: Math.max(0, 1800 - s),
    };
  }
  if (current === 'ouro') {
    return {
      current,
      next: 'diamante',
      progress: (s - 1800) / 1800,
      remainingSeconds: Math.max(0, 3600 - s),
    };
  }
  if (current === 'diamante') {
    return {
      current,
      next: 'obsidia',
      progress: (s - 3600) / 3600,
      remainingSeconds: Math.max(0, 7200 - s),
    };
  }
  return { current, next: 'campeao', progress: 1, remainingSeconds: 0 };
}

export type RankMode = 'time' | 'coins';

export const SEASON_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
// Monday UTC anchor for deterministic weekly 7-day seasons shared by all players
const SEASON_EPOCH_MS = Date.UTC(2026, 11, 28, 0, 0, 0);
const SEASON_CLAIM_KEY = 'neon_swarm_season_medal_v1';

export interface SeasonInfo {
  seasonNumber: number;
  startMs: number;
  endMs: number;
  remainingMs: number;
}

export function getSeasonInfo(nowMs = Date.now()): SeasonInfo {
  const elapsed = Math.max(0, nowMs - SEASON_EPOCH_MS);
  const seasonIndex = Math.floor(elapsed / SEASON_DURATION_MS);
  const startMs = SEASON_EPOCH_MS + seasonIndex * SEASON_DURATION_MS;
  const endMs = startMs + SEASON_DURATION_MS;
  return {
    seasonNumber: seasonIndex + 1,
    startMs,
    endMs,
    remainingMs: Math.max(0, endMs - nowMs),
  };
}

export function formatSeasonCountdown(remainingMs: number): string {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (days > 0) return `${days}D ${String(hours).padStart(2, '0')}H ${String(minutes).padStart(2, '0')}M`;
  return `${String(hours).padStart(2, '0')}H ${String(minutes).padStart(2, '0')}M ${String(seconds).padStart(2, '0')}S`;
}

export interface AwardedSeasonMedal {
  seasonNumber: number;
  medal: MedalTier;
  mode: RankMode;
  awardedAt: number;
}

const TIER_RANK_VALUE: Record<MedalTier, number> = {
  unranked: 0,
  bronze: 1,
  prata: 2,
  ouro: 3,
  diamante: 4,
  obsidia: 5,
  campeao: 6,
};

export function pickHighestSingleMedal(a: MedalTier, b: MedalTier): MedalTier {
  return TIER_RANK_VALUE[b] > TIER_RANK_VALUE[a] ? b : a;
}

export function getStoredSeasonMedal(): AwardedSeasonMedal | null {
  try {
    const raw = window.localStorage.getItem(SEASON_CLAIM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AwardedSeasonMedal>;
    if (typeof parsed.seasonNumber !== 'number' || !parsed.medal) return null;
    if (!(parsed.medal in TIER_RANK_VALUE)) return null;
    return {
      seasonNumber: parsed.seasonNumber,
      medal: parsed.medal,
      mode: parsed.mode === 'coins' ? 'coins' : 'time',
      awardedAt: typeof parsed.awardedAt === 'number' ? parsed.awardedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function recordSeasonCheckpoint(
  currentSeasonNumber: number,
  bestProjectedMedal: MedalTier,
  mode: RankMode
): AwardedSeasonMedal | null {
  try {
    const pendingKey = `${SEASON_CLAIM_KEY}_pending`;
    const prevRaw = window.localStorage.getItem(pendingKey);
    const prev = prevRaw
      ? (JSON.parse(prevRaw) as { seasonNumber: number; medal: MedalTier; mode: RankMode })
      : null;

    let claimed = getStoredSeasonMedal();
    // Season ended! Deliver EXACTLY 1 medal (the highest earned tier from the ended 7-day season).
    if (prev && prev.seasonNumber < currentSeasonNumber) {
      if (prev.medal !== 'unranked') {
        const awarded: AwardedSeasonMedal = {
          seasonNumber: prev.seasonNumber,
          medal: prev.medal,
          mode: prev.mode,
          awardedAt: Date.now(),
        };
        window.localStorage.setItem(SEASON_CLAIM_KEY, JSON.stringify(awarded));
        claimed = awarded;
      }
      window.localStorage.setItem(
        pendingKey,
        JSON.stringify({ seasonNumber: currentSeasonNumber, medal: bestProjectedMedal, mode })
      );
      return claimed;
    }

    const nextMedal =
      prev && prev.seasonNumber === currentSeasonNumber
        ? pickHighestSingleMedal(prev.medal, bestProjectedMedal)
        : bestProjectedMedal;
    const nextMode =
      prev && prev.seasonNumber === currentSeasonNumber && TIER_RANK_VALUE[prev.medal] >= TIER_RANK_VALUE[bestProjectedMedal]
        ? prev.mode
        : mode;
    window.localStorage.setItem(
      pendingKey,
      JSON.stringify({ seasonNumber: currentSeasonNumber, medal: nextMedal, mode: nextMode })
    );
    return claimed;
  } catch {
    return getStoredSeasonMedal();
  }
}

const SEASON_BASELINE_KEY = 'neon_swarm_rank_season_baseline_v1';

interface SeasonRankBaseline {
  seasonNumber: number;
  basePlayTime: number;
  baseCoins: number;
}

/**
 * Computes seasonal rank time and seasonal rank coins.
 * When the rank season rolls over, BOTH reset to 0 for the rank ONLY —
 * the player's actual Hangar coins (save.coins) are NEVER reduced or removed.
 */
export function getSeasonRankValues(
  currentSeasonNumber: number,
  lifetimePlayTime: number,
  lifetimeCoins: number
): { rankPlayTime: number; rankCoins: number; didReset: boolean } {
  const safeTime = Math.max(0, Math.floor(Number.isFinite(lifetimePlayTime) ? lifetimePlayTime : 0));
  const safeCoins = Math.max(0, Math.floor(Number.isFinite(lifetimeCoins) ? lifetimeCoins : 0));

  try {
    const raw = window.localStorage.getItem(SEASON_BASELINE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<SeasonRankBaseline>) : null;

    if (!parsed || typeof parsed.seasonNumber !== 'number') {
      const init: SeasonRankBaseline = {
        seasonNumber: currentSeasonNumber,
        basePlayTime: 0,
        baseCoins: 0,
      };
      window.localStorage.setItem(SEASON_BASELINE_KEY, JSON.stringify(init));
      return { rankPlayTime: safeTime, rankCoins: safeCoins, didReset: false };
    }

    if (parsed.seasonNumber < currentSeasonNumber) {
      // Rank season ended! Snapshot lifetime totals as baseline so rank resets cleanly to 0
      const resetBaseline: SeasonRankBaseline = {
        seasonNumber: currentSeasonNumber,
        basePlayTime: safeTime,
        baseCoins: safeCoins,
      };
      window.localStorage.setItem(SEASON_BASELINE_KEY, JSON.stringify(resetBaseline));
      return { rankPlayTime: 0, rankCoins: 0, didReset: true };
    }

    const baseTime =
      typeof parsed.basePlayTime === 'number' && Number.isFinite(parsed.basePlayTime)
        ? Math.max(0, Math.floor(parsed.basePlayTime))
        : 0;
    const baseCoins =
      typeof parsed.baseCoins === 'number' && Number.isFinite(parsed.baseCoins)
        ? Math.max(0, Math.floor(parsed.baseCoins))
        : 0;

    return {
      rankPlayTime: Math.max(0, safeTime - baseTime),
      rankCoins: Math.max(0, safeCoins - baseCoins),
      didReset: false,
    };
  } catch {
    return { rankPlayTime: safeTime, rankCoins: safeCoins, didReset: false };
  }
}

export const COIN_MEDAL_THRESHOLDS: Record<MedalTier, string> = {
  campeao: '#1 ÚNICO',
  obsidia: '500K+ MOEDAS',
  diamante: '150K+ MOEDAS',
  ouro: '50K+ MOEDAS',
  prata: '15K+ MOEDAS',
  bronze: '2K+ MOEDAS',
  unranked: 'SUBA COM 2K+',
};

export function getBaseMedalForCoins(totalCoins: number): MedalTier {
  if (totalCoins >= 500000) return 'obsidia';
  if (totalCoins >= 150000) return 'diamante';
  if (totalCoins >= 50000) return 'ouro';
  if (totalCoins >= 15000) return 'prata';
  if (totalCoins >= 2000) return 'bronze';
  return 'unranked';
}

export function getMedalForCoinRank(rank: number, totalCoins: number): MedalTier {
  if (rank === 1) return 'campeao';
  return getBaseMedalForCoins(totalCoins);
}

export function getNextCoinMedalProgress(totalCoins: number): {
  current: MedalTier;
  next: MedalTier | null;
  progress: number;
  remaining: number;
} {
  const c = Math.max(0, totalCoins);
  const current = getBaseMedalForCoins(c);
  if (current === 'unranked') {
    return { current, next: 'bronze', progress: c / 2000, remaining: Math.max(0, 2000 - c) };
  }
  if (current === 'bronze') {
    return { current, next: 'prata', progress: (c - 2000) / 13000, remaining: Math.max(0, 15000 - c) };
  }
  if (current === 'prata') {
    return { current, next: 'ouro', progress: (c - 15000) / 35000, remaining: Math.max(0, 50000 - c) };
  }
  if (current === 'ouro') {
    return { current, next: 'diamante', progress: (c - 50000) / 100000, remaining: Math.max(0, 150000 - c) };
  }
  if (current === 'diamante') {
    return { current, next: 'obsidia', progress: (c - 150000) / 350000, remaining: Math.max(0, 500000 - c) };
  }
  return { current, next: 'campeao', progress: 1, remaining: 0 };
}

export interface LeaderboardEntry {
  ownerId: string;
  displayName: string;
  totalPlayTime: number;
  totalCoins: number;
  bestRunTime: number;
  bestWave: number;
  rank: number;
  medal: MedalTier;
  coinRank: number;
  coinMedal: MedalTier;
}

export function subscribeToAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function resolveGoogleRedirect(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch (err) {
    console.warn('Google redirect sign-in error:', err);
    return null;
  }
}

function getAuthErrorMessage(code: string): string {
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domínio (${host}) não autorizado no login do Google. Adicione este domínio em Firebase Auth → Domínios autorizados.`;
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela de login do Google. Permita pop-ups para este site e tente novamente.';
    case 'auth/network-request-failed':
      return 'Sem conexão para entrar com Google. Verifique sua internet e tente novamente.';
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/popup-closed-by-user':
      return '';
    case 'auth/operation-not-allowed':
      return 'Login com Google não está ativado no projeto Firebase.';
    default:
      return code
        ? `Não foi possível entrar com Google (${code}). Tente novamente.`
        : 'Não foi possível entrar com Google. Tente novamente.';
  }
}

export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code ?? '')
        : '';

    const canRedirect =
      typeof window !== 'undefined' &&
      (code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/web-storage-unsupported');

    if (canRedirect) {
      let isTopLevel = false;
      try {
        isTopLevel = window.self === window.top;
      } catch {
        isTopLevel = false;
      }
      if (isTopLevel) {
        await signInWithRedirect(auth, googleProvider);
        return null;
      }
    }

    const message = getAuthErrorMessage(code);
    if (!message) return null;
    throw new Error(message);
  }
}

export async function signOutPlayer(): Promise<void> {
  await signOut(auth);
}

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw.replace(/[<>]/g, '').trim().slice(0, 32);
  return cleaned.length > 0 ? cleaned : 'Piloto Neon';
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      orderBy('totalPlayTime', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const season = getSeasonInfo();
    const list: LeaderboardEntry[] = snap.docs.map((d) => {
      const data = d.data();
      const rawUpdatedAt = data.updatedAt as { toMillis?: () => number } | undefined;
      const updatedMs =
        rawUpdatedAt && typeof rawUpdatedAt.toMillis === 'function'
          ? rawUpdatedAt.toMillis()
          : Date.now();
      const isFromPreviousSeason = updatedMs < season.startMs;

      const totalPlayTime = isFromPreviousSeason
        ? 0
        : typeof data.totalPlayTime === 'number' && Number.isFinite(data.totalPlayTime)
          ? Math.max(0, data.totalPlayTime)
          : 0;
      const totalCoins = isFromPreviousSeason
        ? 0
        : typeof data.totalCoins === 'number' && Number.isFinite(data.totalCoins)
          ? Math.max(0, Math.floor(data.totalCoins))
          : 0;

      return {
        ownerId: String(data.ownerId ?? d.id),
        displayName: sanitizeDisplayName(String(data.displayName ?? 'Piloto Neon')),
        totalPlayTime,
        totalCoins,
        bestRunTime:
          typeof data.bestRunTime === 'number' && Number.isFinite(data.bestRunTime)
            ? Math.max(0, data.bestRunTime)
            : 0,
        bestWave:
          typeof data.bestWave === 'number' && Number.isFinite(data.bestWave)
            ? Math.max(1, Math.floor(data.bestWave))
            : 1,
        rank: 1,
        medal: 'unranked',
        coinRank: 1,
        coinMedal: 'unranked',
      };
    });

    // Re-sort deterministically by active season time (with expired-season entries reset to 0)
    list.sort((a, b) =>
      b.totalPlayTime !== a.totalPlayTime ? b.totalPlayTime - a.totalPlayTime : b.totalCoins - a.totalCoins
    );
    list.forEach((item, idx) => {
      item.rank = idx + 1;
      item.medal = getMedalForRank(idx + 1, item.totalPlayTime);
    });

    // Compute coin rankings deterministically for the active season
    const sortedByCoins = [...list].sort((a, b) =>
      b.totalCoins !== a.totalCoins ? b.totalCoins - a.totalCoins : b.totalPlayTime - a.totalPlayTime
    );
    sortedByCoins.forEach((item, idx) => {
      item.coinRank = idx + 1;
      item.coinMedal = getMedalForCoinRank(idx + 1, item.totalCoins);
    });

    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function syncLeaderboardEntry(params: {
  displayName?: string;
  totalPlayTime: number;
  totalCoins: number;
  bestRunTime: number;
  bestWave: number;
}): Promise<{ syncedPlayTime: number; syncedCoins: number } | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return null;

  const docPath = `leaderboard/${user.uid}`;
  const ref = doc(db, 'leaderboard', user.uid);
  const safeName = sanitizeDisplayName(params.displayName || user.displayName || 'Piloto Neon');
  const clampedRunTime = Math.max(0, Math.min(86400, Math.floor(params.bestRunTime)));
  const clampedWave = Math.max(1, Math.min(10000, Math.floor(params.bestWave)));
  const clampedCoins = Math.max(0, Math.min(1000000000000, Math.floor(params.totalCoins)));

  let currentOp: OperationType = OperationType.GET;
  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      currentOp = OperationType.CREATE;
      const initialTime = Math.max(0, Math.min(7200, Math.floor(params.totalPlayTime)));
      await setDoc(ref, {
        ownerId: user.uid,
        displayName: safeName,
        totalPlayTime: initialTime,
        totalCoins: clampedCoins,
        bestRunTime: clampedRunTime,
        bestWave: clampedWave,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { syncedPlayTime: initialTime, syncedCoins: clampedCoins };
    }

    const existing = existingSnap.data();
    const prevTime =
      typeof existing.totalPlayTime === 'number' && Number.isFinite(existing.totalPlayTime)
        ? existing.totalPlayTime
        : 0;
    const prevCoins =
      typeof existing.totalCoins === 'number' && Number.isFinite(existing.totalCoins)
        ? Math.floor(existing.totalCoins)
        : 0;
    const prevBestRun =
      typeof existing.bestRunTime === 'number' && Number.isFinite(existing.bestRunTime)
        ? existing.bestRunTime
        : 0;
    const prevWave =
      typeof existing.bestWave === 'number' && Number.isFinite(existing.bestWave)
        ? existing.bestWave
        : 1;

    const targetTime = Math.min(
      prevTime + 7200,
      Math.max(prevTime, Math.floor(params.totalPlayTime))
    );
    const targetCoins = Math.max(prevCoins, clampedCoins);
    const nextBestRun = Math.max(prevBestRun, clampedRunTime);
    const nextWave = Math.max(prevWave, clampedWave);
    const prevName = String(existing.displayName ?? '');

    // Skip no-op write to preserve Firestore quota
    if (
      targetTime === prevTime &&
      targetCoins === prevCoins &&
      'totalCoins' in existing &&
      nextBestRun === prevBestRun &&
      nextWave === prevWave &&
      safeName === prevName
    ) {
      return { syncedPlayTime: prevTime, syncedCoins: prevCoins };
    }

    currentOp = OperationType.UPDATE;
    await updateDoc(ref, {
      displayName: safeName,
      totalPlayTime: targetTime,
      totalCoins: targetCoins,
      bestRunTime: nextBestRun,
      bestWave: nextWave,
      updatedAt: serverTimestamp(),
    });
    return { syncedPlayTime: targetTime, syncedCoins: targetCoins };
  } catch (error) {
    handleFirestoreError(error, currentOp, docPath);
  }
}
