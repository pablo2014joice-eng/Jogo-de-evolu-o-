import { ActiveRunSnapshot, BASE_UPGRADE_ORDER, SaveData, UpgradeId } from './types';

const STORAGE_KEY = 'neon_swarm_evolution_save_v1';
const ACTIVE_RUN_KEY = 'neon_swarm_active_run_v1';

const DEFAULT_SAVE: SaveData = {
  coins: 0,
  totalCoinsEarned: 0,
  bestTime: 0,
  bestKills: 0,
  totalPlayTime: 0,
  muted: false,
  upgrades: {
    damage: 0,
    maxHp: 0,
    speed: 0,
    regen: 0,
    magnet: 0,
    crit: 0,
    greed: 0,
    xpBoost: 0,
  },
};

export function loadSave(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const coins =
      typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)
        ? Math.max(0, Math.floor(parsed.coins))
        : 0;
    const totalCoinsEarned =
      typeof parsed.totalCoinsEarned === 'number' && Number.isFinite(parsed.totalCoinsEarned)
        ? Math.max(coins, Math.floor(parsed.totalCoinsEarned))
        : coins;
    return {
      coins,
      totalCoinsEarned,
      bestTime: typeof parsed.bestTime === 'number' && Number.isFinite(parsed.bestTime) ? Math.max(0, parsed.bestTime) : 0,
      bestKills: typeof parsed.bestKills === 'number' && Number.isFinite(parsed.bestKills) ? Math.max(0, Math.floor(parsed.bestKills)) : 0,
      totalPlayTime: typeof parsed.totalPlayTime === 'number' && Number.isFinite(parsed.totalPlayTime) ? Math.max(0, parsed.totalPlayTime) : 0,
      muted: Boolean(parsed.muted),
      upgrades: {
        damage: clampLevel(parsed.upgrades?.damage, 345),
        maxHp: clampLevel(parsed.upgrades?.maxHp, 345),
        speed: clampLevel(parsed.upgrades?.speed, 345),
        regen: clampLevel(parsed.upgrades?.regen, 345),
        magnet: clampLevel(parsed.upgrades?.magnet, 345),
        crit: clampLevel(parsed.upgrades?.crit, 345),
        greed: clampLevel(parsed.upgrades?.greed, 345),
        xpBoost: clampLevel(parsed.upgrades?.xpBoost, 345),
      },
    };
  } catch {
    return cloneDefault();
  }
}

export function persistSave(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or sandbox errors cleanly
  }
}

export function loadActiveRun(): ActiveRunSnapshot | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_RUN_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<ActiveRunSnapshot>;
    if (p.version !== 1 || !p.player || typeof p.wave !== 'number' || typeof p.time !== 'number') {
      return null;
    }
    const wave = Math.max(1, Math.floor(p.wave));
    const time = Math.max(0, p.time);
    if (!Number.isFinite(wave) || !Number.isFinite(time) || (wave <= 1 && time < 3)) {
      return null;
    }
    const safeUpgrades: Record<UpgradeId, number> = {
      multishot: 0,
      orbital: 0,
      chain: 0,
      haste: 0,
      magnet: 0,
      missile: 0,
      nova: 0,
      blade: 0,
      shield: 0,
      drone: 0,
      frost: 0,
      turret: 0,
      lightning: 0,
      saw: 0,
      blackhole: 0,
      flame: 0,
      meteor: 0,
      prism: 0,
      pulse: 0,
      shuriken: 0,
      laserRing: 0,
      homingArc: 0,
      nanoBees: 0,
      cometRain: 0,
      plasmaStorm: clampLevel(p.player.upgrades?.plasmaStorm, 1),
    };
    for (const id of BASE_UPGRADE_ORDER) {
      safeUpgrades[id] = clampLevel(p.player.upgrades?.[id], 15);
    }
    const maxHp = Math.max(100, Math.floor(Number.isFinite(p.player.maxHp) ? p.player.maxHp : 100));
    const hp = Math.max(1, Math.min(maxHp, Number.isFinite(p.player.hp) ? p.player.hp : maxHp));
    return {
      version: 1,
      savedAt: typeof p.savedAt === 'number' ? p.savedAt : Date.now(),
      autoResume: Boolean(p.autoResume),
      time,
      wave,
      waveTimer: typeof p.waveTimer === 'number' && Number.isFinite(p.waveTimer) ? Math.max(0, p.waveTimer) : 0,
      waveTargetRanged:
        typeof p.waveTargetRanged === 'number' && Number.isFinite(p.waveTargetRanged)
          ? Math.max(1, Math.floor(p.waveTargetRanged))
          : 5,
      waveRangedSpawned:
        typeof p.waveRangedSpawned === 'number' && Number.isFinite(p.waveRangedSpawned)
          ? Math.max(0, Math.floor(p.waveRangedSpawned))
          : 0,
      waveMiniBossSpawned: Boolean(p.waveMiniBossSpawned),
      isBossWave: Boolean(p.isBossWave),
      bossSpawnedForWave:
        typeof p.bossSpawnedForWave === 'number' && Number.isFinite(p.bossSpawnedForWave)
          ? Math.max(0, Math.floor(p.bossSpawnedForWave))
          : 0,
      activeWaveAbilityId: p.activeWaveAbilityId ?? null,
      bestWave:
        typeof p.bestWave === 'number' && Number.isFinite(p.bestWave)
          ? Math.max(wave, Math.floor(p.bestWave))
          : wave,
      kills: typeof p.kills === 'number' && Number.isFinite(p.kills) ? Math.max(0, Math.floor(p.kills)) : 0,
      runCoins:
        typeof p.runCoins === 'number' && Number.isFinite(p.runCoins) ? Math.max(0, Math.floor(p.runCoins)) : 0,
      bossesDefeated:
        typeof p.bossesDefeated === 'number' && Number.isFinite(p.bossesDefeated)
          ? Math.max(0, Math.floor(p.bossesDefeated))
          : 0,
      rerollCount:
        typeof p.rerollCount === 'number' && Number.isFinite(p.rerollCount)
          ? Math.max(0, Math.floor(p.rerollCount))
          : 0,
      combo: typeof p.combo === 'number' && Number.isFinite(p.combo) ? Math.max(0, Math.floor(p.combo)) : 0,
      comboTimer:
        typeof p.comboTimer === 'number' && Number.isFinite(p.comboTimer) ? Math.max(0, p.comboTimer) : 0,
      overdriveCharge:
        typeof p.overdriveCharge === 'number' && Number.isFinite(p.overdriveCharge)
          ? Math.max(0, Math.min(100, p.overdriveCharge))
          : 25,
      overdriveActive: Boolean(p.overdriveActive),
      overdriveTimer:
        typeof p.overdriveTimer === 'number' && Number.isFinite(p.overdriveTimer)
          ? Math.max(0, p.overdriveTimer)
          : 0,
      savedTimeAtRunStartBest:
        typeof p.savedTimeAtRunStartBest === 'number' && Number.isFinite(p.savedTimeAtRunStartBest)
          ? Math.max(0, p.savedTimeAtRunStartBest)
          : 0,
      player: {
        x: typeof p.player.x === 'number' && Number.isFinite(p.player.x) ? p.player.x : 0,
        y: typeof p.player.y === 'number' && Number.isFinite(p.player.y) ? p.player.y : 0,
        hp,
        maxHp,
        level:
          typeof p.player.level === 'number' && Number.isFinite(p.player.level)
            ? Math.max(1, Math.floor(p.player.level))
            : 1,
        xp: typeof p.player.xp === 'number' && Number.isFinite(p.player.xp) ? Math.max(0, p.player.xp) : 0,
        xpNext:
          typeof p.player.xpNext === 'number' && Number.isFinite(p.player.xpNext)
            ? Math.max(10, Math.floor(p.player.xpNext))
            : 36,
        shieldCharges: clampLevel(p.player.shieldCharges, 10),
        maxShieldCharges: clampLevel(p.player.maxShieldCharges, 10),
        upgrades: safeUpgrades,
        evolved: Boolean(p.player.evolved),
      },
    };
  } catch {
    return null;
  }
}

export function persistActiveRun(snapshot: ActiveRunSnapshot): void {
  try {
    window.localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearActiveRun(): void {
  try {
    window.localStorage.removeItem(ACTIVE_RUN_KEY);
  } catch {
    // Ignore storage errors cleanly
  }
}

function clampLevel(val: unknown, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(max, Math.floor(val)));
}

function cloneDefault(): SaveData {
  return {
    ...DEFAULT_SAVE,
    upgrades: { ...DEFAULT_SAVE.upgrades },
  };
}
