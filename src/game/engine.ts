import { SoundEngine } from './audio';
import { renderGame } from './renderer';
import { clearActiveRun, loadActiveRun, loadSave, persistActiveRun, persistSave } from './storage';
import {
  ActivePower,
  ActiveRunSnapshot,
  BASE_UPGRADE_ORDER,
  BlackHoleEntity,
  BladeEntity,
  BossArchetype,
  BulletEntity,
  ChainArc,
  EnemyEntity,
  EnemyHazardWell,
  FloatingText,
  GamePhase,
  GridRipple,
  HealTether,
  HudSnapshot,
  JoystickState,
  LaserBeam,
  LightningPillar,
  LootCrate,
  MeteorStrike,
  MiniBossArchetype,
  MissileEntity,
  Particle,
  PickupEntity,
  PlayerState,
  SaveData,
  Shockwave,
  SHOP_UPGRADES,
  ShopUpgradeId,
  TelegraphZone,
  TurretEntity,
  UPGRADE_DEFS,
  UpgradeChoice,
  UpgradeId,
  WAVE_ABILITIES,
  WaveAbilityDef,
  getShopBulkCost,
} from './types';

const ARENA_SIZE = 2400;
const HALF_ARENA = ARENA_SIZE * 0.5;
const WAVE_DURATION = 22; // Seconds per normal wave (Wave 5 boss arrives at ~88s!)
const BOSS_WAVE_STEP = 5; // Boss appears ONLY on waves 5, 10, 15, ...
const BOSS_NAMES = [
  'VALQUÍRIA ÔMEGA',
  'LEVIATÃ DO VAZIO',
  'COLOSSO TERMÔNICO',
  'SOBERANO SOLAR',
  'SERAFIM DE CRISTAL',
  'IMPERATRIZ NEBULA',
  'CRONOS, SENHOR DO TEMPO',
  'ECLIPSE PRIMORDIAL',
  'LEVIATÃ CÓSMICO',
  'SERAFIM DO CAOS',
  'IMPERADOR QUÂNTICO',
  'DEVASTADOR ÔMEGA',
  'VALQUÍRIA ASTRAL',
  'LORDE DE OBSIDIANA',
  'SUPERNOVA REX',
  'IMPERADOR CELESTIAL',
  'TITÃ DO VAZIO',
  'INFERNOX SUPREMO',
  'GLACIAL REX',
  'COROA ÔMEGA',
  'IMPERATRIZ SOLAR',
  'LEVIATÃ ABISSAL',
  'TITÃ DA TEMPESTADE',
  'XOGUM ESCARLATE',
  'SERAFIM DE CRISTAL II',
  'SENHOR DE FERRO',
  'FEITICEIRA NEBULA',
  'MONARCA GÉLIDO',
  'DEUS DO CAOS',
  'NÚCLEO ETERNO',
];
const BOSS_ARCHETYPES: BossArchetype[] = [
  'omega',
  'vortex',
  'titan',
  'hypercore',
  'prism',
  'nebula',
  'chronos',
  'eclipse',
  'leviathan',
  'seraph',
  'cyberking',
  'apocalypse',
  'valkyrie',
  'obsidianlord',
  'supernova',
  'celestial',
  'voidtitan',
  'infernox',
  'glacialrex',
  'omegacrown',
  'solarempress',
  'abyssleviathan',
  'stormtitan',
  'crimsonshogun',
  'crystalseraph',
  'ironoverlord',
  'nebulawitch',
  'frostmonarch',
  'chaosgod',
  'eternitycore',
];
const BOSS_COLORS: Record<BossArchetype, { primary: string; core: string }> = {
  omega: { primary: '#F43F5E', core: '#FACC15' },
  vortex: { primary: '#A855F7', core: '#38BDF8' },
  titan: { primary: '#F97316', core: '#FEF08A' },
  hypercore: { primary: '#EAB308', core: '#FFFFFF' },
  prism: { primary: '#22D3EE', core: '#E879F9' },
  nebula: { primary: '#C026D3', core: '#38BDF8' },
  chronos: { primary: '#F59E0B', core: '#2DD4BF' },
  eclipse: { primary: '#F59E0B', core: '#111827' },
  leviathan: { primary: '#14B8A6', core: '#99F6E4' },
  seraph: { primary: '#FB7185', core: '#FFF1F2' },
  cyberking: { primary: '#84CC16', core: '#22D3EE' },
  apocalypse: { primary: '#EA580C', core: '#FEF08A' },
  valkyrie: { primary: '#38BDF8', core: '#F8FAFC' },
  obsidianlord: { primary: '#9333EA', core: '#F43F5E' },
  supernova: { primary: '#FACC15', core: '#FB7185' },
  celestial: { primary: '#FDE047', core: '#FFFFFF' },
  voidtitan: { primary: '#7C3AED', core: '#E879F9' },
  infernox: { primary: '#EF4444', core: '#FACC15' },
  glacialrex: { primary: '#22D3EE', core: '#ECFEFF' },
  omegacrown: { primary: '#F472B6', core: '#38BDF8' },
  solarempress: { primary: '#FB923C', core: '#FEF08A' },
  abyssleviathan: { primary: '#3B82F6', core: '#22D3EE' },
  stormtitan: { primary: '#EAB308', core: '#38BDF8' },
  crimsonshogun: { primary: '#DC2626', core: '#FECACA' },
  crystalseraph: { primary: '#67E8F9', core: '#F5D0FE' },
  ironoverlord: { primary: '#94A3B8', core: '#F97316' },
  nebulawitch: { primary: '#D946EF', core: '#A78BFA' },
  frostmonarch: { primary: '#0EA5E9', core: '#E0F2FE' },
  chaosgod: { primary: '#F43F5E', core: '#A855F7' },
  eternitycore: { primary: '#FDE047', core: '#22D3EE' },
};
const MINIBOSS_ARCHETYPES: MiniBossArchetype[] = [
  'executor',
  'tesla',
  'colossus',
  'mirage',
  'inferno',
  'frostlord',
  'phantomking',
  'juggernautx',
  'vortexmini',
  'crimsonduke',
  'stormwarden',
  'astralknight',
  'solarexec',
  'abysswarden',
  'neonsamura',
  'cryoarchon',
  'thunderlord',
  'bloodreaper',
  'starforge',
  'voidmatriarch',
  'ironbehemoth',
  'plasmaphoenix',
  'frostvalkyrie',
  'stormshaman',
  'prismqueen',
  'cyberphantom',
  'chaosjester',
];
const MINIBOSS_META: Record<MiniBossArchetype, { name: string; primary: string; core: string }> = {
  executor: { name: 'CEIFADOR RUBRO', primary: '#F43F5E', core: '#FECDD3' },
  tesla: { name: 'TEMPESTADE VOLTAICA', primary: '#22D3EE', core: '#E0F2FE' },
  colossus: { name: 'BASTIÃO SÍSMICO', primary: '#F59E0B', core: '#FEF08A' },
  mirage: { name: 'ESPECTRO MIRAGEM', primary: '#10B981', core: '#D1FAE5' },
  inferno: { name: 'ARAUTO INFERNAL', primary: '#F97316', core: '#FEF08A' },
  frostlord: { name: 'MONARCA GLACIAL', primary: '#38BDF8', core: '#ECFEFF' },
  phantomking: { name: 'ESPECTRO DO ABISMO', primary: '#8B5CF6', core: '#EDE9FE' },
  juggernautx: { name: 'TITÃ BLINDADO', primary: '#FBBF24', core: '#FFFBEB' },
  vortexmini: { name: 'ORBE GRAVITACIONAL', primary: '#E879F9', core: '#FAE8FF' },
  crimsonduke: { name: 'DUQUE ESCARLATE', primary: '#E11D48', core: '#FFE4E6' },
  stormwarden: { name: 'GUARDIÃO DA TEMPESTADE', primary: '#10B981', core: '#67E8F9' },
  astralknight: { name: 'CAVALEIRO ASTRAL', primary: '#FBBF24', core: '#60A5FA' },
  solarexec: { name: 'EXECUTOR SOLAR', primary: '#F59E0B', core: '#FEF08A' },
  abysswarden: { name: 'GUARDIÃO ABISSAL', primary: '#6366F1', core: '#C7D2FE' },
  neonsamura: { name: 'SAMURAI NEON', primary: '#EC4899', core: '#FBCFE8' },
  cryoarchon: { name: 'ARCONTE GLACIAL', primary: '#67E8F9', core: '#ECFEFF' },
  thunderlord: { name: 'LORDE TROVÃO', primary: '#FDE047', core: '#E0F2FE' },
  bloodreaper: { name: 'CEIFADOR DE SANGUE', primary: '#BE123C', core: '#FDA4AF' },
  starforge: { name: 'FORJA ESTELAR', primary: '#F59E0B', core: '#FEF9C3' },
  voidmatriarch: { name: 'MATRIARCA DO VAZIO', primary: '#7E22CE', core: '#E9D5FF' },
  ironbehemoth: { name: 'BEEMOTE DE FERRO', primary: '#94A3B8', core: '#FDE047' },
  plasmaphoenix: { name: 'FÊNIX DE PLASMA', primary: '#FB7185', core: '#FDE047' },
  frostvalkyrie: { name: 'VALQUÍRIA GÉLIDA', primary: '#38BDF8', core: '#E0F2FE' },
  stormshaman: { name: 'XAMÃ DA TORMENTA', primary: '#2DD4BF', core: '#CCFBF1' },
  prismqueen: { name: 'RAINHA PRISMA', primary: '#E879F9', core: '#22D3EE' },
  cyberphantom: { name: 'FANTASMA CIBER', primary: '#84CC16', core: '#ECFCCB' },
  chaosjester: { name: 'BOBO DO CAOS', primary: '#F43F5E', core: '#38BDF8' },
};

function getWaveRangedTarget(wave: number): number {
  if (wave <= 1) return 5;
  if (wave === 2) return 15;
  if (wave === 3) return 25;
  return 35;
}

function isRangedAttacker(kind: EnemyEntity['kind']): boolean {
  return (
    kind === 'shooter' ||
    kind === 'sniper' ||
    kind === 'mortar' ||
    kind === 'twin' ||
    kind === 'laserdrone' ||
    kind === 'phantom' ||
    kind === 'juggernaut' ||
    kind === 'flamer' ||
    kind === 'magnetron' ||
    kind === 'artillery' ||
    kind === 'cryomancer' ||
    kind === 'voidwalker' ||
    kind === 'pulsar' ||
    kind === 'railgunner' ||
    kind === 'tempest' ||
    kind === 'plasmawitch' ||
    kind === 'necromancer' ||
    kind === 'solarflare' ||
    kind === 'frostbite' ||
    kind === 'gravityorb' ||
    kind === 'voltstriker' ||
    kind === 'acidspitter' ||
    kind === 'miragearcher' ||
    kind === 'starweaver' ||
    kind === 'chronoarcher' ||
    kind === 'pyroknight' ||
    kind === 'voidoracle' ||
    kind === 'crystalviper' ||
    kind === 'ionwarden' ||
    kind === 'photonlancer' ||
    kind === 'venomhydra' ||
    kind === 'quakebeetle' ||
    kind === 'astralwisp' ||
    kind === 'obsidianfang'
  );
}

const MAX_ENEMIES = 105;
const MAX_ENEMIES_BOSS = 42;
const MAX_PARTICLES = 420;
const MAX_FLOATING_TEXTS = 95;

export class NeonSwarmEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private sound: SoundEngine;
  private save: SaveData;

  private rafId = 0;
  private lastTs = 0;
  private hudTimer = 0;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  private phase: GamePhase = 'title';
  private previousPhaseBeforeShop: GamePhase = 'title';

  private time = 0;
  private ambientTime = 0;
  private playTimeSaveAccum = 0;
  private bestWave = 1;
  private wave = 1;
  private waveTimer = 0;
  private waveTargetRanged = 5;
  private waveRangedSpawned = 0;
  private waveMiniBossSpawned = false;
  private isBossWave = false;
  private bossSpawnedForWave = 0;
  private activeWaveAbility: WaveAbilityDef | null = null;
  private waveAlert: { wave: number; ability: WaveAbilityDef | null; isBossWave: boolean } | null = null;
  private waveAlertTimer = 0;

  private hitstopTimer = 0;
  private shakeMag = 0;
  private hitVignette = 0;

  private camX = 0;
  private camY = 0;

  private nextId = 1;
  private spawnTimer = 0;
  private bossesDefeated = 0;
  private kills = 0;
  private runCoins = 0;
  private rerollCount = 0;
  private newRecord = false;
  private bossAlert: string | null = null;
  private bossAlertTimer = 0;
  private evolutionAlert: string | null = null;
  private evolutionAlertTimer = 0;
  private pendingChestChoices = false;
  private pendingClearEnemyHazards = false;
  private isBonusCoinsOnly = false;
  private bonusCoinsAmount = 0;
  private choiceSource: 'levelup' | 'chest' = 'levelup';
  private choices: UpgradeChoice[] = [];

  private player: PlayerState;
  private enemies: EnemyEntity[] = [];
  private bullets: BulletEntity[] = [];
  private missiles: MissileEntity[] = [];
  private blades: BladeEntity[] = [];
  private turrets: TurretEntity[] = [];
  private pillars: LightningPillar[] = [];
  private blackHoles: BlackHoleEntity[] = [];
  private healTethers: HealTether[] = [];
  private crates: LootCrate[] = [];
  private hazardWells: EnemyHazardWell[] = [];
  private meteors: MeteorStrike[] = [];
  private crateSpawnTimer = 11;
  private miniBossSpawnTimer = 16;
  private pickups: PickupEntity[] = [];
  private telegraphs: TelegraphZone[] = [];
  private chains: ChainArc[] = [];
  private lasers: LaserBeam[] = [];
  private particles: Particle[] = [];
  private shockwaves: Shockwave[] = [];
  private floatingTexts: FloatingText[] = [];
  private ripples: GridRipple[] = [];

  private combo = 0;
  private comboTimer = 0;
  private overdriveCharge = 0;
  private overdriveActive = false;
  private overdriveTimer = 0;

  private keys = new Set<string>();
  private joystick: JoystickState = {
    active: false,
    pointerId: null,
    originX: 0,
    originY: 0,
    currentX: 0,
    currentY: 0,
    dx: 0,
    dy: 0,
  };

  private plasmaSoundTimer = 0;
  private demoSpawnTimer = 0;
  private savedTimeAtRunStartBest = 0;
  private savedRunCheckpoint: ActiveRunSnapshot | null = null;
  private runSaveAccum = 0;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snap: HudSnapshot) => void) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D context unavailable');
    this.ctx = context;
    this.onHudUpdate = onHudUpdate;

    this.save = loadSave();
    this.sound = new SoundEngine(this.save.muted);
    this.player = this.createPlayer();
    this.savedRunCheckpoint = loadActiveRun();

    this.handleResize();
    if (this.savedRunCheckpoint?.autoResume) {
      this.applyActiveRunSnapshot(this.savedRunCheckpoint, 'paused');
    } else {
      this.seedTitleDemo();
    }
    this.bindEvents();
    this.emitHud();
    this.lastTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public destroy(): void {
    this.persistCurrentStateIfActive(true);
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    window.removeEventListener('beforeunload', this.handlePageUnload);
    window.removeEventListener('pagehide', this.handlePageUnload);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }

  private createPlayer(): PlayerState {
    const dmgLv = this.save.upgrades.damage;
    const hpLv = this.save.upgrades.maxHp;
    const spdLv = this.save.upgrades.speed;
    const maxHp = 100 + hpLv * 25;
    return {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      aimAngle: -Math.PI * 0.5,
      moveAngle: -Math.PI * 0.5,
      radius: 16,
      hp: maxHp,
      maxHp,
      baseDamage: 19 * (1 + dmgLv * 0.12),
      baseSpeed: 270 * (1 + spdLv * 0.02),
      fireCooldown: 0,
      chainCooldown: 0,
      missileCooldown: 0,
      novaCooldown: 0,
      bladeCooldown: 0,
      droneCooldown: 0,
      frostCooldown: 0,
      turretCooldown: 0,
      lightningCooldown: 0,
      sawCooldown: 0,
      blackholeCooldown: 0,
      flameCooldown: 0,
      meteorCooldown: 0,
      prismCooldown: 0,
      pulseCooldown: 0,
      shurikenCooldown: 0,
      laserRingCooldown: 0,
      homingArcCooldown: 0,
      nanoBeesCooldown: 0,
      cometRainCooldown: 0,
      sawAngle: 0,
      droneAngle: 0,
      shieldCharges: 0,
      maxShieldCharges: 0,
      shieldRegenTimer: 0,
      invulnTimer: 0,
      hitFlash: 0,
      recoil: 0,
      orbitalAngle: 0,
      trail: [],
      muzzleFlash: 0,
      plasmaTargetAngles: [],
      plasmaActiveTimer: 0,
      level: 1,
      xp: 0,
      xpNext: 36,
      upgrades: {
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
        plasmaStorm: 0,
      },
      evolved: false,
      regenAccum: 0,
    };
  }

  private seedTitleDemo(): void {
    this.enemies = [];
    this.bullets = [];
    this.missiles = [];
    this.blades = [];
    this.turrets = [];
    this.pillars = [];
    this.blackHoles = [];
    this.healTethers = [];
    this.crates = [];
    this.hazardWells = [];
    this.meteors = [];
    this.pickups = [];
    this.telegraphs = [];
    this.chains = [];
    this.lasers = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.ripples = [];
    this.combo = 0;
    this.comboTimer = 0;
    this.overdriveCharge = 0;
    this.overdriveActive = false;
    this.overdriveTimer = 0;
    this.pendingClearEnemyHazards = false;
    this.activeWaveAbility = null;
    this.player = this.createPlayer();
    this.player.upgrades.orbital = 2;
    this.player.upgrades.drone = 1;
    this.player.upgrades.saw = 1;
    this.player.upgrades.multishot = 1;
    this.camX = 0;
    this.camY = 0;
    const demoKinds: EnemyEntity['kind'][] = [
      'striker',
      'swarm',
      'dasher',
      'twin',
      'splitter',
      'tank',
      'sniper',
      'laserdrone',
      'medic',
      'vortex',
      'phantom',
      'juggernaut',
    ];
    for (let i = 0; i < 14; i++) {
      this.spawnEnemy(demoKinds[i % demoKinds.length], 320 + Math.random() * 240);
    }
  }

  public startGame(): void {
    this.sound.unlock();
    this.sound.playClick();

    this.enemies = [];
    this.bullets = [];
    this.missiles = [];
    this.blades = [];
    this.turrets = [];
    this.pillars = [];
    this.blackHoles = [];
    this.healTethers = [];
    this.crates = [];
    this.hazardWells = [];
    this.meteors = [];
    this.crateSpawnTimer = 10;
    this.miniBossSpawnTimer = 14 + Math.random() * 6;
    this.pickups = [];
    this.telegraphs = [];
    this.chains = [];
    this.lasers = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.ripples = [];

    this.player = this.createPlayer();
    this.time = 0;
    this.wave = 1;
    this.waveTimer = 0;
    this.waveTargetRanged = getWaveRangedTarget(1);
    this.waveRangedSpawned = 0;
    this.waveMiniBossSpawned = false;
    this.isBossWave = false;
    this.bossSpawnedForWave = 0;
    this.activeWaveAbility = null;
    this.waveAlert = null;
    this.waveAlertTimer = 0;

    this.combo = 0;
    this.comboTimer = 0;
    this.overdriveCharge = 25;
    this.overdriveActive = false;
    this.overdriveTimer = 0;

    this.spawnTimer = 0.25;
    this.bossesDefeated = 0;
    this.kills = 0;
    this.runCoins = 0;
    this.rerollCount = 0;
    this.newRecord = false;
    this.savedTimeAtRunStartBest = this.save.bestTime;
    this.bossAlert = null;
    this.bossAlertTimer = 0;
    this.evolutionAlert = null;
    this.evolutionAlertTimer = 0;
    this.pendingChestChoices = false;
    this.pendingClearEnemyHazards = false;
    this.isBonusCoinsOnly = false;
    this.bonusCoinsAmount = 0;
    this.choices = [];
    this.hitstopTimer = 0;
    this.shakeMag = 0;
    this.hitVignette = 0;
    this.camX = 0;
    this.camY = 0;
    this.keys.clear();
    this.resetJoystick();

    // Opening wave 1: light friendly swarm, zero shooters!
    for (let i = 0; i < 6; i++) {
      this.spawnEnemy(i % 3 === 0 ? 'swarm' : 'striker', 340 + Math.random() * 140);
    }
    this.addRipple(0, 0, 320, '#22D3EE', 0.6);
    this.addShockwave(0, 0, 130, '#22D3EE', 0.45, 4);

    this.phase = 'playing';
    this.runSaveAccum = 0;
    clearActiveRun();
    this.savedRunCheckpoint = null;
    this.persistCurrentStateIfActive(true);
    this.emitHud();
  }

  public continueSavedRun(): void {
    if (!this.savedRunCheckpoint) {
      this.startGame();
      return;
    }
    this.sound.unlock();
    this.sound.playClick();
    this.applyActiveRunSnapshot(this.savedRunCheckpoint, 'playing');
    this.lastTs = performance.now();
    this.emitHud();
  }

  private buildActiveRunSnapshot(autoResume: boolean): ActiveRunSnapshot {
    return {
      version: 1,
      savedAt: Date.now(),
      autoResume,
      time: this.time,
      wave: this.wave,
      waveTimer: this.waveTimer,
      waveTargetRanged: this.waveTargetRanged,
      waveRangedSpawned: 0,
      waveMiniBossSpawned: this.waveMiniBossSpawned,
      isBossWave: this.isBossWave,
      bossSpawnedForWave: this.isBossWave ? 0 : this.bossSpawnedForWave,
      activeWaveAbilityId: this.activeWaveAbility?.id ?? null,
      bestWave: Math.max(this.bestWave, this.wave),
      kills: this.kills,
      runCoins: this.runCoins,
      bossesDefeated: this.bossesDefeated,
      rerollCount: this.rerollCount,
      combo: this.combo,
      comboTimer: this.comboTimer,
      overdriveCharge: this.overdriveCharge,
      overdriveActive: this.overdriveActive,
      overdriveTimer: this.overdriveTimer,
      savedTimeAtRunStartBest: this.savedTimeAtRunStartBest,
      player: {
        x: this.player.x,
        y: this.player.y,
        hp: this.player.hp,
        maxHp: this.player.maxHp,
        level: this.player.level,
        xp: this.player.xp,
        xpNext: this.player.xpNext,
        shieldCharges: this.player.shieldCharges,
        maxShieldCharges: this.player.maxShieldCharges,
        upgrades: { ...this.player.upgrades },
        evolved: this.player.evolved,
      },
    };
  }

  private persistCurrentStateIfActive(autoResume: boolean): void {
    persistSave(this.save);
    if (this.phase === 'playing' || this.phase === 'levelup' || this.phase === 'paused') {
      const snap = this.buildActiveRunSnapshot(autoResume);
      this.savedRunCheckpoint = snap;
      persistActiveRun(snap);
    }
  }

  private applyActiveRunSnapshot(snap: ActiveRunSnapshot, targetPhase: 'playing' | 'paused'): void {
    this.enemies = [];
    this.bullets = [];
    this.missiles = [];
    this.blades = [];
    this.turrets = [];
    this.pillars = [];
    this.blackHoles = [];
    this.healTethers = [];
    this.crates = [];
    this.hazardWells = [];
    this.meteors = [];
    this.pickups = [];
    this.telegraphs = [];
    this.chains = [];
    this.lasers = [];
    this.particles = [];
    this.shockwaves = [];
    this.floatingTexts = [];
    this.ripples = [];

    this.player = this.createPlayer();
    const shopMaxHp = 100 + this.save.upgrades.maxHp * 25;
    this.player.x = this.clampArenaCoord(snap.player.x, 80);
    this.player.y = this.clampArenaCoord(snap.player.y, 80);
    this.player.maxHp = Math.max(shopMaxHp, snap.player.maxHp);
    this.player.hp = Math.max(1, Math.min(this.player.maxHp, snap.player.hp));
    this.player.level = snap.player.level;
    this.player.xp = snap.player.xp;
    this.player.xpNext = snap.player.xpNext;
    this.player.upgrades = { ...snap.player.upgrades };
    this.player.evolved = snap.player.evolved;
    this.player.maxShieldCharges = snap.player.maxShieldCharges;
    this.player.shieldCharges = Math.min(snap.player.maxShieldCharges, snap.player.shieldCharges);
    this.player.invulnTimer = 2.0;

    this.time = snap.time;
    this.wave = snap.wave;
    this.waveTimer = snap.waveTimer;
    this.waveTargetRanged = Math.max(getWaveRangedTarget(snap.wave), snap.waveTargetRanged);
    this.waveRangedSpawned = 0;
    this.waveMiniBossSpawned = snap.waveMiniBossSpawned;
    this.isBossWave = snap.wave % BOSS_WAVE_STEP === 0;
    this.bossSpawnedForWave = 0;
    this.activeWaveAbility = snap.activeWaveAbilityId
      ? WAVE_ABILITIES.find((w) => w.id === snap.activeWaveAbilityId) ?? null
      : null;
    this.waveAlert = null;
    this.waveAlertTimer = 0;
    this.bestWave = Math.max(this.bestWave, snap.bestWave, snap.wave);
    this.kills = snap.kills;
    this.runCoins = snap.runCoins;
    this.bossesDefeated = snap.bossesDefeated;
    this.rerollCount = snap.rerollCount;
    this.combo = snap.combo;
    this.comboTimer = snap.comboTimer;
    this.overdriveCharge = snap.overdriveCharge;
    this.overdriveActive = snap.overdriveActive;
    this.overdriveTimer = snap.overdriveTimer;
    this.savedTimeAtRunStartBest = Math.max(this.save.bestTime, snap.savedTimeAtRunStartBest);

    this.spawnTimer = 0.55;
    this.crateSpawnTimer = 10;
    this.miniBossSpawnTimer = 10;
    this.pendingChestChoices = false;
    this.pendingClearEnemyHazards = false;
    this.isBonusCoinsOnly = false;
    this.bonusCoinsAmount = 0;
    this.choices = [];
    this.bossAlert = null;
    this.bossAlertTimer = 0;
    this.evolutionAlert = null;
    this.evolutionAlertTimer = 0;
    this.hitstopTimer = 0;
    this.shakeMag = 0;
    this.hitVignette = 0;
    this.camX = this.player.x;
    this.camY = this.player.y;
    this.keys.clear();
    this.resetJoystick();

    if (this.isBossWave) {
      this.bossSpawnedForWave = this.wave;
      this.waveRangedSpawned += 1;
      this.spawnBoss();
    }

    this.phase = targetPhase;
    const updatedSnap = this.buildActiveRunSnapshot(true);
    this.savedRunCheckpoint = updatedSnap;
    persistActiveRun(updatedSnap);
  }

  public openShop(from?: GamePhase): void {
    this.sound.unlock();
    this.sound.playClick();
    this.previousPhaseBeforeShop = from ?? (this.phase === 'gameover' ? 'gameover' : 'title');
    this.phase = 'shop';
    this.emitHud();
  }

  public closeShop(): void {
    this.sound.unlock();
    this.sound.playClick();
    if (this.previousPhaseBeforeShop === 'gameover') {
      this.phase = 'gameover';
    } else {
      this.phase = 'title';
      if (this.enemies.length < 4) this.seedTitleDemo();
    }
    this.emitHud();
  }

  public returnToTitle(): void {
    this.sound.unlock();
    this.sound.playClick();
    // Preserve run progress on Title screen as a resumable checkpoint!
    this.persistCurrentStateIfActive(false);
    this.keys.clear();
    this.resetJoystick();
    this.seedTitleDemo();
    this.phase = 'title';
    this.emitHud();
  }

  public mergeCloudPlayTime(cloudSeconds: number, cloudCoins?: number): void {
    let changed = false;
    if (Number.isFinite(cloudSeconds) && cloudSeconds > this.save.totalPlayTime) {
      this.save.totalPlayTime = cloudSeconds;
      changed = true;
    }
    if (
      typeof cloudCoins === 'number' &&
      Number.isFinite(cloudCoins) &&
      cloudCoins > this.save.totalCoinsEarned
    ) {
      this.save.totalCoinsEarned = Math.floor(cloudCoins);
      changed = true;
    }
    if (changed) {
      persistSave(this.save);
      this.emitHud();
    }
  }

  public getRankStats(): {
    totalPlayTime: number;
    totalCoins: number;
    bestRunTime: number;
    bestWave: number;
  } {
    return {
      totalPlayTime: Math.max(0, Math.floor(this.save.totalPlayTime)),
      totalCoins: Math.max(0, Math.floor(this.save.totalCoinsEarned)),
      bestRunTime: Math.max(0, Math.floor(this.save.bestTime)),
      bestWave: Math.max(1, this.bestWave, this.wave),
    };
  }

  public togglePause(): void {
    this.sound.unlock();
    if (this.phase === 'playing') {
      this.sound.playClick();
      this.persistCurrentStateIfActive(true);
      this.phase = 'paused';
      this.keys.clear();
      this.resetJoystick();
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.sound.playClick();
      this.phase = 'playing';
      this.lastTs = performance.now();
      this.persistCurrentStateIfActive(true);
      this.emitHud();
    }
  }

  public toggleMute(): void {
    const muted = this.sound.toggleMute();
    this.save.muted = muted;
    persistSave(this.save);
    this.emitHud();
  }

  public activateOverdrive(): void {
    this.sound.unlock();
    if (this.phase !== 'playing' || this.overdriveActive || this.overdriveCharge < 100) return;

    const p = this.player;
    this.overdriveCharge = 0;
    this.overdriveActive = true;
    this.overdriveTimer = 5.5;
    p.invulnTimer = Math.max(p.invulnTimer, 0.8);

    this.sound.playOverdrive();
    this.shakeMag = Math.max(this.shakeMag, 16);
    this.hitstopTimer = 0.055;
    this.addShockwave(p.x, p.y, 410, '#FACC15', 0.72, 9);
    this.addShockwave(p.x, p.y, 260, '#E879F9', 0.56, 6);
    this.addRipple(p.x, p.y, 600, '#FACC15', 1.0);
    this.addFloatingText(p.x, p.y - 34, 'MODO FÚRIA!', '#FDE047', 20, true);

    // Convert nearby enemy bullets into golden coins!
    const greed = this.getGreedMult();
    let converted = 0;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      if (!b.fromEnemy) continue;
      if (Math.hypot(b.x - p.x, b.y - p.y) <= 440) {
        converted += 1;
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: 2,
          x: b.x,
          y: b.y,
          vx: (Math.random() - 0.5) * 90,
          vy: (Math.random() - 0.5) * 90,
          value: Math.round(4 * greed),
          radius: 7.5,
          color: '#FDE047',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: true,
          life: 40,
        });
        this.addParticle(b.x, b.y, 0, 0, 8, '#FACC15', 0.25, 'spark');
        this.bullets.splice(i, 1);
      }
    }
    if (converted > 0) {
      this.addFloatingText(p.x, p.y - 56, `${converted} BALAS → MOEDAS`, '#FACC15', 14, true);
    }

    // Blast damage + knockback to nearby enemies
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (e.hp > 0 && d < 320 + e.radius) {
        this.damageEnemy(e, p.baseDamage * 2.2 * this.getDamageMult(), '#FDE047', true, false);
        if (e.kind !== 'boss' && d > 0) {
          e.x = this.clampArenaCoord(e.x + ((e.x - p.x) / d) * 60, e.radius + 10);
          e.y = this.clampArenaCoord(e.y + ((e.y - p.y) / d) * 60, e.radius + 10);
        }
      }
    }
    this.emitHud();
  }

  public buyShopUpgrade(id: ShopUpgradeId, amount = 1): boolean {
    this.sound.unlock();
    const def = SHOP_UPGRADES.find((u) => u.id === id);
    if (!def) return false;
    const current = this.save.upgrades[id];
    if (current >= def.maxLevel) {
      this.sound.playShopDeny();
      return false;
    }
    const { count, totalCost } = getShopBulkCost(def, current, amount);
    if (count <= 0 || this.save.coins < totalCost) {
      this.sound.playShopDeny();
      return false;
    }
    this.save.coins -= totalCost;
    this.save.upgrades[id] = current + count;
    persistSave(this.save);
    this.sound.playShopBuy();
    this.emitHud();
    return true;
  }

  public selectUpgrade(id: UpgradeId): void {
    this.sound.unlock();
    if (this.phase !== 'levelup') return;

    if (id === 'plasmaStorm') {
      this.player.upgrades.plasmaStorm = 1;
      this.player.evolved = true;
      this.sound.playEvolution();
      this.evolutionAlert = 'TEMPESTADE DE PLASMA ATIVADA';
      this.evolutionAlertTimer = 2.8;
      this.addShockwave(this.player.x, this.player.y, 260, '#FACC15', 0.65, 7);
      this.addShockwave(this.player.x, this.player.y, 180, '#E879F9', 0.5, 5);
      this.addRipple(this.player.x, this.player.y, 440, '#FACC15', 0.8);
      this.shakeMag = Math.max(this.shakeMag, 12);
    } else {
      const def = UPGRADE_DEFS[id];
      const next = Math.min(def.maxLevel, this.player.upgrades[id] + 1);
      this.player.upgrades[id] = next;
      this.sound.playClick();
      this.addShockwave(this.player.x, this.player.y, 125, def.color, 0.4, 3.5);
      this.addRipple(this.player.x, this.player.y, 240, def.color, 0.45);

      if (id === 'magnet') {
        const healAmt = 15;
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + healAmt);
        this.addFloatingText(this.player.x, this.player.y - 24, `+${healAmt}`, '#34D399', 15, false);
      } else if (id === 'shield') {
        this.player.maxShieldCharges = next >= 5 ? 3 : next >= 3 ? 2 : 1;
        this.player.shieldCharges = this.player.maxShieldCharges;
        this.player.shieldRegenTimer = 0;
      }
    }

    this.choices = [];
    this.isBonusCoinsOnly = false;
    this.bonusCoinsAmount = 0;

    if (this.pendingChestChoices) {
      this.pendingChestChoices = false;
      this.openUpgradeSelection('chest');
      return;
    }

    this.phase = 'playing';
    this.lastTs = performance.now();
    this.persistCurrentStateIfActive(true);
    this.emitHud();
  }

  public closeBonusCoinModal(): void {
    this.sound.unlock();
    this.sound.playClick();
    this.isBonusCoinsOnly = false;
    this.bonusCoinsAmount = 0;
    this.choices = [];
    this.phase = 'playing';
    this.lastTs = performance.now();
    this.emitHud();
  }

  public getRerollCost(): number {
    if (this.rerollCount <= 0) return 0;
    return Math.min(1000000000, Math.pow(2, this.rerollCount - 1));
  }

  public skipUpgrade(): void {
    this.sound.unlock();
    if (this.phase !== 'levelup') return;
    this.sound.playClick();
    this.choices = [];
    this.isBonusCoinsOnly = false;
    this.bonusCoinsAmount = 0;

    if (this.pendingChestChoices) {
      this.pendingChestChoices = false;
      this.openUpgradeSelection('chest');
      return;
    }

    this.phase = 'playing';
    this.lastTs = performance.now();
    this.emitHud();
  }

  public rerollUpgrades(): boolean {
    this.sound.unlock();
    if (this.phase !== 'levelup' || this.isBonusCoinsOnly) return false;
    const cost = this.getRerollCost();
    if (cost > 0 && this.save.coins < cost) {
      this.sound.playShopDeny();
      return false;
    }
    if (cost > 0) {
      this.save.coins -= cost;
      persistSave(this.save);
      this.sound.playShopBuy();
    } else {
      this.sound.playClick();
    }
    this.rerollCount += 1;

    const prevIds = new Set(this.choices.map((c) => c.id));
    this.populateChoices(prevIds);
    this.emitHud();
    return true;
  }

  // Wave progression & random Wave Ability system
  private advanceWave(): void {
    this.wave += 1;
    this.waveTimer = 0;
    this.waveTargetRanged = getWaveRangedTarget(this.wave);
    this.waveRangedSpawned = 0;
    this.waveMiniBossSpawned = false;
    this.isBossWave = this.wave % BOSS_WAVE_STEP === 0;

    // Pick a random wave ability modifier every single wave!
    const pool = WAVE_ABILITIES.filter((w) => w.id !== this.activeWaveAbility?.id);
    const chosen = pool[Math.floor(Math.random() * pool.length)] ?? WAVE_ABILITIES[0];
    this.activeWaveAbility = chosen;

    if (chosen.id === 'nanorepair') {
      const heal = 30;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
      this.player.shieldCharges = this.player.maxShieldCharges;
      this.addFloatingText(this.player.x, this.player.y - 26, `+${heal} HP`, '#34D399', 16, true);
    }

    this.waveAlert = {
      wave: this.wave,
      ability: chosen,
      isBossWave: this.isBossWave,
    };
    this.waveAlertTimer = 3.2;

    this.addOverdriveCharge(30);
    this.addRipple(this.player.x, this.player.y, 460, chosen.color, 0.8);
    this.addShockwave(this.player.x, this.player.y, 200, chosen.color, 0.55, 4.5);

    if (this.isBossWave && this.bossSpawnedForWave !== this.wave) {
      // STRICTLY Wave 5, 10, 15, ... — and strictly 1 Boss (counts as 1 of the wave total)!
      this.bossSpawnedForWave = this.wave;
      this.waveRangedSpawned += 1;
      this.spawnBoss();
    } else {
      this.sound.playLevelUp();
    }
    this.persistCurrentStateIfActive(true);
    this.emitHud();
  }

  private getWaveProgressState(): {
    aliveRanged: number;
    pendingRanged: number;
    remainingRanged: number;
    killedRanged: number;
    totalRanged: number;
    hasMiniBoss: boolean;
  } {
    const aliveTotal = this.enemies.length;
    let hasMiniBoss = false;
    for (const e of this.enemies) {
      if (e.kind === 'miniboss') hasMiniBoss = true;
    }
    const totalRanged = Math.max(1, this.waveTargetRanged);
    const pendingRanged = Math.max(0, totalRanged - this.waveRangedSpawned);
    const remainingRanged = aliveTotal + pendingRanged;
    const killedRanged = Math.max(0, Math.min(totalRanged, totalRanged - remainingRanged));
    return {
      aliveRanged: aliveTotal,
      pendingRanged,
      remainingRanged,
      killedRanged,
      totalRanged,
      hasMiniBoss,
    };
  }

  // Events
  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    window.addEventListener('beforeunload', this.handlePageUnload);
    window.addEventListener('pagehide', this.handlePageUnload);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  private handlePageUnload = (): void => {
    this.persistCurrentStateIfActive(true);
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.persistCurrentStateIfActive(true);
    }
  };

  private handleResize = (): void => {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    this.width = Math.max(320, w);
    this.height = Math.max(240, h);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }
    if (e.repeat) return;

    if ((this.phase === 'title' || this.phase === 'gameover') && (code === 'Enter' || code === 'Space')) {
      this.startGame();
      return;
    }

    if ((code === 'Escape' || code === 'KeyP') && (this.phase === 'playing' || this.phase === 'paused')) {
      this.togglePause();
      return;
    }

    if (this.phase === 'shop' && code === 'Escape') {
      this.closeShop();
      return;
    }

    if (this.phase === 'levelup') {
      if (this.isBonusCoinsOnly && (code === 'Enter' || code === 'Space')) {
        this.closeBonusCoinModal();
        return;
      }
      if (code === 'Digit1' && this.choices[0]) this.selectUpgrade(this.choices[0].id);
      else if (code === 'Digit2' && this.choices[1]) this.selectUpgrade(this.choices[1].id);
      else if (code === 'Digit3' && this.choices[2]) this.selectUpgrade(this.choices[2].id);
      return;
    }

    if (this.phase === 'playing' && (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight')) {
      this.activateOverdrive();
      return;
    }

    this.keys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleBlur = (): void => {
    this.keys.clear();
    this.resetJoystick();
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.sound.unlock();
    if (this.phase !== 'playing' || this.joystick.active) return;

    this.joystick.active = true;
    this.joystick.pointerId = e.pointerId;
    this.joystick.originX = e.clientX;
    this.joystick.originY = e.clientY;
    this.joystick.currentX = e.clientX;
    this.joystick.currentY = e.clientY;
    this.joystick.dx = 0;
    this.joystick.dy = 0;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.joystick.active || e.pointerId !== this.joystick.pointerId) return;
    const maxR = 52;
    const rawX = e.clientX - this.joystick.originX;
    const rawY = e.clientY - this.joystick.originY;
    const dist = Math.hypot(rawX, rawY);
    if (dist > 4) {
      const clamped = Math.min(dist, maxR) / maxR;
      this.joystick.dx = (rawX / dist) * clamped;
      this.joystick.dy = (rawY / dist) * clamped;
      this.joystick.currentX = this.joystick.originX + (rawX / dist) * Math.min(dist, maxR);
      this.joystick.currentY = this.joystick.originY + (rawY / dist) * Math.min(dist, maxR);
    } else {
      this.joystick.dx = 0;
      this.joystick.dy = 0;
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.joystick.active || e.pointerId !== this.joystick.pointerId) return;
    this.resetJoystick();
  };

  private resetJoystick(): void {
    this.joystick.active = false;
    this.joystick.pointerId = null;
    this.joystick.dx = 0;
    this.joystick.dy = 0;
  }

  private getWaveAccentColor(): string {
    if (this.isBossWave && this.phase === 'playing') return '#F43F5E';
    return this.activeWaveAbility?.color ?? '#22D3EE';
  }

  private getDamageMult(): number {
    if (this.activeWaveAbility?.id === 'critical') return 1.32;
    if (this.activeWaveAbility?.id === 'hyperCore') return 1.25;
    return 1.0;
  }

  private getCooldownMult(): number {
    if (this.activeWaveAbility?.id === 'storm') return 0.68;
    if (this.activeWaveAbility?.id === 'hyperCore') return 0.85;
    return 1.0;
  }

  private getCoinMult(): number {
    if (this.activeWaveAbility?.id === 'coinStorm') return 3;
    if (this.activeWaveAbility?.id === 'goldRush') return 2;
    return 1;
  }

  private getGreedMult(): number {
    return 1 + this.save.upgrades.greed * 0.15;
  }

  private getXpMult(): number {
    return 1 + this.save.upgrades.xpBoost * 0.18;
  }

  private magnetizeAllPickups(): void {
    for (const pk of this.pickups) {
      if (pk.kind !== 'chest') pk.magnetized = true;
    }
  }

  private getComboMult(): number {
    if (this.combo >= 40) return 4;
    if (this.combo >= 25) return 3;
    if (this.combo >= 12) return 2;
    if (this.combo >= 5) return 1.5;
    return 1;
  }

  private addOverdriveCharge(amount: number): void {
    if (this.overdriveActive) return;
    this.overdriveCharge = Math.min(100, this.overdriveCharge + amount);
  }

  // Main loop
  private loop = (ts: number): void => {
    const rawDt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.ambientTime += dt;

    if (this.phase === 'title' || this.phase === 'shop') {
      this.updateTitleDemo(dt);
    } else if (this.phase === 'playing') {
      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt;
        this.updateEffectsOnly(dt * 0.35);
      } else {
        this.updateGame(dt);
      }
    } else if (this.phase === 'gameover') {
      this.updateEffectsOnly(dt * 0.55);
      this.shakeMag *= Math.exp(-9 * dt);
      this.hitVignette *= Math.exp(-3 * dt);
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeMag > 0.2) {
      shakeX = (Math.random() * 2 - 1) * this.shakeMag;
      shakeY = (Math.random() * 2 - 1) * this.shakeMag;
    }

    renderGame(this.ctx, {
      width: this.width,
      height: this.height,
      arenaSize: ARENA_SIZE,
      camX: this.camX,
      camY: this.camY,
      shakeX,
      shakeY,
      time: this.time,
      ambientTime: this.ambientTime,
      player: this.player,
      enemies: this.enemies,
      bullets: this.bullets,
      missiles: this.missiles,
      blades: this.blades,
      turrets: this.turrets,
      pillars: this.pillars,
      blackHoles: this.blackHoles,
      healTethers: this.healTethers,
      crates: this.crates,
      hazardWells: this.hazardWells,
      meteors: this.meteors,
      pickups: this.pickups,
      telegraphs: this.telegraphs,
      chains: this.chains,
      lasers: this.lasers,
      particles: this.particles,
      shockwaves: this.shockwaves,
      floatingTexts: this.floatingTexts,
      ripples: this.ripples,
      joystick: this.joystick,
      isTitle: this.phase === 'title' || this.phase === 'shop',
      hitVignette: this.hitVignette,
      waveAccentColor: this.getWaveAccentColor(),
      overdriveActive: this.overdriveActive,
    });

    this.hudTimer += dt;
    if (this.phase === 'playing' && this.hudTimer >= 0.08) {
      this.hudTimer = 0;
      this.emitHud();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateTitleDemo(dt: number): void {
    const p = this.player;
    const tx = Math.sin(this.ambientTime * 0.48) * 260;
    const ty = Math.sin(this.ambientTime * 0.96) * 140;
    p.vx = (tx - p.x) * 2.2;
    p.vy = (ty - p.y) * 2.2;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.orbitalAngle += dt * 2.6;
    p.droneAngle += dt * 2.0;
    p.muzzleFlash = Math.max(0, p.muzzleFlash - dt);
    p.recoil = Math.max(0, p.recoil - dt * 6);

    p.trail.push({ x: p.x, y: p.y, angle: p.aimAngle, life: 0.25 });
    for (let i = p.trail.length - 1; i >= 0; i--) {
      p.trail[i].life -= dt;
      if (p.trail[i].life <= 0) p.trail.splice(i, 1);
    }

    this.camX += (p.x * 0.45 - this.camX) * (1 - Math.exp(-3.5 * dt));
    this.camY += (p.y * 0.45 - this.camY) * (1 - Math.exp(-3.5 * dt));

    this.demoSpawnTimer -= dt;
    if (this.demoSpawnTimer <= 0 && this.enemies.length < 16) {
      this.demoSpawnTimer = 0.72;
      const kinds: EnemyEntity['kind'][] = ['striker', 'swarm', 'dasher', 'twin', 'splitter', 'tank', 'sniper', 'laserdrone'];
      this.spawnEnemy(kinds[Math.floor(Math.random() * kinds.length)], 430 + Math.random() * 140);
    }

    const target = this.findNearestEnemy(p.x, p.y);
    if (target) {
      p.aimAngle = lerpAngle(p.aimAngle, Math.atan2(target.y - p.y, target.x - p.x), 1 - Math.exp(-12 * dt));
      p.fireCooldown -= dt;
      if (p.fireCooldown <= 0) {
        p.fireCooldown = 0.24;
        this.spawnPlayerVolley(true);
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      const ang = Math.atan2(p.y - e.y, p.x - e.x);
      e.angle = ang;
      e.spin += dt * 1.4;
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.squash = Math.max(0, e.squash - dt * 5);
      e.x += Math.cos(ang) * e.speed * 0.72 * dt;
      e.y += Math.sin(ang) * e.speed * 0.72 * dt;
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius + 14) {
        this.spawnExplosion(e.x, e.y, e.color, 10, 1.0);
        this.enemies.splice(i, 1);
      }
    }

    this.updateBullets(dt, true);
    this.updateOrbitals(dt, true);
    this.updateEffectsOnly(dt);
  }

  private updateGame(dt: number): void {
    this.time += dt;
    this.save.totalPlayTime += dt;
    if (this.wave > this.bestWave) this.bestWave = this.wave;
    this.playTimeSaveAccum += dt;
    if (this.playTimeSaveAccum >= 8) {
      this.playTimeSaveAccum = 0;
      persistSave(this.save);
    }
    this.runSaveAccum += dt;
    if (this.runSaveAccum >= 4) {
      this.runSaveAccum = 0;
      this.persistCurrentStateIfActive(true);
    }
    this.shakeMag *= Math.exp(-9 * dt);
    this.hitVignette = Math.max(0, this.hitVignette - dt * 2.2);

    if (this.bossAlertTimer > 0) {
      this.bossAlertTimer -= dt;
      if (this.bossAlertTimer <= 0) this.bossAlert = null;
    }
    if (this.waveAlertTimer > 0) {
      this.waveAlertTimer -= dt;
      if (this.waveAlertTimer <= 0) this.waveAlert = null;
    }
    if (this.evolutionAlertTimer > 0) {
      this.evolutionAlertTimer -= dt;
      if (this.evolutionAlertTimer <= 0) this.evolutionAlert = null;
    }

    // Strict wave completion: Wave 1 = 5 total, Wave 2 = 15 total (incl. 1 Mini-Boss), Wave 3 = 25 total, Wave 4+ = 35 total!
    const hasActiveBoss = this.enemies.some((e) => e.kind === 'boss');
    this.waveTimer += dt;
    const wp = this.getWaveProgressState();

    // From Wave 17+ on non-boss waves, reserve 1 of the wave's enemy slots for the mandatory Mini-Boss
    if (
      this.wave >= 17 &&
      !this.isBossWave &&
      !hasActiveBoss &&
      !this.waveMiniBossSpawned &&
      wp.pendingRanged > 0 &&
      (wp.killedRanged >= Math.max(2, Math.floor(wp.totalRanged * 0.35)) || wp.pendingRanged === 1)
    ) {
      this.waveMiniBossSpawned = true;
      this.waveRangedSpawned += 1;
      this.spawnMiniBoss();
    }

    const refreshed = this.getWaveProgressState();
    const waveCleared = refreshed.pendingRanged === 0 && refreshed.aliveRanged === 0;
    if (waveCleared) {
      this.advanceWave();
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.comboTimer = 0;
      }
    }
    if (this.overdriveActive) {
      this.overdriveTimer -= dt;
      if (Math.random() < 0.45) {
        this.addParticle(
          this.player.x + (Math.random() - 0.5) * 32,
          this.player.y + (Math.random() - 0.5) * 32,
          (Math.random() - 0.5) * 90,
          (Math.random() - 0.5) * 90,
          3.4,
          Math.random() < 0.5 ? '#FACC15' : '#E879F9',
          0.32,
          'spark'
        );
      }
      if (this.overdriveTimer <= 0) {
        this.overdriveActive = false;
        this.overdriveTimer = 0;
      }
    }

    this.crateSpawnTimer -= dt;
    if (this.crateSpawnTimer <= 0 && this.crates.length < 3) {
      this.crateSpawnTimer = 11 + Math.random() * 5;
      this.spawnLootCrate();
    }

    for (let i = this.healTethers.length - 1; i >= 0; i--) {
      this.healTethers[i].life -= dt;
      if (this.healTethers[i].life <= 0) this.healTethers.splice(i, 1);
    }

    this.updatePlayer(dt);
    this.updateSpawning(dt, hasActiveBoss);
    this.updateWeapons(dt);
    this.updateOrbitals(dt, false);
    this.updateSawBlades(dt);
    this.updateBlackHoles(dt);
    this.updateMissiles(dt);
    this.updateBlades(dt);
    this.updateTurrets(dt);


    this.updateLootCrates(dt);
    this.updateMeteors(dt);
    this.updateHazardWells(dt);
    this.updateEnemies(dt);
    this.flushPendingHazards();
    this.updateTelegraphs(dt);
    this.flushPendingHazards();
    this.updateBullets(dt, false);
    this.updatePickups(dt);
    this.updateEffectsOnly(dt);

    const targetCamX = this.player.x + this.player.vx * 0.14;
    const targetCamY = this.player.y + this.player.vy * 0.14;
    const damp = 1 - Math.exp(-8.5 * dt);
    this.camX += (targetCamX - this.camX) * damp;
    this.camY += (targetCamY - this.camY) * damp;

    const padX = Math.max(0, HALF_ARENA - this.width * 0.42);
    const padY = Math.max(0, HALF_ARENA - this.height * 0.42);
    if (padX > 0) this.camX = Math.max(-padX, Math.min(padX, this.camX));
    if (padY > 0) this.camY = Math.max(-padY, Math.min(padY, this.camY));
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.recoil = Math.max(0, p.recoil - dt * 7);
    p.muzzleFlash = Math.max(0, p.muzzleFlash - dt);
    p.plasmaActiveTimer = Math.max(0, p.plasmaActiveTimer - dt);

    // HP regen from permanent Hangar upgrade + Ímã e Regeneração upgrade
    const permRegen = this.save.upgrades.regen * 1.2;
    const regenRates = [0, 2, 4, 6, 8, 12];
    const runRegen = regenRates[p.upgrades.magnet] ?? 0;
    const totalRegen = permRegen + runRegen;
    if (totalRegen > 0 && p.hp < p.maxHp) {
      p.regenAccum += totalRegen * dt;
      if (p.regenAccum >= 1) {
        const gain = Math.floor(p.regenAccum);
        p.regenAccum -= gain;
        p.hp = Math.min(p.maxHp, p.hp + gain);
      }
    }

    // Reactive shield charge regeneration
    if (p.upgrades.shield > 0 && p.shieldCharges < p.maxShieldCharges) {
      const regenCd = Math.max(7.5, 14 - p.upgrades.shield * 1.35) * this.getCooldownMult();
      p.shieldRegenTimer += dt;
      if (p.shieldRegenTimer >= regenCd) {
        p.shieldRegenTimer = 0;
        p.shieldCharges += 1;
        this.addShockwave(p.x, p.y, 58, '#60A5FA', 0.3, 3);
      }
    }

    let ix = 0;
    let iy = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;

    if (ix !== 0 || iy !== 0) {
      const len = Math.hypot(ix, iy);
      ix /= len;
      iy /= len;
    } else if (this.joystick.active) {
      ix = this.joystick.dx;
      iy = this.joystick.dy;
    }

    const hasteSpeedBonus = 1 + p.upgrades.haste * 0.075;
    const waveTurbo = this.activeWaveAbility?.id === 'turbo' ? 1.22 : 1.0;
    const furyBoost = this.overdriveActive ? 1.32 : 1.0;
    const maxSpeed = p.baseSpeed * hasteSpeedBonus * waveTurbo * furyBoost;
    const accel = 1 - Math.exp(-16 * dt);
    p.vx += (ix * maxSpeed - p.vx) * accel;
    p.vy += (iy * maxSpeed - p.vy) * accel;

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    const bound = HALF_ARENA - p.radius - 6;
    if (p.x < -bound) {
      p.x = -bound;
      p.vx = 0;
    } else if (p.x > bound) {
      p.x = bound;
      p.vx = 0;
    }
    if (p.y < -bound) {
      p.y = -bound;
      p.vy = 0;
    } else if (p.y > bound) {
      p.y = bound;
      p.vy = 0;
    }

    if (Math.hypot(p.vx, p.vy) > 15) {
      p.moveAngle = Math.atan2(p.vy, p.vx);
    }

    if (Math.hypot(p.vx, p.vy) > 40) {
      p.trail.push({ x: p.x, y: p.y, angle: p.moveAngle, life: 0.25 });
      if (p.trail.length > 14) p.trail.shift();
    }
    for (let i = p.trail.length - 1; i >= 0; i--) {
      p.trail[i].life -= dt;
      if (p.trail[i].life <= 0) p.trail.splice(i, 1);
    }

    const nearest = this.findNearestEnemy(p.x, p.y);
    if (nearest) {
      const targetAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
      p.aimAngle = lerpAngle(p.aimAngle, targetAngle, 1 - Math.exp(-20 * dt));
    } else if (Math.hypot(p.vx, p.vy) > 25) {
      p.aimAngle = lerpAngle(p.aimAngle, p.moveAngle, 1 - Math.exp(-8 * dt));
    }
  }

  private updateSpawning(dt: number, hasActiveBoss: boolean): void {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;

    const wave = this.wave;
    const wp = this.getWaveProgressState();

    // Reserve 1 slot for the Mini-Boss on non-boss waves >= 17 if it hasn't spawned yet
    const reserveMiniBoss = wave >= 17 && !this.isBossWave && !hasActiveBoss && !this.waveMiniBossSpawned ? 1 : 0;
    const spawnableNow = Math.max(0, wp.pendingRanged - reserveMiniBoss);
    if (spawnableNow <= 0) return; // NEVER spawn extra enemies beyond the wave total!

    const baseRate = hasActiveBoss
      ? 1.4
      : wave === 1
        ? 0.45
        : Math.max(0.35, 0.9 - (wave - 1) * 0.06);
    this.spawnTimer = baseRate;

    const enemyCap = hasActiveBoss ? MAX_ENEMIES_BOSS : Math.min(MAX_ENEMIES, 40 + wave * 6);
    if (this.enemies.length >= enemyCap) return;

    const batchSize = Math.min(
      spawnableNow,
      hasActiveBoss ? 2 : wave === 1 ? 5 : Math.min(5, 2 + Math.floor(wave / 2.2))
    );

    for (let i = 0; i < batchSize; i++) {
      if (this.enemies.length >= enemyCap) break;
      const roll = Math.random();
      let kind: EnemyEntity['kind'] = 'shooter';

      // Wave 1 spawns 5 clean attacking enemies; Wave 2+ mixes full ranged + special roster
      const rangedPool: EnemyEntity['kind'][] = [
        'shooter',
        'twin',
        'flamer',
        'cryomancer',
        'plasmawitch',
        'solarflare',
        'frostbite',
        'acidspitter',
        'miragearcher',
        'chronoarcher',
        'pyroknight',
        'photonlancer',
        'venomhydra',
      ];
      if (wave >= 2) {
        rangedPool.push(
          'sniper',
          'mortar',
          'phantom',
          'magnetron',
          'voidwalker',
          'railgunner',
          'necromancer',
          'voltstriker',
          'starweaver',
          'voidoracle',
          'crystalviper',
          'quakebeetle',
          'astralwisp'
        );
      }
      if (wave >= 3) {
        rangedPool.push('laserdrone', 'juggernaut', 'artillery', 'pulsar', 'tempest', 'gravityorb', 'ionwarden', 'obsidianfang');
      }

      if (wave === 1 || roll < (hasActiveBoss ? 0.65 : 0.78)) {
        kind = rangedPool[Math.floor(Math.random() * rangedPool.length)];
      } else if (wave >= 3 && roll < 0.84) {
        kind = 'vortex';
      } else if (wave >= 3 && roll < 0.88) {
        kind = 'medic';
      } else if (wave >= 3 && roll < 0.92) {
        kind = 'bomber';
      } else if (wave >= 2 && roll < 0.96) {
        kind = 'shielder';
      } else {
        kind = 'tank';
      }

      this.waveRangedSpawned += 1;
      this.spawnEnemy(kind);
    }
  }

  private spawnEnemy(kind: EnemyEntity['kind'], customDist?: number): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = customDist ?? Math.max(this.width, this.height) * 0.58 + 90 + Math.random() * 140;
    const x = this.clampArenaCoord(this.player.x + Math.cos(angle) * dist, 55);
    const y = this.clampArenaCoord(this.player.y + Math.sin(angle) * dist, 55);
    this.spawnEnemyAt(kind, x, y);
  }

  private spawnEnemyAt(kind: EnemyEntity['kind'], x: number, y: number): void {
    const w = this.wave;
    // Waves 1-30 keep enemy HP very low so reaching Wave 31 feels fast and fun!
    const scaleHp =
      w < 31
        ? 0.25 * (1 + (w - 1) * 0.08)
        : 4.8 * (1 + (w - 1) * 0.72);
    const scaleDmg = 1.85 * (1 + (w - 1) * 0.16);

    let radius = 14;
    let hp = 92 * scaleHp;
    let speed = 136 + Math.min(52, w * 5);
    let damage = 13 * scaleDmg;
    let xpValue = 13;
    let coinValue = 4;
    let color = '#FB7185';
    let coreColor = '#FFE4E6';

    if (kind === 'swarm') {
      radius = 10.5;
      hp = 52 * scaleHp;
      speed = 172 + Math.min(58, w * 5);
      damage = 10 * scaleDmg;
      xpValue = 10;
      coinValue = 3;
      color = '#FB923C';
      coreColor = '#FFEDD5';
    } else if (kind === 'tank') {
      radius = 23;
      hp = 370 * scaleHp;
      speed = 80 + Math.min(28, w * 3);
      damage = 22 * scaleDmg;
      xpValue = 38;
      coinValue = 10;
      color = '#A855F7';
      coreColor = '#F3E8FF';
    } else if (kind === 'shooter') {
      radius = 16;
      hp = 260 * scaleHp;
      speed = 98 + Math.min(26, w * 3);
      damage = 20 * scaleDmg;
      xpValue = 36;
      coinValue = 10;
      color = '#A3E635';
      coreColor = '#ECFCCB';
    } else if (kind === 'sniper') {
      radius = 15;
      hp = 250 * scaleHp;
      speed = 94 + Math.min(28, w * 2.8);
      damage = 34 * scaleDmg;
      xpValue = 44;
      coinValue = 12;
      color = '#F43F5E';
      coreColor = '#FFE4E6';
    } else if (kind === 'mortar') {
      radius = 19.5;
      hp = 380 * scaleHp;
      speed = 76 + Math.min(24, w * 2.4);
      damage = 30 * scaleDmg;
      xpValue = 48;
      coinValue = 14;
      color = '#F59E0B';
      coreColor = '#FEF3C7';
    } else if (kind === 'twin') {
      radius = 17;
      hp = 300 * scaleHp;
      speed = 112 + Math.min(28, w * 3);
      damage = 19 * scaleDmg;
      xpValue = 42;
      coinValue = 12;
      color = '#38BDF8';
      coreColor = '#E0F2FE';
    } else if (kind === 'laserdrone') {
      radius = 17;
      hp = 335 * scaleHp;
      speed = 94 + Math.min(26, w * 2.8);
      damage = 24 * scaleDmg;
      xpValue = 48;
      coinValue = 14;
      color = '#C084FC';
      coreColor = '#FAF5FF';
    } else if (kind === 'medic') {
      radius = 16;
      hp = 285 * scaleHp;
      speed = 102 + Math.min(24, w * 2.5);
      damage = 14 * scaleDmg;
      xpValue = 42;
      coinValue = 13;
      color = '#34D399';
      coreColor = '#D1FAE5';
    } else if (kind === 'vortex') {
      radius = 18;
      hp = 365 * scaleHp;
      speed = 88 + Math.min(24, w * 2.5);
      damage = 22 * scaleDmg;
      xpValue = 46;
      coinValue = 14;
      color = '#8B5CF6';
      coreColor = '#E0E7FF';
    } else if (kind === 'phantom') {
      radius = 14.5;
      hp = 240 * scaleHp;
      speed = 132 + Math.min(36, w * 3.5);
      damage = 23 * scaleDmg;
      xpValue = 44;
      coinValue = 13;
      color = '#06B6D4';
      coreColor = '#CFFAFE';
    } else if (kind === 'juggernaut') {
      radius = 25;
      hp = 780 * scaleHp;
      speed = 70 + Math.min(22, w * 2);
      damage = 34 * scaleDmg;
      xpValue = 76;
      coinValue = 26;
      color = '#EA580C';
      coreColor = '#FEF08A';
    } else if (kind === 'flamer') {
      radius = 16.5;
      hp = 295 * scaleHp;
      speed = 100 + Math.min(26, w * 3);
      damage = 22 * scaleDmg;
      xpValue = 42;
      coinValue = 13;
      color = '#F97316';
      coreColor = '#FEF08A';
    } else if (kind === 'magnetron') {
      radius = 17.5;
      hp = 340 * scaleHp;
      speed = 94 + Math.min(24, w * 2.5);
      damage = 23 * scaleDmg;
      xpValue = 46;
      coinValue = 14;
      color = '#D946EF';
      coreColor = '#FAE8FF';
    } else if (kind === 'artillery') {
      radius = 21;
      hp = 480 * scaleHp;
      speed = 68 + Math.min(20, w * 2);
      damage = 30 * scaleDmg;
      xpValue = 54;
      coinValue = 18;
      color = '#14B8A6';
      coreColor = '#CCFBF1';
    } else if (kind === 'cryomancer') {
      radius = 17;
      hp = 315 * scaleHp;
      speed = 96 + Math.min(26, w * 2.8);
      damage = 22 * scaleDmg;
      xpValue = 48;
      coinValue = 15;
      color = '#22D3EE';
      coreColor = '#ECFEFF';
    } else if (kind === 'voidwalker') {
      radius = 16;
      hp = 290 * scaleHp;
      speed = 124 + Math.min(34, w * 3.2);
      damage = 24 * scaleDmg;
      xpValue = 50;
      coinValue = 16;
      color = '#818CF8';
      coreColor = '#E0E7FF';
    } else if (kind === 'pulsar') {
      radius = 19;
      hp = 420 * scaleHp;
      speed = 82 + Math.min(22, w * 2.4);
      damage = 26 * scaleDmg;
      xpValue = 56;
      coinValue = 18;
      color = '#FBBF24';
      coreColor = '#FEF9C3';
    } else if (kind === 'railgunner') {
      radius = 18.5;
      hp = 460 * scaleHp;
      speed = 84 + Math.min(22, w * 2.3);
      damage = 36 * scaleDmg;
      xpValue = 58;
      coinValue = 20;
      color = '#10B981';
      coreColor = '#A7F3D0';
    } else if (kind === 'tempest') {
      radius = 18;
      hp = 440 * scaleHp;
      speed = 92 + Math.min(26, w * 2.6);
      damage = 28 * scaleDmg;
      xpValue = 60;
      coinValue = 21;
      color = '#0EA5E9';
      coreColor = '#E0F2FE';
    } else if (kind === 'plasmawitch') {
      radius = 17;
      hp = 385 * scaleHp;
      speed = 98 + Math.min(26, w * 2.8);
      damage = 25 * scaleDmg;
      xpValue = 54;
      coinValue = 18;
      color = '#EC4899';
      coreColor = '#FCE7F3';
    } else if (kind === 'necromancer') {
      radius = 18;
      hp = 465 * scaleHp;
      speed = 88 + Math.min(24, w * 2.4);
      damage = 31 * scaleDmg;
      xpValue = 62;
      coinValue = 22;
      color = '#A855F7';
      coreColor = '#86EFAC';
    } else if (kind === 'solarflare') {
      radius = 17.5;
      hp = 430 * scaleHp;
      speed = 96 + Math.min(26, w * 2.6);
      damage = 33 * scaleDmg;
      xpValue = 60;
      coinValue = 20;
      color = '#F97316';
      coreColor = '#FEF08A';
    } else if (kind === 'frostbite') {
      radius = 16.5;
      hp = 415 * scaleHp;
      speed = 94 + Math.min(24, w * 2.5);
      damage = 29 * scaleDmg;
      xpValue = 58;
      coinValue = 19;
      color = '#38BDF8';
      coreColor = '#FFFFFF';
    } else if (kind === 'gravityorb') {
      radius = 19;
      hp = 510 * scaleHp;
      speed = 82 + Math.min(22, w * 2.2);
      damage = 34 * scaleDmg;
      xpValue = 66;
      coinValue = 24;
      color = '#D946EF';
      coreColor = '#F5D0FE';
    } else if (kind === 'voltstriker') {
      radius = 16;
      hp = 405 * scaleHp;
      speed = 128 + Math.min(34, w * 3.4);
      damage = 28 * scaleDmg;
      xpValue = 62;
      coinValue = 22;
      color = '#FACC15';
      coreColor = '#38BDF8';
    } else if (kind === 'acidspitter') {
      radius = 16.5;
      hp = 380 * scaleHp;
      speed = 92 + Math.min(26, w * 2.5);
      damage = 22 * scaleDmg;
      xpValue = 54;
      coinValue = 19;
      color = '#84CC16';
      coreColor = '#ECFCCB';
    } else if (kind === 'miragearcher') {
      radius = 15.5;
      hp = 355 * scaleHp;
      speed = 114 + Math.min(32, w * 3);
      damage = 24 * scaleDmg;
      xpValue = 58;
      coinValue = 21;
      color = '#FB7185';
      coreColor = '#FDE68A';
    } else if (kind === 'starweaver') {
      radius = 17.5;
      hp = 445 * scaleHp;
      speed = 90 + Math.min(24, w * 2.2);
      damage = 25 * scaleDmg;
      xpValue = 66;
      coinValue = 24;
      color = '#6366F1';
      coreColor = '#67E8F9';
    } else if (kind === 'chronoarcher') {
      radius = 16.5;
      hp = 395 * scaleHp;
      speed = 110 + Math.min(30, w * 2.8);
      damage = 24 * scaleDmg;
      xpValue = 62;
      coinValue = 22;
      color = '#38BDF8';
      coreColor = '#E0F2FE';
    } else if (kind === 'pyroknight') {
      radius = 19;
      hp = 520 * scaleHp;
      speed = 86 + Math.min(22, w * 2.2);
      damage = 29 * scaleDmg;
      xpValue = 68;
      coinValue = 25;
      color = '#F97316';
      coreColor = '#FEF08A';
    } else if (kind === 'voidoracle') {
      radius = 18;
      hp = 475 * scaleHp;
      speed = 88 + Math.min(24, w * 2.4);
      damage = 27 * scaleDmg;
      xpValue = 70;
      coinValue = 26;
      color = '#A855F7';
      coreColor = '#F5D0FE';
    } else if (kind === 'crystalviper') {
      radius = 16;
      hp = 415 * scaleHp;
      speed = 128 + Math.min(34, w * 3.2);
      damage = 26 * scaleDmg;
      xpValue = 66;
      coinValue = 24;
      color = '#2DD4BF';
      coreColor = '#CCFBF1';
    } else if (kind === 'ionwarden') {
      radius = 19.5;
      hp = 540 * scaleHp;
      speed = 84 + Math.min(20, w * 2.0);
      damage = 28 * scaleDmg;
      xpValue = 74;
      coinValue = 28;
      color = '#FACC15';
      coreColor = '#FEF9C3';
    } else if (kind === 'photonlancer') {
      radius = 15.5;
      hp = 320 * scaleHp;
      speed = 132 + Math.min(36, w * 3.5);
      damage = 24 * scaleDmg;
      xpValue = 58;
      coinValue = 22;
      color = '#38BDF8';
      coreColor = '#F0F9FF';
    } else if (kind === 'venomhydra') {
      radius = 17.5;
      hp = 385 * scaleHp;
      speed = 114 + Math.min(28, w * 2.8);
      damage = 22 * scaleDmg;
      xpValue = 62;
      coinValue = 23;
      color = '#4ADE80';
      coreColor = '#DCFCE7';
    } else if (kind === 'quakebeetle') {
      radius = 20;
      hp = 580 * scaleHp;
      speed = 86 + Math.min(20, w * 2.0);
      damage = 30 * scaleDmg;
      xpValue = 76;
      coinValue = 30;
      color = '#F59E0B';
      coreColor = '#FEF3C7';
    } else if (kind === 'astralwisp') {
      radius = 14.5;
      hp = 295 * scaleHp;
      speed = 142 + Math.min(38, w * 3.6);
      damage = 21 * scaleDmg;
      xpValue = 60;
      coinValue = 24;
      color = '#C084FC';
      coreColor = '#F5D0FE';
    } else if (kind === 'obsidianfang') {
      radius = 16.5;
      hp = 445 * scaleHp;
      speed = 138 + Math.min(38, w * 3.5);
      damage = 29 * scaleDmg;
      xpValue = 72;
      coinValue = 28;
      color = '#E11D48';
      coreColor = '#FECDD3';
    } else if (kind === 'dasher') {
      radius = 13.5;
      hp = 150 * scaleHp;
      speed = 128 + Math.min(42, w * 4);
      damage = 19 * scaleDmg;
      xpValue = 25;
      coinValue = 7;
      color = '#E879F9';
      coreColor = '#FAE8FF';
    } else if (kind === 'splitter') {
      radius = 17.5;
      hp = 220 * scaleHp;
      speed = 110 + Math.min(34, w * 3.5);
      damage = 17 * scaleDmg;
      xpValue = 30;
      coinValue = 8;
      color = '#2DD4BF';
      coreColor = '#CCFBF1';
    } else if (kind === 'shielder') {
      radius = 19.5;
      hp = 395 * scaleHp;
      speed = 86 + Math.min(22, w * 2.5);
      damage = 21 * scaleDmg;
      xpValue = 40;
      coinValue = 11;
      color = '#60A5FA';
      coreColor = '#DBEAFE';
    } else if (kind === 'bomber') {
      radius = 15.5;
      hp = 185 * scaleHp;
      speed = 132 + Math.min(38, w * 3.5);
      damage = 30 * scaleDmg;
      xpValue = 32;
      coinValue = 10;
      color = '#F97316';
      coreColor = '#FEF08A';
    }

    // Promote frequent enemies from Wave 2+ into Elite champions with special powers!
    const eliteChance = w >= 5 ? 0.24 : w >= 2 ? 0.08 + (w - 2) * 0.04 : 0;
    const isElite = this.phase === 'playing' && kind !== 'swarm' && Math.random() < eliteChance;
    const elitePowers: Array<'shield' | 'fury' | 'haste'> = ['shield', 'fury', 'haste'];
    const elitePower = isElite ? elitePowers[Math.floor(Math.random() * elitePowers.length)] : undefined;
    if (isElite) {
      hp *= w < 31 ? 1.55 : 3.0;
      radius *= 1.22;
      damage *= 1.28;
      xpValue = Math.round(xpValue * 2.6);
      coinValue = Math.round(coinValue * 3.4);
      if (elitePower === 'haste') speed *= 1.25;
    }

    // Waves 1-30 have ZERO shields on any enemy; shields activate starting Wave 31+!
    const allowShields = w >= 31;
    const hasHeavyShield = isRangedAttacker(kind) || kind === 'shielder';
    const maxShield = allowShields
      ? hasHeavyShield
        ? Math.round(hp * (isElite ? 2.1 : 1.8))
        : kind === 'tank'
          ? Math.round(hp * 1.0)
          : 0
      : 0;

    this.enemies.push({
      id: this.nextId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
      spin: Math.random() * Math.PI * 2,
      radius,
      hp,
      maxHp: hp,
      shield: maxShield,
      maxShield,
      shieldHitFlash: 0,
      speed,
      damage,
      xpValue,
      coinValue,
      color,
      coreColor,
      hitFlash: 0,
      stunTimer: 0,
      slowTimer: 0,
      shootTimer: 1.5 + Math.random() * 1.2,
      telegraphTimer: 0,
      telegraphAngle: 0,
      dashTimer: 2.0 + Math.random() * 1.5,
      dashActiveTimer: 0,
      dashDirX: 1,
      dashDirY: 0,
      shieldAngle: 0,
      armFuseTimer: 0,
      orbitalHitCooldown: 0,
      altShot: false,
      squash: 0,
      elite: isElite,
      elitePower,
      burnTimer: 0,
      burnAccum: 0,
      teleportTimer: 2.6 + Math.random() * 1.8,
    });
  }

  private spawnBoss(): void {
    // Strictly 1 Boss at a time!
    if (this.enemies.some((e) => e.kind === 'boss')) return;

    const tier = Math.max(1, Math.floor(this.wave / BOSS_WAVE_STEP));
    const idx = (tier - 1) % BOSS_NAMES.length;
    const name = BOSS_NAMES[idx];
    const archetype = BOSS_ARCHETYPES[idx];
    const palette = BOSS_COLORS[archetype];
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.min(540, Math.max(this.width, this.height) * 0.48 + 100);
    const x = this.clampArenaCoord(this.player.x + Math.cos(angle) * dist, 130);
    const y = this.clampArenaCoord(this.player.y + Math.sin(angle) * dist, 130);

    // Waves 1-30 bosses have ZERO shield; Wave 31+ bosses gain energy shields!
    const maxHp = Math.round(6500 * Math.pow(1.48, tier - 1));
    const maxShield = this.wave >= 31 ? Math.round(maxHp * 1.4) : 0;
    const boss: EnemyEntity = {
      id: this.nextId++,
      kind: 'boss',
      bossArchetype: archetype,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
      spin: 0,
      radius: 62 + Math.min(16, (tier - 1) * 4),
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      shieldHitFlash: 0,
      speed: 108 + Math.min(46, tier * 8),
      damage: 130 + tier * 28,
      xpValue: 560,
      coinValue: 320 + tier * 150,
      color: palette.primary,
      coreColor: palette.core,
      hitFlash: 0,
      stunTimer: 0,
      slowTimer: 0,
      shootTimer: 0,
      telegraphTimer: 0,
      telegraphAngle: 0,
      dashTimer: 0,
      dashActiveTimer: 0,
      dashDirX: 1,
      dashDirY: 0,
      shieldAngle: 0,
      armFuseTimer: 0,
      orbitalHitCooldown: 0,
      bossTier: tier,
      bossName: `${name} · Nv.${tier}`,
      bossPhase: 1,
      bossShieldTimer: 0,
      bossAttackTimer: 1.85,
      bossPatternIndex: 0,
      bossSlamCooldown: 0,
      bossDashActive: 0,
      bossDashDirX: 1,
      bossDashDirY: 0,
      squash: 0,
    };

    this.enemies.push(boss);
    this.bossAlert = `ONDA ${this.wave} · CHEFE: ${name}`;
    this.bossAlertTimer = 3.0;
    this.shakeMag = Math.max(this.shakeMag, 18);
    this.hitstopTimer = 0.06;
    this.sound.playBossSpawn();
    this.addShockwave(x, y, 320, boss.color, 0.78, 8);
    this.addRipple(x, y, 560, boss.color, 0.95);
    this.emitHud();
  }

  private updateWeapons(dt: number): void {
    const p = this.player;
    const waveFireMult =
      this.activeWaveAbility?.id === 'overclock'
        ? 1.28
        : this.activeWaveAbility?.id === 'hyperCore'
          ? 1.18
          : 1.0;
    const furyFire = this.overdriveActive ? 2.15 : 1.0;
    const hasteMult = (1 + p.upgrades.haste * 0.17) * waveFireMult * furyFire;
    const cdMult = this.getCooldownMult() * (this.overdriveActive ? 0.65 : 1.0);
    const nearest = this.findNearestEnemy(p.x, p.y);

    // 1. Primary weapon OR Secret Fusion: Tempestade de Plasma
    p.fireCooldown -= dt;
    if (p.evolved) {
      if (nearest && p.fireCooldown <= 0) {
        p.fireCooldown = Math.max(0.06, 0.14 / hasteMult);
        this.firePlasmaStorm(nearest);
      }
    } else if (nearest && p.fireCooldown <= 0) {
      p.fireCooldown = Math.max(0.06, 0.33 / hasteMult);
      this.spawnPlayerVolley(false);
    }

    // 2. Chain Lightning (Raio em Cadeia)
    if (p.upgrades.chain > 0) {
      p.chainCooldown -= dt;
      if (p.chainCooldown <= 0 && nearest && Math.hypot(nearest.x - p.x, nearest.y - p.y) < 490) {
        p.chainCooldown = Math.max(0.48, 1.5 - p.upgrades.chain * 0.17) * cdMult;
        this.fireChainLightning(nearest, p.upgrades.chain);
      }
    }

    // 3. Homing Missiles (Mísseis Guiados)
    if (p.upgrades.missile > 0) {
      p.missileCooldown -= dt;
      if (p.missileCooldown <= 0 && nearest) {
        p.missileCooldown = Math.max(0.95, 2.75 - p.upgrades.missile * 0.28) * cdMult;
        this.fireMissiles(p.upgrades.missile);
      }
    }

    // 4. EMP Nova (Pulso PEM)
    if (p.upgrades.nova > 0) {
      p.novaCooldown -= dt;
      if (p.novaCooldown <= 0) {
        const radius = 145 + p.upgrades.nova * 28;
        const nearby = this.enemies.some((e) => Math.hypot(e.x - p.x, e.y - p.y) <= radius + e.radius + 10);
        if (nearby) {
          p.novaCooldown = Math.max(1.5, 4.1 - p.upgrades.nova * 0.44) * cdMult;
          this.fireEmpNova(p.upgrades.nova, radius);
        }
      }
    }

    // 5. Boomerang Blades (Lâmina Bumerangue)
    if (p.upgrades.blade > 0) {
      p.bladeCooldown -= dt;
      if (p.bladeCooldown <= 0 && nearest) {
        p.bladeCooldown = Math.max(1.15, 3.0 - p.upgrades.blade * 0.26) * cdMult;
        this.fireBoomerangBlades(p.upgrades.blade, nearest);
      }
    }

    // 6. Wing Escort Drones (Drone Aliado)
    if (p.upgrades.drone > 0) {
      p.droneAngle += dt * 1.9;
      p.droneCooldown -= dt;
      if (p.droneCooldown <= 0 && nearest && Math.hypot(nearest.x - p.x, nearest.y - p.y) < 560) {
        const lv = p.upgrades.drone;
        p.droneCooldown = Math.max(0.2, 0.56 - lv * 0.06) * cdMult;
        this.fireEscortDrones(lv);
      }
    }

    // 7. Cryogenic Frost Pulse (Pulso Criogênico)
    if (p.upgrades.frost > 0) {
      p.frostCooldown -= dt;
      if (p.frostCooldown <= 0) {
        const lv = p.upgrades.frost;
        const radius = 155 + lv * 34;
        const hasNearby = this.enemies.some((e) => Math.hypot(e.x - p.x, e.y - p.y) <= radius + e.radius + 12);
        if (hasNearby) {
          p.frostCooldown = Math.max(1.65, 4.5 - lv * 0.45) * cdMult;
          this.fireFrostPulse(lv, radius);
        }
      }
    }

    // 8. Deployable Plasma Turrets (Torre de Plasma)
    if (p.upgrades.turret > 0) {
      p.turretCooldown -= dt;
      const lv = p.upgrades.turret;
      const maxTurrets = lv >= 5 ? 4 : lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
      if (p.turretCooldown <= 0 && this.turrets.length < maxTurrets) {
        p.turretCooldown = Math.max(2.6, 5.8 - lv * 0.5) * cdMult;
        this.deployTurret(lv);
      }
    }

    // 9. Orbital Lightning Pillars (Trovão Orbital)
    if (p.upgrades.lightning > 0) {
      p.lightningCooldown -= dt;
      if (p.lightningCooldown <= 0 && this.enemies.length > 0) {
        const lv = p.upgrades.lightning;
        p.lightningCooldown = Math.max(1.25, 3.2 - lv * 0.32) * cdMult;
        this.fireOrbitalLightning(lv);
      }
    }

    // 10. Black Hole Gravity Well (Buraco Negro)
    if (p.upgrades.blackhole > 0) {
      p.blackholeCooldown -= dt;
      if (p.blackholeCooldown <= 0 && nearest) {
        const lv = p.upgrades.blackhole;
        p.blackholeCooldown = Math.max(3.6, 6.8 - lv * 0.62) * cdMult;
        this.fireBlackHole(lv);
      }
    }

    // 11. Solar Flame Wave (Onda Solar)
    if (p.upgrades.flame > 0) {
      p.flameCooldown -= dt;
      if (p.flameCooldown <= 0 && nearest && Math.hypot(nearest.x - p.x, nearest.y - p.y) < 380) {
        const lv = p.upgrades.flame;
        p.flameCooldown = Math.max(0.85, 2.0 - lv * 0.22) * cdMult;
        this.fireSolarFlame(lv, nearest);
      }
    }

    // 12. Meteor Shower (Chuva de Meteoros)
    if (p.upgrades.meteor > 0) {
      p.meteorCooldown -= dt;
      if (p.meteorCooldown <= 0 && this.enemies.length > 0) {
        const lv = p.upgrades.meteor;
        p.meteorCooldown = Math.max(1.7, 3.6 - lv * 0.36) * cdMult;
        this.fireMeteorShower(lv);
      }
    }

    // 13. Reflecting Prism Shards (Prisma Refletor)
    if (p.upgrades.prism > 0) {
      p.prismCooldown -= dt;
      if (p.prismCooldown <= 0 && nearest) {
        const lv = p.upgrades.prism;
        p.prismCooldown = Math.max(0.95, 2.1 - lv * 0.22) * cdMult;
        this.firePrismShards(lv, nearest);
      }
    }

    // 14. Sonic Pulse Wave (Onda Sônica)
    if (p.upgrades.pulse > 0) {
      p.pulseCooldown -= dt;
      if (p.pulseCooldown <= 0) {
        const lv = p.upgrades.pulse;
        const radius = 165 + lv * 36;
        const nearby = this.enemies.some((e) => Math.hypot(e.x - p.x, e.y - p.y) <= radius + e.radius + 10);
        if (nearby || (lv >= 3 && this.bullets.some((b) => b.fromEnemy && Math.hypot(b.x - p.x, b.y - p.y) <= radius))) {
          p.pulseCooldown = Math.max(1.5, 4.4 - lv * 0.25) * cdMult;
          this.fireSonicPulse(lv, radius);
        }
      }
    }

    // 15. Neon Shuriken (Shuriken Neon)
    if (p.upgrades.shuriken > 0) {
      p.shurikenCooldown -= dt;
      if (p.shurikenCooldown <= 0 && nearest) {
        const lv = p.upgrades.shuriken;
        p.shurikenCooldown = Math.max(0.42, 1.38 - lv * 0.08) * cdMult;
        this.fireShuriken(lv, nearest);
      }
    }

    // 16. Laser Ring (Anel Laser)
    if (p.upgrades.laserRing > 0) {
      p.laserRingCooldown -= dt;
      if (p.laserRingCooldown <= 0 && this.enemies.length > 0) {
        const lv = p.upgrades.laserRing;
        p.laserRingCooldown = Math.max(0.95, 2.75 - lv * 0.14) * cdMult;
        this.fireLaserRing(lv);
      }
    }

    // 17. Homing Arc Darts (Dardos Guiados)
    if (p.upgrades.homingArc > 0) {
      p.homingArcCooldown -= dt;
      if (p.homingArcCooldown <= 0 && nearest) {
        const lv = p.upgrades.homingArc;
        p.homingArcCooldown = Math.max(0.36, 1.15 - lv * 0.07) * cdMult;
        this.fireHomingArc(lv, nearest);
      }
    }

    // 18. Nano Bees Swarm (Enxame Nano)
    if (p.upgrades.nanoBees > 0) {
      p.nanoBeesCooldown -= dt;
      if (p.nanoBeesCooldown <= 0 && nearest) {
        const lv = p.upgrades.nanoBees;
        p.nanoBeesCooldown = Math.max(0.55, 1.65 - lv * 0.09) * cdMult;
        this.fireNanoBees(lv, nearest);
      }
    }

    // 19. Cosmic Comet Rain (Cometas Cósmicos)
    if (p.upgrades.cometRain > 0) {
      p.cometRainCooldown -= dt;
      if (p.cometRainCooldown <= 0 && this.enemies.length > 0) {
        const lv = p.upgrades.cometRain;
        p.cometRainCooldown = Math.max(1.3, 3.2 - lv * 0.15) * cdMult;
        this.fireCometRain(lv);
      }
    }
  }

  private fireShuriken(lv: number, nearest: EnemyEntity): void {
    const p = this.player;
    const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    const count = Math.min(10, 1 + Math.ceil(lv * 0.65));
    const dmg = p.baseDamage * (1.15 + lv * 0.24) * this.getDamageMult();
    for (let i = 0; i < count; i++) {
      const off = (i - (count - 1) * 0.5) * 0.22;
      const a = baseAngle + off;
      this.bullets.push({
        x: p.x + Math.cos(a) * 18,
        y: p.y + Math.sin(a) * 18,
        prevX: p.x,
        prevY: p.y,
        vx: Math.cos(a) * (580 + lv * 18),
        vy: Math.sin(a) * (580 + lv * 18),
        radius: 8 + Math.min(4, lv * 0.28),
        damage: dmg,
        life: 1.85,
        maxLife: 1.85,
        fromEnemy: false,
        color: '#F472B6',
        pierce: 2 + Math.floor(lv * 0.6),
        hitIds: new Set<number>(),
      });
    }
    this.sound.playChain();
  }

  private fireLaserRing(lv: number): void {
    const p = this.player;
    const beams = Math.min(12, 3 + Math.ceil(lv * 0.65));
    const length = 210 + lv * 18;
    const width = 10 + Math.min(12, lv * 0.8);
    const dmg = p.baseDamage * (1.3 + lv * 0.3) * this.getDamageMult();
    const spinOff = this.time * 1.4;
    this.sound.playEmp();
    this.addShockwave(p.x, p.y, 90 + lv * 6, '#06B6D4', 0.34, 4);
    for (let k = 0; k < beams; k++) {
      const a = spinOff + (k * Math.PI * 2) / beams;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      this.lasers.push({
        x1: p.x + dx * 16,
        y1: p.y + dy * 16,
        x2: p.x + dx * length,
        y2: p.y + dy * length,
        angle: a,
        life: 0.22,
        maxLife: 0.22,
        width,
        color: k % 2 === 0 ? '#06B6D4' : '#67E8F9',
      });
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const proj = (e.x - p.x) * dx + (e.y - p.y) * dy;
        const perp = Math.abs((e.x - p.x) * -dy + (e.y - p.y) * dx);
        if (proj >= 0 && proj <= length + e.radius && perp <= width * 0.5 + e.radius) {
          this.damageEnemy(e, dmg, '#67E8F9', lv >= 6, false);
        }
      }
    }
  }

  private fireHomingArc(lv: number, nearest: EnemyEntity): void {
    const p = this.player;
    const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    const count = Math.min(10, 1 + Math.ceil(lv * 0.65));
    const dmg = p.baseDamage * (0.95 + lv * 0.2) * this.getDamageMult();
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const spread = 0.35 + (i * 0.08);
      const a = baseAngle + side * spread;
      this.bullets.push({
        x: p.x + Math.cos(a) * 16,
        y: p.y + Math.sin(a) * 16,
        prevX: p.x,
        prevY: p.y,
        vx: Math.cos(a) * (490 + lv * 16),
        vy: Math.sin(a) * (490 + lv * 16),
        radius: 5.8,
        damage: dmg,
        life: 2.1,
        maxLife: 2.1,
        fromEnemy: false,
        color: '#C084FC',
        pierce: 1 + Math.floor(lv / 4),
        hitIds: new Set<number>(),
        homing: true,
        homingTimer: 2.0,
        curveRate: 6.2 + lv * 0.25,
      });
    }
    this.sound.playChain();
  }

  private fireNanoBees(lv: number, nearest: EnemyEntity): void {
    const p = this.player;
    const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    const count = Math.min(12, 1 + Math.ceil(lv * 0.72));
    const dmg = p.baseDamage * (0.85 + lv * 0.22) * this.getDamageMult();
    for (let i = 0; i < count; i++) {
      const a = baseAngle + (Math.random() - 0.5) * 1.4;
      this.bullets.push({
        x: p.x + Math.cos(a) * 18,
        y: p.y + Math.sin(a) * 18,
        prevX: p.x,
        prevY: p.y,
        vx: Math.cos(a) * (430 + lv * 18),
        vy: Math.sin(a) * (430 + lv * 18),
        radius: 5.2,
        damage: dmg,
        life: 2.6,
        maxLife: 2.6,
        fromEnemy: false,
        color: '#4ADE80',
        pierce: 1 + Math.floor(lv / 3),
        hitIds: new Set<number>(),
        homing: true,
        homingTimer: 2.5,
        curveRate: 7.5 + lv * 0.25,
      });
    }
  }

  private fireCometRain(lv: number): void {
    const p = this.player;
    const count = Math.min(9, 1 + Math.floor(lv * 0.55));
    const dmg = p.baseDamage * (1.9 + lv * 0.42) * this.getDamageMult();
    for (let i = 0; i < count; i++) {
      const target = this.enemies[Math.floor(Math.random() * this.enemies.length)];
      const tx = target ? target.x + (Math.random() - 0.5) * 55 : p.x + (Math.random() - 0.5) * 260;
      const ty = target ? target.y + (Math.random() - 0.5) * 55 : p.y + (Math.random() - 0.5) * 260;
      this.meteors.push({
        id: this.nextId++,
        x: this.clampArenaCoord(tx, 75),
        y: this.clampArenaCoord(ty, 75),
        targetRadius: 78 + lv * 8,
        timer: 0.48 + i * 0.12,
        duration: 0.48 + i * 0.12,
        damage: dmg,
        fromEnemy: false,
        color: '#818CF8',
      });
    }
  }

  private fireMeteorShower(lv: number): void {
    const p = this.player;
    const count = lv;
    const dmg = p.baseDamage * (1.8 + lv * 0.45) * this.getDamageMult();
    for (let i = 0; i < count; i++) {
      const target = this.enemies[Math.floor(Math.random() * this.enemies.length)];
      const tx = target ? target.x + (Math.random() - 0.5) * 60 : p.x + (Math.random() - 0.5) * 280;
      const ty = target ? target.y + (Math.random() - 0.5) * 60 : p.y + (Math.random() - 0.5) * 280;
      this.meteors.push({
        id: this.nextId++,
        x: this.clampArenaCoord(tx, 75),
        y: this.clampArenaCoord(ty, 75),
        targetRadius: 72 + lv * 12,
        timer: 0.55 + i * 0.14,
        duration: 0.55 + i * 0.14,
        damage: dmg,
        fromEnemy: false,
        color: lv >= 4 ? '#FACC15' : '#EF4444',
      });
    }
  }

  private firePrismShards(lv: number, nearest: EnemyEntity): void {
    const p = this.player;
    const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    const bounces = lv >= 5 ? 7 : lv >= 3 ? 5 : lv >= 2 ? 4 : 3;
    const dmg = p.baseDamage * (1.0 + lv * 0.22) * this.getDamageMult();
    for (let i = 0; i < lv; i++) {
      const off = (i - (lv - 1) * 0.5) * 0.22;
      const a = baseAngle + off;
      this.bullets.push({
        x: p.x + Math.cos(a) * 18,
        y: p.y + Math.sin(a) * 18,
        prevX: p.x,
        prevY: p.y,
        vx: Math.cos(a) * 610,
        vy: Math.sin(a) * 610,
        radius: 6.5,
        damage: dmg,
        life: 2.2,
        maxLife: 2.2,
        fromEnemy: false,
        color: i % 2 === 0 ? '#38BDF8' : '#E879F9',
        pierce: 1,
        hitIds: new Set<number>(),
        ricochet: bounces,
        isPrismShard: true,
      });
    }
    this.sound.playChain();
  }

  private fireSonicPulse(lv: number, radius: number): void {
    const p = this.player;
    const dmg = p.baseDamage * (1.35 + lv * 0.35) * this.getDamageMult();
    this.sound.playEmp();
    this.addShockwave(p.x, p.y, radius, '#14B8A6', 0.48, 7);
    this.addRipple(p.x, p.y, radius * 1.4, '#5EEAD4', 0.8);
    this.shakeMag = Math.max(this.shakeMag, 5);

    if (lv >= 3) {
      for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
        const b = this.bullets[bi];
        if (b.fromEnemy && Math.hypot(b.x - p.x, b.y - p.y) <= radius) {
          this.addParticle(b.x, b.y, 0, 0, 4, '#5EEAD4', 0.2, 'spark');
          this.bullets.splice(bi, 1);
        }
      }
    }

    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d <= radius + e.radius) {
        this.damageEnemy(e, dmg, '#5EEAD4', lv === 5, false);
        if (e.kind !== 'boss') {
          const push = e.kind === 'miniboss' ? 40 : 120 + lv * 18;
          e.x = this.clampArenaCoord(e.x + (dx / d) * push, e.radius + 8);
          e.y = this.clampArenaCoord(e.y + (dy / d) * push, e.radius + 8);
          if (lv >= 5) e.stunTimer = Math.max(e.stunTimer, 1.1);
        }
      }
    }
  }

  private updateMeteors(dt: number): void {
    const p = this.player;
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.timer -= dt;
      if (m.timer > 0) continue;
      this.meteors.splice(i, 1);
      this.sound.playBossSlam();
      this.shakeMag = Math.max(this.shakeMag, m.fromEnemy ? 6.5 : 5);
      this.addShockwave(m.x, m.y, m.targetRadius * 1.15, m.color, 0.44, 6);
      this.spawnExplosion(m.x, m.y, m.color, 18, 1.5);
      if (m.fromEnemy) {
        if (Math.hypot(p.x - m.x, p.y - m.y) <= m.targetRadius + p.radius * 0.5) {
          this.damagePlayer(m.damage);
        }
      } else {
        for (const e of this.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - m.x, e.y - m.y) <= m.targetRadius + e.radius) {
            this.damageEnemy(e, m.damage, '#FDBA74', true, false);
            e.burnTimer = Math.max(e.burnTimer ?? 0, 2.2);
          }
        }
      }
    }
  }

  private updateHazardWells(dt: number): void {
    const p = this.player;
    for (let i = this.hazardWells.length - 1; i >= 0; i--) {
      const w = this.hazardWells[i];
      w.life -= dt;
      w.tickTimer -= dt;
      const dx = w.x - p.x;
      const dy = w.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (w.kind === 'gravity' && dist < w.radius + 45) {
        const pull = (1 - dist / (w.radius + 45)) * 165;
        p.x = this.clampArenaCoord(p.x + (dx / dist) * pull * dt, p.radius + 8);
        p.y = this.clampArenaCoord(p.y + (dy / dist) * pull * dt, p.radius + 8);
        if (w.tickTimer <= 0 && dist < w.radius * 0.72) {
          w.tickTimer = 0.55;
          this.damagePlayer(w.damage);
        }
      } else if (w.kind === 'tesla' && w.tickTimer <= 0) {
        w.tickTimer = 0.9;
        this.addShockwave(w.x, w.y, w.radius, '#22D3EE', 0.34, 4);
        if (dist <= w.radius + p.radius * 0.5) {
          this.damagePlayer(w.damage);
        }
      } else if (w.kind === 'prismBeacon' && w.tickTimer <= 0) {
        w.tickTimer = 1.25;
        for (let k = 0; k < 4; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: w.x,
            y: w.y,
            radius: 0,
            angle: (k * Math.PI) / 2 + w.life * 0.7,
            length: 440,
            width: 34,
            timer: 0.65,
            duration: 0.65,
            damage: w.damage,
            color: k % 2 === 0 ? '#22D3EE' : '#E879F9',
            detonated: false,
          });
        }
      }

      if (w.life <= 0) {
        this.addShockwave(w.x, w.y, w.radius * 0.8, w.color, 0.3, 3);
        this.hazardWells.splice(i, 1);
      }
    }
  }

  private spawnMiniBoss(): void {
    if (this.enemies.some((e) => e.kind === 'miniboss')) return;
    const arch = MINIBOSS_ARCHETYPES[Math.floor(Math.random() * MINIBOSS_ARCHETYPES.length)];
    const meta = MINIBOSS_META[arch];
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.min(480, Math.max(this.width, this.height) * 0.45 + 80);
    const x = this.clampArenaCoord(this.player.x + Math.cos(angle) * dist, 110);
    const y = this.clampArenaCoord(this.player.y + Math.sin(angle) * dist, 110);
    const w = this.wave;
    const maxHp = Math.round(1200 + w * 260);
    const maxShield = w >= 31 ? Math.round(maxHp * 1.15) : 0;

    this.enemies.push({
      id: this.nextId++,
      kind: 'miniboss',
      miniBossArchetype: arch,
      miniBossName: meta.name,
      miniBossAttackTimer: 1.4,
      miniBossPatternIndex: 0,
      miniBossDashActive: 0,
      miniBossDashDirX: 1,
      miniBossDashDirY: 0,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
      spin: 0,
      radius: 40,
      hp: maxHp,
      maxHp,
      shield: maxShield,
      maxShield,
      shieldHitFlash: 0,
      speed: arch === 'executor' || arch === 'phantomking' || arch === 'crimsonduke' || arch === 'neonsamura' ? 156 : arch === 'colossus' || arch === 'juggernautx' ? 104 : 128,
      damage: 95 + w * 16,
      xpValue: 220 + w * 30,
      coinValue: 130 + w * 28,
      color: meta.primary,
      coreColor: meta.core,
      hitFlash: 0,
      stunTimer: 0,
      slowTimer: 0,
      shootTimer: 0,
      telegraphTimer: 0,
      telegraphAngle: 0,
      dashTimer: 0,
      dashActiveTimer: 0,
      dashDirX: 1,
      dashDirY: 0,
      shieldAngle: 0,
      armFuseTimer: 0,
      orbitalHitCooldown: 0,
      squash: 0,
    });

    this.sound.playBossSpawn();
    this.bossAlert = `MINI-CHEFE: ${meta.name}!`;
    this.bossAlertTimer = 2.6;
    this.shakeMag = Math.max(this.shakeMag, 10);
    this.addShockwave(x, y, 180, meta.primary, 0.55, 6);
    this.addRipple(x, y, 360, meta.primary, 0.75);
    this.emitHud();
  }

  private updateSawBlades(dt: number): void {
    const p = this.player;
    const lv = p.upgrades.saw;
    if (lv <= 0) return;

    p.sawAngle += dt * (2.6 + lv * 0.45);
    const count = lv >= 5 ? 4 : lv >= 3 ? 3 : lv >= 2 ? 2 : 1;
    const orbitR = 104 + lv * 6;
    const sawR = 15 + lv * 1.5;
    const dmg = p.baseDamage * (0.9 + lv * 0.32) * this.getDamageMult() * dt * 5.2;

    for (let i = 0; i < count; i++) {
      const a = p.sawAngle + (i * Math.PI * 2) / count;
      const sx = p.x + Math.cos(a) * orbitR;
      const sy = p.y + Math.sin(a) * orbitR;

      // Level 4+ buzzsaws shred incoming enemy bullets!
      if (lv >= 4) {
        for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
          const b = this.bullets[bi];
          if (!b.fromEnemy) continue;
          if (Math.hypot(b.x - sx, b.y - sy) <= sawR + b.radius + 4) {
            this.addParticle(b.x, b.y, (Math.random() - 0.5) * 90, (Math.random() - 0.5) * 90, 3, '#FCA5A5', 0.2, 'spark');
            this.bullets.splice(bi, 1);
          }
        }
      }

      if (this.phase === 'playing') {
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          if (Math.hypot(e.x - sx, e.y - sy) <= sawR + e.radius) {
            if (Math.random() < dt * 10) {
              this.damageEnemy(e, dmg, '#F43F5E', lv === 5 && Math.random() < 0.25, false);
              this.addParticle(e.x, e.y, (Math.random() - 0.5) * 140, (Math.random() - 0.5) * 140, 3, '#FDA4AF', 0.22, 'spark');
            }
          }
        }
      }
    }
  }

  private fireBlackHole(lv: number): void {
    const p = this.player;
    const target = this.findNearestEnemy(p.x, p.y);
    const tx = target ? target.x : p.x + Math.cos(p.aimAngle) * 180;
    const ty = target ? target.y : p.y + Math.sin(p.aimAngle) * 180;
    const life = 2.6 + lv * 0.45;
    this.blackHoles.push({
      id: this.nextId++,
      x: this.clampArenaCoord(tx, 90),
      y: this.clampArenaCoord(ty, 90),
      vx: 0,
      vy: 0,
      radius: 115 + lv * 22,
      pullRadius: 145 + lv * 26,
      life,
      maxLife: life,
      tickTimer: 0.15,
      damage: p.baseDamage * (0.85 + lv * 0.28) * this.getDamageMult(),
    });
    this.sound.playBlackHole();
    this.addShockwave(tx, ty, 110 + lv * 18, '#A855F7', 0.45, 4);
  }

  private updateBlackHoles(dt: number): void {
    for (let i = this.blackHoles.length - 1; i >= 0; i--) {
      const bh = this.blackHoles[i];
      bh.life -= dt;
      bh.tickTimer -= dt;

      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const dx = bh.x - e.x;
        const dy = bh.y - e.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < bh.radius + e.radius) {
          const pullStrength = e.kind === 'boss' ? 45 : 220;
          e.x = this.clampArenaCoord(e.x + (dx / d) * pullStrength * dt, e.radius + 8);
          e.y = this.clampArenaCoord(e.y + (dy / d) * pullStrength * dt, e.radius + 8);
          if (bh.tickTimer <= 0) {
            this.damageEnemy(e, bh.damage, '#C084FC', false, false);
          }
        }
      }

      if (bh.tickTimer <= 0) bh.tickTimer = 0.28;

      if (bh.life <= 0) {
        // Implosion burst at the end!
        this.sound.playEnemyExplode(true);
        this.addShockwave(bh.x, bh.y, bh.radius * 0.95, '#C084FC', 0.42, 6);
        this.spawnExplosion(bh.x, bh.y, '#A855F7', 16, 1.4);
        for (const e of this.enemies) {
          if (e.hp > 0 && Math.hypot(e.x - bh.x, e.y - bh.y) <= bh.radius * 0.9 + e.radius) {
            this.damageEnemy(e, bh.damage * 2.1, '#E879F9', true, false);
          }
        }
        this.blackHoles.splice(i, 1);
      }
    }
  }

  private fireSolarFlame(lv: number, nearest: EnemyEntity): void {
    const p = this.player;
    const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    const range = 220 + lv * 30;
    const halfCone = 0.48 + lv * 0.06;
    const dmg = p.baseDamage * (0.95 + lv * 0.25) * this.getDamageMult();
    this.sound.playFlame();

    for (let k = 0; k < 10 + lv * 2; k++) {
      const a = baseAngle + (Math.random() - 0.5) * halfCone * 2;
      const spd = 220 + Math.random() * (range * 1.4);
      this.addParticle(
        p.x + Math.cos(baseAngle) * 18,
        p.y + Math.sin(baseAngle) * 18,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        5 + Math.random() * 4,
        Math.random() < 0.45 ? '#FDE047' : '#F97316',
        0.34,
        'circle'
      );
    }

    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > range + e.radius) continue;
      let diff = Math.atan2(dy, dx) - baseAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) <= halfCone) {
        this.damageEnemy(e, dmg, '#FB923C', false, false);
        e.burnTimer = Math.max(e.burnTimer ?? 0, 2.8 + lv * 0.45);
      }
    }
  }

  private spawnLootCrate(): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = 260 + Math.random() * 260;
    const x = this.clampArenaCoord(this.player.x + Math.cos(angle) * dist, 100);
    const y = this.clampArenaCoord(this.player.y + Math.sin(angle) * dist, 100);
    const maxHp = 65 + this.wave * 18;
    this.crates.push({
      id: this.nextId++,
      x,
      y,
      hp: maxHp,
      maxHp,
      radius: 19,
      hitFlash: 0,
      bobPhase: Math.random() * Math.PI * 2,
    });
    this.addShockwave(x, y, 65, '#FACC15', 0.4, 3);
  }

  private updateLootCrates(dt: number): void {
    const p = this.player;
    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i];
      c.hitFlash = Math.max(0, c.hitFlash - dt);
      if (Math.hypot(p.x - c.x, p.y - c.y) <= p.radius + c.radius + 8) {
        this.damageCrate(c, c.hp + 10);
      }
      if (c.hp <= 0) {
        this.crates.splice(i, 1);
      }
    }
  }

  private damageCrate(c: LootCrate, amount: number): void {
    if (c.hp <= 0) return;
    c.hp -= amount;
    c.hitFlash = 0.08;
    if (c.hp <= 0) {
      this.sound.playCrateBreak();
      this.addShockwave(c.x, c.y, 120, '#FACC15', 0.45, 5);
      this.spawnExplosion(c.x, c.y, '#FACC15', 18, 1.4);
      this.addFloatingText(c.x, c.y - 22, 'CAIXA ABERTA!', '#FDE047', 15, true);
      const greed = this.getGreedMult();
      const coins = 4 + Math.min(4, Math.floor(this.wave / 2));
      for (let k = 0; k < coins; k++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 140;
        const val = Math.round((8 + this.wave * 2) * this.getCoinMult() * greed);
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: 3,
          x: c.x,
          y: c.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          value: val,
          radius: 9,
          color: '#FDE047',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 60,
        });
      }
      this.pickups.push({
        id: this.nextId++,
        kind: 'xp',
        tier: 3,
        x: c.x,
        y: c.y,
        vx: (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 60,
        value: 45 + this.wave * 6,
        radius: 9,
        color: '#E879F9',
        bobPhase: 0,
        magnetized: false,
        life: 60,
      });
      this.pickups.push({
        id: this.nextId++,
        kind: 'heal',
        x: c.x,
        y: c.y,
        vx: (Math.random() - 0.5) * 55,
        vy: (Math.random() - 0.5) * 55,
        value: 35,
        radius: 9,
        color: '#34D399',
        bobPhase: 0,
        magnetized: false,
        life: 60,
      });
      this.addOverdriveCharge(15);
    }
  }

  private fireEscortDrones(lv: number): void {
    const p = this.player;
    const count = lv >= 5 ? 4 : lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
    const orbitR = 48;
    const dmg = p.baseDamage * (0.65 + lv * 0.14) * this.getDamageMult();
    const pierce = lv >= 4 ? 2 : 1;
    let fired = false;

    for (let i = 0; i < count; i++) {
      const a = p.droneAngle + (i * Math.PI * 2) / count;
      const dx = p.x + Math.cos(a) * orbitR;
      const dy = p.y + Math.sin(a) * orbitR;
      const tgt = this.findNearestEnemy(dx, dy);
      if (!tgt || Math.hypot(tgt.x - dx, tgt.y - dy) > 540) continue;
      const ang = Math.atan2(tgt.y - dy, tgt.x - dx);
      this.bullets.push({
        x: dx + Math.cos(ang) * 10,
        y: dy + Math.sin(ang) * 10,
        prevX: dx,
        prevY: dy,
        vx: Math.cos(ang) * 690,
        vy: Math.sin(ang) * 690,
        radius: 4.5,
        damage: dmg,
        life: 1.0,
        maxLife: 1.0,
        fromEnemy: false,
        color: '#38BDF8',
        pierce,
        hitIds: new Set<number>(),
      });
      this.addParticle(dx + Math.cos(ang) * 8, dy + Math.sin(ang) * 8, Math.cos(ang) * 90, Math.sin(ang) * 90, 2.4, '#E0F2FE', 0.14, 'spark');
      fired = true;
    }
    if (fired) this.sound.playShoot(2);
  }

  private fireFrostPulse(lv: number, radius: number): void {
    const p = this.player;
    const dmg = p.baseDamage * (1.2 + lv * 0.35) * this.getDamageMult();
    const slowDur = 2.6 + lv * 0.55;
    this.sound.playFrost();
    this.addShockwave(p.x, p.y, radius, '#67E8F9', 0.52, 6);
    if (lv >= 4) {
      this.addShockwave(p.x, p.y, radius * 0.72, '#E0F2FE', 0.38, 4);
    }
    this.addRipple(p.x, p.y, radius * 1.45, '#67E8F9', 0.65);

    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16 + Math.random() * 0.2;
      this.addParticle(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, Math.cos(a) * (180 + lv * 28), Math.sin(a) * (180 + lv * 28), 4.2, '#CFFAFE', 0.45, 'square');
    }

    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) <= radius + e.radius) {
        e.slowTimer = Math.max(e.slowTimer, slowDur);
        this.damageEnemy(e, dmg, '#67E8F9', false, false);
      }
    }

    // Level 3+: shatter nearby enemy projectiles!
    if (lv >= 3) {
      for (const b of this.bullets) {
        if (b.fromEnemy && Math.hypot(b.x - p.x, b.y - p.y) <= radius) {
          this.addParticle(b.x, b.y, 0, 0, 4.5, '#67E8F9', 0.22, 'square');
          b.life = 0;
        }
      }
    }
  }

  private deployTurret(lv: number): void {
    const p = this.player;
    const offA = p.aimAngle + (Math.random() - 0.5) * 1.6;
    const tx = this.clampArenaCoord(p.x + Math.cos(offA) * 58, 70);
    const ty = this.clampArenaCoord(p.y + Math.sin(offA) * 58, 70);
    const dur = 11 + lv * 1.8;
    this.turrets.push({
      id: this.nextId++,
      x: tx,
      y: ty,
      angle: p.aimAngle,
      life: dur,
      maxLife: dur,
      fireCooldown: 0.2,
      damage: p.baseDamage * (0.9 + lv * 0.22) * this.getDamageMult(),
      pierce: lv >= 5 ? 2 : 1,
      burst: lv >= 3 ? 2 : 1,
      color: '#A78BFA',
    });
    this.sound.playTurretDeploy();
    this.addShockwave(tx, ty, 54, '#A78BFA', 0.35, 3);
  }

  private updateTurrets(dt: number): void {
    for (let i = this.turrets.length - 1; i >= 0; i--) {
      const tr = this.turrets[i];
      tr.life -= dt;
      if (tr.life <= 0) {
        this.spawnExplosion(tr.x, tr.y, tr.color, 8, 0.7);
        this.turrets.splice(i, 1);
        continue;
      }

      const tgt = this.findNearestEnemy(tr.x, tr.y);
      if (tgt && Math.hypot(tgt.x - tr.x, tgt.y - tr.y) < 520) {
        tr.angle = lerpAngle(tr.angle, Math.atan2(tgt.y - tr.y, tgt.x - tr.x), 1 - Math.exp(-14 * dt));
        tr.fireCooldown -= dt;
        if (tr.fireCooldown <= 0) {
          tr.fireCooldown = tr.burst >= 2 ? 0.38 : 0.46;
          for (let b = 0; b < tr.burst; b++) {
            const off = (b - (tr.burst - 1) * 0.5) * 0.14;
            const ang = tr.angle + off;
            this.bullets.push({
              x: tr.x + Math.cos(ang) * 16,
              y: tr.y + Math.sin(ang) * 16,
              prevX: tr.x,
              prevY: tr.y,
              vx: Math.cos(ang) * 640,
              vy: Math.sin(ang) * 640,
              radius: 4.8,
              damage: tr.damage,
              life: 1.0,
              maxLife: 1.0,
              fromEnemy: false,
              color: '#C4B5FD',
              pierce: tr.pierce,
              hitIds: new Set<number>(),
            });
          }
          this.addParticle(tr.x + Math.cos(tr.angle) * 18, tr.y + Math.sin(tr.angle) * 18, Math.cos(tr.angle) * 60, Math.sin(tr.angle) * 60, 3, '#EDE9FE', 0.12, 'spark');
        }
      }
    }
  }

  private fireOrbitalLightning(lv: number): void {
    const p = this.player;
    const count = lv >= 5 ? 5 : lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
    const radius = 64 + (lv >= 3 ? 22 : 0);
    const dmg = p.baseDamage * (2.6 + lv * 0.55) * this.getDamageMult();

    // Prioritize strongest nearby enemies (including bosses!)
    const candidates = this.enemies
      .filter((e) => e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 620)
      .sort((a, b) => b.maxHp - a.maxHp);
    if (candidates.length === 0) return;

    this.sound.playThunder();
    this.shakeMag = Math.max(this.shakeMag, 6.5);

    for (let i = 0; i < count; i++) {
      const target = candidates[i % candidates.length];
      const tx = target.x + (i >= candidates.length ? (Math.random() - 0.5) * 90 : 0);
      const ty = target.y + (i >= candidates.length ? (Math.random() - 0.5) * 90 : 0);

      this.pillars.push({
        x: tx,
        y: ty,
        radius,
        life: 0.42,
        maxLife: 0.42,
        color: '#FDE047',
      });
      this.addShockwave(tx, ty, radius * 1.15, '#FDE047', 0.38, 5);
      this.addRipple(tx, ty, radius * 2.1, '#FACC15', 0.6);
      this.spawnExplosion(tx, ty, '#FEF08A', 12, 1.1);

      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        if (Math.hypot(e.x - tx, e.y - ty) <= radius + e.radius) {
          const bossBonus = lv >= 3 && e.kind === 'boss' ? 1.4 : 1.0;
          this.damageEnemy(e, dmg * bossBonus, '#FDE047', true, false);
          e.stunTimer = Math.max(e.stunTimer, 0.25);
        }
      }
    }
  }

  private fireMissiles(lv: number): void {
    const p = this.player;
    const count = lv >= 5 ? 4 : lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
    const splash = 58 + (lv >= 3 ? 22 : 0) + (lv === 5 ? 24 : 0);
    const dmg = p.baseDamage * (1.85 + lv * 0.35) * this.getDamageMult();
    this.sound.playShoot(count + 2);

    for (let i = 0; i < count; i++) {
      const a = p.aimAngle + (i - (count - 1) * 0.5) * 0.7;
      this.missiles.push({
        id: this.nextId++,
        x: p.x + Math.cos(a) * 18,
        y: p.y + Math.sin(a) * 18,
        vx: Math.cos(a) * 260,
        vy: Math.sin(a) * 260,
        angle: a,
        damage: dmg,
        splashRadius: splash,
        life: 3.4,
        turnRate: 4.5 + lv * 0.7,
        speed: 370 + lv * 22,
        trail: [],
      });
    }
  }

  private updateMissiles(dt: number): void {
    for (let i = this.missiles.length - 1; i >= 0; i--) {
      const m = this.missiles[i];
      m.life -= dt;
      if (m.life <= 0) {
        this.detonateMissile(m);
        this.missiles.splice(i, 1);
        continue;
      }

      const tgt = this.findNearestEnemy(m.x, m.y);
      if (tgt) {
        const desired = Math.atan2(tgt.y - m.y, tgt.x - m.x);
        m.angle = lerpAngle(m.angle, desired, Math.min(1, m.turnRate * dt));
      }

      m.vx = Math.cos(m.angle) * m.speed;
      m.vy = Math.sin(m.angle) * m.speed;
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 12) m.trail.shift();

      let hit = false;
      for (const e of this.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - m.x, e.y - m.y) <= e.radius + 12) {
          hit = true;
          break;
        }
      }
      if (hit) {
        this.detonateMissile(m);
        this.missiles.splice(i, 1);
      }
    }
  }

  private detonateMissile(m: MissileEntity): void {
    this.sound.playEnemyExplode(true);
    this.addShockwave(m.x, m.y, m.splashRadius, '#F97316', 0.36, 4.5);
    this.addRipple(m.x, m.y, m.splashRadius * 2.1, '#F97316', 0.5);
    this.spawnExplosion(m.x, m.y, '#FB923C', 14, 1.25);

    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (Math.hypot(e.x - m.x, e.y - m.y) <= m.splashRadius + e.radius) {
        this.damageEnemy(e, m.damage, '#FED7AA', true, false);
      }
    }
  }

  private fireEmpNova(lv: number, radius: number): void {
    const p = this.player;
    const dmg = p.baseDamage * (1.3 + lv * 0.32) * (lv >= 4 ? 1.4 : 1.0) * this.getDamageMult();
    this.sound.playChain();
    this.addShockwave(p.x, p.y, radius, '#818CF8', 0.48, 7);
    this.addShockwave(p.x, p.y, radius * 0.72, '#C7D2FE', 0.34, 4);
    this.addRipple(p.x, p.y, radius * 1.9, '#818CF8', 0.75);
    this.shakeMag = Math.max(this.shakeMag, 4.5);

    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d <= radius + e.radius) {
        this.damageEnemy(e, dmg, '#C7D2FE', false, false);
        if (lv >= 3) e.stunTimer = Math.max(e.stunTimer, e.kind === 'boss' ? 0.1 : 0.45);
        if (e.kind !== 'boss') {
          e.x = this.clampArenaCoord(e.x + (dx / d) * 38, e.radius + 8);
          e.y = this.clampArenaCoord(e.y + (dy / d) * 38, e.radius + 8);
        }
      }
    }
  }

  private fireBoomerangBlades(lv: number, nearest: EnemyEntity): void {
    const p = this.player;
    const count = lv >= 5 ? 4 : lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
    const baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    const dmg = p.baseDamage * (1.2 + lv * 0.24) * (lv >= 3 ? 1.35 : 1.0) * this.getDamageMult();
    const speed = 440 + lv * 24;
    const radius = 16 + (lv >= 3 ? 5 : 0);

    for (let i = 0; i < count; i++) {
      const a = baseAngle + (i * Math.PI * 2) / count;
      this.blades.push({
        id: this.nextId++,
        x: p.x,
        y: p.y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        angle: a,
        spin: 0,
        radius,
        damage: dmg,
        life: 1.55,
        maxLife: 1.55,
        returning: false,
        hitCooldowns: new Map<number, number>(),
      });
    }
    this.sound.playShoot(2);
  }

  private updateBlades(dt: number): void {
    const p = this.player;
    for (let i = this.blades.length - 1; i >= 0; i--) {
      const b = this.blades[i];
      b.life -= dt;
      b.spin += dt * 15;

      if (b.life < b.maxLife * 0.56) {
        b.returning = true;
      }

      if (b.returning) {
        const dx = p.x - b.x;
        const dy = p.y - b.y;
        const d = Math.hypot(dx, dy) || 1;
        const pull = 560;
        b.vx += ((dx / d) * pull - b.vx) * Math.min(1, 9 * dt);
        b.vy += ((dy / d) * pull - b.vy) * Math.min(1, 9 * dt);
        if (d < 26 && b.life < b.maxLife * 0.45) {
          this.blades.splice(i, 1);
          continue;
        }
      } else {
        b.vx *= Math.exp(-1.1 * dt);
        b.vy *= Math.exp(-1.1 * dt);
      }

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      for (const [id, cd] of b.hitCooldowns) {
        if (cd - dt <= 0) b.hitCooldowns.delete(id);
        else b.hitCooldowns.set(id, cd - dt);
      }

      for (const e of this.enemies) {
        if (e.hp <= 0 || b.hitCooldowns.has(e.id)) continue;
        if (Math.hypot(e.x - b.x, e.y - b.y) <= e.radius + b.radius) {
          b.hitCooldowns.set(e.id, 0.24);
          this.damageEnemy(e, b.damage, '#5EEAD4', false, false);
        }
      }

      if (b.life <= 0) this.blades.splice(i, 1);
    }
  }

  private spawnPlayerVolley(silent: boolean): void {
    const p = this.player;
    const ms = p.upgrades.multishot;
    const count = 1 + ms;
    const speed = 720;
    const dmgBonus = ms >= 4 ? 1.25 : ms >= 2 ? 1.15 : 1.0;
    const damage = p.baseDamage * dmgBonus * this.getDamageMult();
    const spreadStep = count <= 2 ? 0.13 : Math.min(0.16, 0.56 / count);

    p.muzzleFlash = 0.08;
    p.recoil = 1.0;
    if (!silent) this.sound.playShoot(count);

    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) * 0.5) * spreadStep;
      const a = p.aimAngle + offset;
      const bx = p.x + Math.cos(p.aimAngle) * 18;
      const by = p.y + Math.sin(p.aimAngle) * 18;
      this.bullets.push({
        x: bx,
        y: by,
        prevX: bx,
        prevY: by,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        radius: 4.5,
        damage,
        life: 0.95,
        maxLife: 0.95,
        fromEnemy: false,
        color: '#22D3EE',
        pierce: ms >= 5 ? 2 : 1,
        hitIds: new Set<number>(),
      });
    }
  }

  private firePlasmaStorm(nearest: EnemyEntity): void {
    const p = this.player;
    const aim = Math.atan2(nearest.y - p.y, nearest.x - p.x);
    p.aimAngle = aim;
    p.muzzleFlash = 0.08;
    p.recoil = 0.6;
    p.plasmaActiveTimer = 0.16;

    this.plasmaSoundTimer -= 0.12;
    if (this.plasmaSoundTimer <= 0) {
      this.plasmaSoundTimer = 0.2;
      this.sound.playPlasmaBeam();
    }

    const angles = [aim, aim - 0.19, aim + 0.19];
    const beamLen = 780;
    const beamHalfWidth = 17;
    const beamDamage = p.baseDamage * 1.48 * this.getDamageMult();

    const hitChainCandidates: EnemyEntity[] = [];

    for (const a of angles) {
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const x1 = p.x + dx * 18;
      const y1 = p.y + dy * 18;
      const x2 = x1 + dx * beamLen;
      const y2 = y1 + dy * beamLen;

      this.lasers.push({
        x1,
        y1,
        x2,
        y2,
        angle: a,
        life: 0.11,
        maxLife: 0.11,
        width: 11,
        color: '#22D3EE',
      });

      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const proj = (e.x - x1) * dx + (e.y - y1) * dy;
        if (proj < -e.radius || proj > beamLen + e.radius) continue;
        const perp = Math.abs((e.x - x1) * -dy + (e.y - y1) * dx);
        if (perp <= beamHalfWidth + e.radius) {
          this.damageEnemy(e, beamDamage, '#FACC15', true, false);
          if (Math.random() < 0.35) {
            this.addParticle(e.x, e.y, (Math.random() - 0.5) * 180, (Math.random() - 0.5) * 180, 3, '#FEF08A', 0.2, 'spark');
          }
          if (hitChainCandidates.length < 3 && Math.random() < 0.28) {
            hitChainCandidates.push(e);
          }
        }
      }
    }

    for (const src of hitChainCandidates) {
      if (src.hp > 0) this.spawnMiniArcFrom(src);
    }
  }

  private spawnMiniArcFrom(src: EnemyEntity): void {
    let best: EnemyEntity | null = null;
    let bestD = 185;
    for (const e of this.enemies) {
      if (e.id === src.id || e.hp <= 0) continue;
      const d = Math.hypot(e.x - src.x, e.y - src.y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    if (!best) return;
    this.chains.push({
      points: buildJaggedArc(src.x, src.y, best.x, best.y, 4, 14),
      life: 0.14,
      maxLife: 0.14,
      color: '#FACC15',
      width: 2.2,
    });
    this.damageEnemy(best, this.player.baseDamage * 0.72 * this.getDamageMult(), '#FACC15', false, false);
  }

  private fireChainLightning(first: EnemyEntity, lv: number): void {
    const jumps = lv === 5 ? 8 : lv + 2;
    const dmgMult = lv >= 3 ? 1.35 : 1.0;
    const dmg = this.player.baseDamage * (1.15 + lv * 0.22) * dmgMult * this.getDamageMult();
    const hit = new Set<number>();

    let currX = this.player.x;
    let currY = this.player.y;
    let target: EnemyEntity | null = first;

    this.sound.playChain();

    for (let i = 0; i < jumps && target; i++) {
      hit.add(target.id);
      this.chains.push({
        points: buildJaggedArc(currX, currY, target.x, target.y, 5, 18),
        life: 0.2,
        maxLife: 0.2,
        color: lv >= 5 ? '#7DD3FC' : '#38BDF8',
        width: 3.2,
      });

      this.damageEnemy(target, dmg * Math.pow(0.92, i), '#7DD3FC', i === 0, false);
      if (lv >= 4) {
        target.stunTimer = Math.max(target.stunTimer, target.kind === 'boss' ? 0.06 : 0.22);
      }
      this.addParticle(target.x, target.y, (Math.random() - 0.5) * 140, (Math.random() - 0.5) * 140, 3.5, '#BAE6FD', 0.22, 'spark');

      currX = target.x;
      currY = target.y;

      let next: EnemyEntity | null = null;
      let bestDist = 235;
      for (const e of this.enemies) {
        if (hit.has(e.id) || e.hp <= 0) continue;
        const d = Math.hypot(e.x - currX, e.y - currY);
        if (d < bestDist) {
          bestDist = d;
          next = e;
        }
      }
      target = next;
    }
  }

  private updateOrbitals(dt: number, isDemo: boolean): void {
    const p = this.player;
    const lv = p.upgrades.orbital;
    if (lv <= 0) return;

    const rotSpeed = 2.45 + lv * 0.48;
    p.orbitalAngle += rotSpeed * dt;

    const count = Math.min(6, lv + 1);
    const orbitRadius = 56 + (lv >= 4 ? 14 : 0) + (lv === 5 ? 8 : 0);
    const orbRadius = 11 + (lv >= 3 ? 2 : 0) + (lv === 5 ? 2 : 0);
    const orbDmg = p.baseDamage * (0.95 + lv * 0.28) * (lv >= 3 ? 1.3 : 1.0) * this.getDamageMult();

    for (let i = 0; i < count; i++) {
      const a = p.orbitalAngle + (i * Math.PI * 2) / count;
      const ox = p.x + Math.cos(a) * orbitRadius;
      const oy = p.y + Math.sin(a) * orbitRadius;

      for (const e of this.enemies) {
        if (e.hp <= 0 || e.orbitalHitCooldown > 0) continue;
        if (Math.hypot(e.x - ox, e.y - oy) <= e.radius + orbRadius) {
          e.orbitalHitCooldown = 0.26;
          if (isDemo) {
            e.hitFlash = 0.08;
            e.squash = 0.6;
            e.hp -= 12;
            if (e.hp <= 0) this.spawnExplosion(e.x, e.y, e.color, 9, 0.9);
          } else {
            this.damageEnemy(e, orbDmg, lv === 5 ? '#FACC15' : '#E879F9', lv === 5, false);
            this.addParticle(ox, oy, (Math.random() - 0.5) * 140, (Math.random() - 0.5) * 140, 3.2, '#F0ABFC', 0.2, 'spark');
          }
        }
      }
    }

    if (isDemo) this.enemies = this.enemies.filter((e) => e.hp > 0);
  }

  private updateEnemies(dt: number): void {
    const p = this.player;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }

      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.shieldHitFlash = Math.max(0, (e.shieldHitFlash ?? 0) - dt);
      e.stunTimer = Math.max(0, e.stunTimer - dt);
      e.slowTimer = Math.max(0, e.slowTimer - dt);
      e.orbitalHitCooldown = Math.max(0, e.orbitalHitCooldown - dt);
      e.squash = Math.max(0, e.squash - dt * 6);
      e.spin += dt * (e.kind === 'tank' || e.kind === 'juggernaut' ? 1.1 : e.kind === 'laserdrone' || e.kind === 'vortex' ? 2.9 : 2.1);

      // Solar Flame Burn DoT!
      if ((e.burnTimer ?? 0) > 0) {
        e.burnTimer = Math.max(0, (e.burnTimer ?? 0) - dt);
        e.burnAccum = (e.burnAccum ?? 0) + dt;
        if (e.burnAccum >= 0.38) {
          e.burnAccum = 0;
          this.damageEnemy(e, 10 + this.player.upgrades.flame * 7, '#F97316', false, false);
          if (e.hp <= 0) {
            this.enemies.splice(i, 1);
            continue;
          }
        }
      }

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const dirX = dx / dist;
      const dirY = dy / dist;
      e.angle = Math.atan2(dy, dx);

      const waveSlow = this.activeWaveAbility?.id === 'cryoAura' ? 0.8 : 1.0;
      const frostSlow = e.slowTimer > 0 ? Math.max(0.35, 0.62 - this.player.upgrades.frost * 0.055) : 1.0;
      const slowFactor = waveSlow * frostSlow * (e.stunTimer > 0 ? 0.2 : 1.0);
      const moveSpeed = e.speed * slowFactor;
      const atkRateMult = e.elitePower === 'fury' ? 1.38 : 1.0;

      if (e.kind === 'shooter') {
        if (dist < 220) {
          e.vx = -dirX * moveSpeed * 0.72;
          e.vy = -dirY * moveSpeed * 0.72;
        } else if (dist > 340) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.75;
          e.vy = dirX * moveSpeed * 0.75;
        }

        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx *= 0.2;
          e.vy *= 0.2;
          if (e.telegraphTimer <= 0) {
            if (this.wave >= 4 || e.elite) {
              for (const off of [-0.18, 0, 0.18]) {
                this.fireEnemyBullet(e.x, e.y, e.telegraphAngle + off, 360, e.damage, '#A3E635', 6);
              }
            } else {
              this.fireEnemyBullet(e.x, e.y, e.telegraphAngle, 355, e.damage, '#A3E635', 6);
            }
          }
        } else {
          e.shootTimer -= dt * slowFactor * atkRateMult;
          if (e.shootTimer <= 0 && dist < 580) {
            e.shootTimer = 2.7 + Math.random() * 1.1;
            e.telegraphTimer = 0.56;
            e.telegraphAngle = e.angle;
          }
        }
      } else if (e.kind === 'sniper') {
        if (dist < 300) {
          e.vx = -dirX * moveSpeed * 0.9;
          e.vy = -dirY * moveSpeed * 0.9;
        } else if (dist > 470) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.45;
          e.vy = dirX * moveSpeed * 0.45;
        }

        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx *= 0.1;
          e.vy *= 0.1;
          if (e.telegraphTimer > 0.25) {
            e.telegraphAngle = lerpAngle(e.telegraphAngle, e.angle, 1 - Math.exp(-10 * dt));
          }
          if (e.telegraphTimer <= 0) {
            this.sound.playSniper();
            if (e.elite || this.wave >= 5) {
              this.fireEnemyBullet(e.x, e.y, e.telegraphAngle - 0.06, 650, e.damage, '#F43F5E', 7);
              this.fireEnemyBullet(e.x, e.y, e.telegraphAngle + 0.06, 650, e.damage, '#F43F5E', 7);
            } else {
              this.fireEnemyBullet(e.x, e.y, e.telegraphAngle, 650, e.damage, '#F43F5E', 7);
            }
            this.addParticle(e.x + Math.cos(e.telegraphAngle) * 18, e.y + Math.sin(e.telegraphAngle) * 18, Math.cos(e.telegraphAngle) * 120, Math.sin(e.telegraphAngle) * 120, 4.5, '#FDA4AF', 0.22, 'spark');
          }
        } else {
          e.shootTimer -= dt * slowFactor * atkRateMult;
          if (e.shootTimer <= 0 && dist < 660) {
            e.shootTimer = 3.1 + Math.random() * 1.2;
            e.telegraphTimer = 0.82;
            e.telegraphAngle = e.angle;
          }
        }
      } else if (e.kind === 'mortar') {
        if (dist < 260) {
          e.vx = -dirX * moveSpeed * 0.65;
          e.vy = -dirY * moveSpeed * 0.65;
        } else if (dist > 430) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = dirY * moveSpeed * 0.55;
          e.vy = -dirX * moveSpeed * 0.55;
        }

        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 640) {
          e.shootTimer = 3.3 + Math.random() * 1.2;
          const shells = e.elite || this.wave >= 4 ? 2 : 1;
          for (let k = 0; k < shells; k++) {
            const leadX = p.x + p.vx * (0.42 + k * 0.25) + (Math.random() - 0.5) * 90;
            const leadY = p.y + p.vy * (0.42 + k * 0.25) + (Math.random() - 0.5) * 90;
            this.telegraphs.push({
              id: this.nextId++,
              kind: 'circle',
              x: this.clampArenaCoord(leadX, 85),
              y: this.clampArenaCoord(leadY, 85),
              radius: 72,
              angle: 0,
              length: 0,
              width: 0,
              timer: 1.15,
              duration: 1.15,
              damage: e.damage,
              color: '#F59E0B',
              detonated: false,
            });
          }
          this.addShockwave(e.x, e.y, 44, '#F59E0B', 0.25, 3);
        }
      } else if (e.kind === 'twin') {
        if (dist < 200) {
          e.vx = -dirX * moveSpeed * 0.75;
          e.vy = -dirY * moveSpeed * 0.75;
        } else if (dist > 330) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          const strafeSign = e.id % 2 === 0 ? 1 : -1;
          e.vx = -dirY * moveSpeed * 0.9 * strafeSign;
          e.vy = dirX * moveSpeed * 0.9 * strafeSign;
        }

        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 560) {
          e.shootTimer = 2.05 + Math.random() * 0.8;
          e.altShot = !e.altShot;
          const base = e.angle;
          const offsets = e.elite || this.wave >= 4 ? [-0.24, 0, 0.24] : [-0.17, 0.17];
          for (const off of offsets) {
            this.fireEnemyBullet(
              e.x + Math.cos(base + off * 4) * 10,
              e.y + Math.sin(base + off * 4) * 10,
              base + off,
              325,
              e.damage,
              '#38BDF8',
              5.8
            );
          }
        }
      } else if (e.kind === 'laserdrone') {
        if (dist < 230) {
          e.vx = -dirX * moveSpeed * 0.65;
          e.vy = -dirY * moveSpeed * 0.65;
        } else if (dist > 370) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = dirY * moveSpeed * 0.6;
          e.vy = -dirX * moveSpeed * 0.6;
        }

        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx *= 0.25;
          e.vy *= 0.25;
          if (e.telegraphTimer <= 0) {
            const base = e.spin;
            const rays = e.elite || this.wave >= 4 ? 6 : 4;
            for (let k = 0; k < rays; k++) {
              this.fireEnemyBullet(e.x, e.y, base + (k * Math.PI * 2) / rays, 285, e.damage, '#C084FC', 6.5);
            }
            this.addShockwave(e.x, e.y, 58, '#C084FC', 0.3, 3.5);
          }
        } else {
          e.shootTimer -= dt * slowFactor * atkRateMult;
          if (e.shootTimer <= 0 && dist < 580) {
            e.shootTimer = 2.7 + Math.random() * 0.9;
            e.telegraphTimer = 0.6;
          }
        }
      } else if (e.kind === 'medic') {
        // Keeps distance and heals injured nearby enemies with green energy tether!
        if (dist < 240) {
          e.vx = -dirX * moveSpeed * 0.85;
          e.vy = -dirY * moveSpeed * 0.85;
        } else if (dist > 390) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.6;
          e.vy = dirX * moveSpeed * 0.6;
        }
        e.shootTimer -= dt * slowFactor;
        if (e.shootTimer <= 0) {
          e.shootTimer = 1.6;
          let patient: EnemyEntity | null = null;
          let bestRatio = 0.96;
          for (const ally of this.enemies) {
            if (ally.id === e.id || ally.hp <= 0 || ally.kind === 'boss') continue;
            if (Math.hypot(ally.x - e.x, ally.y - e.y) < 250) {
              const r = ally.hp / Math.max(1, ally.maxHp);
              if (r < bestRatio) {
                bestRatio = r;
                patient = ally;
              }
            }
          }
          if (patient) {
            patient.hp = Math.min(patient.maxHp, patient.hp + patient.maxHp * 0.22);
            this.healTethers.push({ x1: e.x, y1: e.y, x2: patient.x, y2: patient.y, life: 0.42, maxLife: 0.42 });
          }
        }
      } else if (e.kind === 'vortex') {
        // Gently drags player toward itself inside gravity aura!
        e.vx = dirX * moveSpeed * 0.85;
        e.vy = dirY * moveSpeed * 0.85;
        if (dist < 280 && dist > e.radius + p.radius + 14) {
          const pull = (1 - dist / 280) * 115 * slowFactor;
          p.x = this.clampArenaCoord(p.x - dirX * pull * dt, p.radius + 8);
          p.y = this.clampArenaCoord(p.y - dirY * pull * dt, p.radius + 8);
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 320) {
          e.shootTimer = 3.2;
          for (let k = 0; k < 6; k++) {
            this.fireEnemyBullet(e.x, e.y, e.spin + (k * Math.PI) / 3, 210, e.damage * 0.75, '#8B5CF6', 6);
          }
          this.addShockwave(e.x, e.y, 120, '#8B5CF6', 0.35, 3);
        }
      } else if (e.kind === 'phantom') {
        // Teleports near player and fires quick cyan crescent bolts!
        e.teleportTimer = (e.teleportTimer ?? 3.2) - dt * slowFactor;
        if (e.teleportTimer <= 0) {
          e.teleportTimer = 3.2 + Math.random() * 1.4;
          const ba = Math.random() * Math.PI * 2;
          const bx = this.clampArenaCoord(p.x + Math.cos(ba) * (170 + Math.random() * 90), 60);
          const by = this.clampArenaCoord(p.y + Math.sin(ba) * (170 + Math.random() * 90), 60);
          this.addShockwave(e.x, e.y, 44, '#06B6D4', 0.28, 3);
          e.x = bx;
          e.y = by;
          this.addShockwave(e.x, e.y, 44, '#06B6D4', 0.28, 3);
          const aim = Math.atan2(p.y - e.y, p.x - e.x);
          this.fireEnemyBullet(e.x, e.y, aim - 0.14, 345, e.damage, '#06B6D4', 6.5);
          this.fireEnemyBullet(e.x, e.y, aim + 0.14, 345, e.damage, '#06B6D4', 6.5);
        }
        e.vx = dirX * moveSpeed * 0.75;
        e.vy = dirY * moveSpeed * 0.75;
      } else if (e.kind === 'juggernaut') {
        // Heavy frontal shield tank with triple flak cannon burst!
        e.shieldAngle = lerpAngle(e.shieldAngle, e.angle, 1 - Math.exp(-3.0 * dt));
        e.vx = dirX * moveSpeed;
        e.vy = dirY * moveSpeed;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 500) {
          e.shootTimer = 2.8 + Math.random() * 0.8;
          for (const off of [-0.28, 0, 0.28]) {
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 275, e.damage * 0.85, '#EA580C', 7.5);
          }
          this.addShockwave(e.x, e.y, 54, '#FB923C', 0.25, 3);
        }
      } else if (e.kind === 'flamer') {
        // Pyro gunner firing spreading flame fan bolts
        if (dist < 190) {
          e.vx = -dirX * moveSpeed * 0.6;
          e.vy = -dirY * moveSpeed * 0.6;
        } else if (dist > 310) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.65;
          e.vy = dirX * moveSpeed * 0.65;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 440) {
          e.shootTimer = 2.3 + Math.random() * 0.8;
          const count = e.elite ? 7 : 5;
          for (let k = 0; k < count; k++) {
            const off = (k - (count - 1) * 0.5) * 0.14;
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 290, e.damage * 0.85, '#F97316', 6);
          }
        }
      } else if (e.kind === 'magnetron') {
        // Fires homing violet energy orbs that track the player!
        if (dist < 250) {
          e.vx = -dirX * moveSpeed * 0.7;
          e.vy = -dirY * moveSpeed * 0.7;
        } else if (dist > 410) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = dirY * moveSpeed * 0.6;
          e.vy = -dirX * moveSpeed * 0.6;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 560) {
          e.shootTimer = 3.1 + Math.random() * 0.9;
          const orbs = e.elite ? 2 : 1;
          for (let k = 0; k < orbs; k++) {
            const a = e.angle + (k === 0 ? 0.25 : -0.25);
            this.bullets.push({
              x: e.x,
              y: e.y,
              prevX: e.x,
              prevY: e.y,
              vx: Math.cos(a) * 235,
              vy: Math.sin(a) * 235,
              radius: 8,
              damage: e.damage,
              life: 3.1,
              maxLife: 3.1,
              fromEnemy: true,
              color: '#D946EF',
              pierce: 1,
              hitIds: new Set<number>(),
              homing: true,
              homingTimer: 1.5,
            });
          }
        }
      } else if (e.kind === 'artillery') {
        // Mobile teal cannon firing cross (+) laser bursts!
        if (dist < 270) {
          e.vx = -dirX * moveSpeed * 0.65;
          e.vy = -dirY * moveSpeed * 0.65;
        } else if (dist > 460) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.4;
          e.vy = dirX * moveSpeed * 0.4;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 640) {
          e.shootTimer = 3.6 + Math.random() * 1.1;
          const baseA = e.angle;
          for (let k = 0; k < 4; k++) {
            this.telegraphs.push({
              id: this.nextId++,
              kind: 'line',
              x: e.x,
              y: e.y,
              radius: 0,
              angle: baseA + (k * Math.PI) / 2,
              length: 560,
              width: 30,
              timer: 0.78,
              duration: 0.78,
              damage: e.damage,
              color: '#14B8A6',
              detonated: false,
            });
          }
        }
      } else if (e.kind === 'cryomancer') {
        // Icy cyan caster firing spreading frost-lance volleys
        if (dist < 220) {
          e.vx = -dirX * moveSpeed * 0.65;
          e.vy = -dirY * moveSpeed * 0.65;
        } else if (dist > 370) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.65;
          e.vy = dirX * moveSpeed * 0.65;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 520) {
          e.shootTimer = 2.6 + Math.random() * 0.8;
          const count = e.elite ? 5 : 3;
          for (let k = 0; k < count; k++) {
            const off = (k - (count - 1) * 0.5) * 0.22;
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 320, e.damage * 0.9, '#22D3EE', 7);
          }
          if (e.elite) {
            for (let k = 0; k < 6; k++) {
              this.fireEnemyBullet(e.x, e.y, e.angle + (k * Math.PI) / 3, 210, e.damage * 0.75, '#A5F3FC', 5.5);
            }
          }
        }
      } else if (e.kind === 'voidwalker') {
        // Indigo flanker that blinks close-mid and fires a 4-way diagonal dark-orb cross
        e.teleportTimer = (e.teleportTimer ?? 2.8) - dt * slowFactor;
        if (e.teleportTimer <= 0 && dist < 680) {
          e.teleportTimer = 3.2 + Math.random() * 1.1;
          const ba = Math.random() * Math.PI * 2;
          this.addShockwave(e.x, e.y, 46, '#818CF8', 0.28, 3);
          e.x = this.clampArenaCoord(p.x + Math.cos(ba) * 230, 80);
          e.y = this.clampArenaCoord(p.y + Math.sin(ba) * 230, 80);
          this.addShockwave(e.x, e.y, 54, '#C7D2FE', 0.3, 3.5);
          e.shootTimer = Math.min(e.shootTimer, 0.35);
        }
        e.vx = dirY * moveSpeed * 0.55;
        e.vy = -dirX * moveSpeed * 0.55;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 560) {
          e.shootTimer = 2.4 + Math.random() * 0.8;
          const diagBase = Math.PI * 0.25 + (e.altShot ? Math.PI * 0.25 : 0);
          e.altShot = !e.altShot;
          const rays = e.elite ? 6 : 4;
          for (let k = 0; k < rays; k++) {
            this.fireEnemyBullet(e.x, e.y, diagBase + (k * Math.PI * 2) / rays, 275, e.damage * 0.95, '#818CF8', 7.5);
          }
        }
      } else if (e.kind === 'pulsar') {
        // Golden emitter firing expanding 8-way star-bursts + self-pulse warning ring
        if (dist < 240) {
          e.vx = -dirX * moveSpeed * 0.5;
          e.vy = -dirY * moveSpeed * 0.5;
        } else if (dist > 390) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.4;
          e.vy = dirX * moveSpeed * 0.4;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 580) {
          e.shootTimer = 3.2 + Math.random() * 0.9;
          const rays = e.elite ? 10 : 8;
          this.addShockwave(e.x, e.y, 92, '#FBBF24', 0.36, 4);
          for (let k = 0; k < rays; k++) {
            const a = e.spin + (k * Math.PI * 2) / rays;
            this.fireEnemyBullet(e.x, e.y, a, k % 2 === 0 ? 290 : 210, e.damage * 0.9, k % 2 === 0 ? '#FBBF24' : '#FEF08A', 7);
          }
        }
      } else if (e.kind === 'railgunner') {
        // Armored emerald rail-cannon that locks a line telegraph and fires twin hyper-speed rail bolts
        if (dist < 280) {
          e.vx = -dirX * moveSpeed * 0.55;
          e.vy = -dirY * moveSpeed * 0.55;
        } else if (dist > 460) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.45;
          e.vy = dirX * moveSpeed * 0.45;
        }
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx *= 0.15;
          e.vy *= 0.15;
          if (e.telegraphTimer <= 0) {
            this.sound.playSniper();
            const offsets = e.elite ? [-0.08, 0, 0.08] : [-0.045, 0.045];
            for (const off of offsets) {
              this.fireEnemyBullet(e.x, e.y, e.telegraphAngle + off, 560, e.damage * 1.15, '#10B981', 7.5);
            }
            this.addShockwave(e.x, e.y, 44, '#34D399', 0.2, 3);
          }
        } else {
          e.shootTimer -= dt * slowFactor * atkRateMult;
          if (e.shootTimer <= 0 && dist < 620) {
            e.shootTimer = 3.2 + Math.random() * 0.8;
            e.telegraphTimer = 0.72;
            e.telegraphAngle = e.angle;
            this.telegraphs.push({
              id: this.nextId++,
              kind: 'line',
              x: e.x,
              y: e.y,
              radius: 0,
              angle: e.telegraphAngle,
              length: 620,
              width: 14,
              timer: 0.72,
              duration: 0.72,
              damage: e.damage,
              color: '#10B981',
              detonated: false,
            });
          }
        }
      } else if (e.kind === 'tempest') {
        // Electric sky-blue storm core dropping crackling tesla hazard wells + radial spark burst
        if (dist < 220) {
          e.vx = -dirX * moveSpeed * 0.65;
          e.vy = -dirY * moveSpeed * 0.65;
        } else if (dist > 380) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = dirY * moveSpeed * 0.7;
          e.vy = -dirX * moveSpeed * 0.7;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 540) {
          e.shootTimer = 3.6 + Math.random() * 0.9;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'tesla',
            x: p.x + (Math.random() - 0.5) * 90,
            y: p.y + (Math.random() - 0.5) * 90,
            radius: e.elite ? 74 : 58,
            life: 3.4,
            maxLife: 3.4,
            tickTimer: 0.4,
            damage: e.damage * 0.65,
            color: '#0EA5E9',
          });
          const count = e.elite ? 8 : 6;
          for (let k = 0; k < count; k++) {
            this.fireEnemyBullet(e.x, e.y, e.spin + (k * Math.PI * 2) / count, 235, e.damage * 0.85, '#38BDF8', 6.5);
          }
        }
      } else if (e.kind === 'plasmawitch') {
        // Magenta hex-caster launching curving homing plasma orbs toward the player
        if (dist < 230) {
          e.vx = -dirX * moveSpeed * 0.65;
          e.vy = -dirY * moveSpeed * 0.65;
        } else if (dist > 400) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.75;
          e.vy = dirX * moveSpeed * 0.75;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 560) {
          e.shootTimer = 2.9 + Math.random() * 0.9;
          const count = e.elite ? 4 : 3;
          for (let k = 0; k < count; k++) {
            const off = (k - (count - 1) * 0.5) * 0.45;
            const a = e.angle + off;
            this.bullets.push({
              x: e.x,
              y: e.y,
              prevX: e.x,
              prevY: e.y,
              vx: Math.cos(a) * 235,
              vy: Math.sin(a) * 235,
              radius: 7.5,
              damage: e.damage * 0.95,
              life: 3.1,
              maxLife: 3.1,
              fromEnemy: true,
              color: '#EC4899',
              pierce: 1,
              hitIds: new Set<number>(),
              homing: true,
              homingTimer: 1.75,
            });
          }
        }
      } else if (e.kind === 'necromancer') {
        // Violet/green caster dropping a toxic gravity well + twin homing soul orbs
        if (dist < 250) {
          e.vx = -dirX * moveSpeed * 0.6;
          e.vy = -dirY * moveSpeed * 0.6;
        } else if (dist > 410) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = dirY * moveSpeed * 0.65;
          e.vy = -dirX * moveSpeed * 0.65;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 560) {
          e.shootTimer = 3.1 + Math.random() * 0.8;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: p.x + (Math.random() - 0.5) * 90,
            y: p.y + (Math.random() - 0.5) * 90,
            radius: 68,
            life: 3.1,
            maxLife: 3.1,
            tickTimer: 0.45,
            damage: e.damage * 0.72,
            color: '#86EFAC',
          });
          const orbs = e.elite ? 4 : 2;
          for (let k = 0; k < orbs; k++) {
            const a = e.angle + (k - (orbs - 1) * 0.5) * 0.5;
            this.bullets.push({
              x: e.x,
              y: e.y,
              prevX: e.x,
              prevY: e.y,
              vx: Math.cos(a) * 240,
              vy: Math.sin(a) * 240,
              radius: 8,
              damage: e.damage,
              life: 3.2,
              maxLife: 3.2,
              fromEnemy: true,
              color: '#A855F7',
              pierce: 1,
              hitIds: new Set<number>(),
              homing: true,
              homingTimer: 1.9,
            });
          }
        }
      } else if (e.kind === 'solarflare') {
        // Fiery star shooter firing expanding magma rings + twin fast solar bolts
        if (dist < 230) {
          e.vx = -dirX * moveSpeed * 0.65;
          e.vy = -dirY * moveSpeed * 0.65;
        } else if (dist > 390) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.6;
          e.vy = dirX * moveSpeed * 0.6;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 560) {
          e.shootTimer = 2.6 + Math.random() * 0.7;
          const ring = e.elite ? 10 : 7;
          this.addShockwave(e.x, e.y, 70, '#F97316', 0.25, 4);
          for (let k = 0; k < ring; k++) {
            this.fireEnemyBullet(e.x, e.y, e.spin + (k * Math.PI * 2) / ring, 250, e.damage * 0.85, '#F97316', 7);
          }
          for (const off of [-0.14, 0.14]) {
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 405, e.damage, '#FEF08A', 7.5);
          }
        }
      } else if (e.kind === 'frostbite') {
        // Ice crystal turret firing rapid 3-shot burst fans + chilling nova blast
        if (dist < 240) {
          e.vx = -dirX * moveSpeed * 0.5;
          e.vy = -dirY * moveSpeed * 0.5;
        } else if (dist > 400) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = dirY * moveSpeed * 0.55;
          e.vy = -dirX * moveSpeed * 0.55;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 550) {
          e.shootTimer = 2.3 + Math.random() * 0.6;
          const count = e.elite ? 5 : 3;
          for (let k = 0; k < count; k++) {
            const off = (k - (count - 1) * 0.5) * 0.18;
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 375, e.damage * 0.92, '#38BDF8', 7);
          }
          if (e.altShot) {
            for (let k = 0; k < 6; k++) {
              this.fireEnemyBullet(e.x, e.y, e.spin + (k * Math.PI) / 3, 210, e.damage * 0.78, '#E0F2FE', 6);
            }
          }
          e.altShot = !e.altShot;
        }
      } else if (e.kind === 'gravityorb') {
        // Heavy magenta core dropping a pulling gravity well + 4-way curved orbs
        if (dist < 260) {
          e.vx = -dirX * moveSpeed * 0.5;
          e.vy = -dirY * moveSpeed * 0.5;
        } else if (dist > 420) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          e.vx = -dirY * moveSpeed * 0.5;
          e.vy = dirX * moveSpeed * 0.5;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 580) {
          e.shootTimer = 3.3 + Math.random() * 0.8;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: e.x,
            y: e.y,
            radius: e.elite ? 115 : 88,
            life: 3.4,
            maxLife: 3.4,
            tickTimer: 0.4,
            damage: e.damage * 0.65,
            color: '#D946EF',
          });
          const count = e.elite ? 8 : 5;
          for (let k = 0; k < count; k++) {
            const a = e.angle + (k * Math.PI * 2) / count;
            this.bullets.push({
              x: e.x,
              y: e.y,
              prevX: e.x,
              prevY: e.y,
              vx: Math.cos(a) * 265,
              vy: Math.sin(a) * 265,
              radius: 7.5,
              damage: e.damage * 0.9,
              life: 3.0,
              maxLife: 3.0,
              fromEnemy: true,
              color: '#D946EF',
              pierce: 1,
              hitIds: new Set<number>(),
              curveRate: k % 2 === 0 ? 1.25 : -1.25,
            });
          }
        }
      } else if (e.kind === 'voltstriker') {
        // Electric yellow/cyan striker that dashes along a telegraphed line and fires a spark cross
        if (e.dashActiveTimer > 0) {
          e.dashActiveTimer -= dt;
          e.vx = e.dashDirX * 520 * slowFactor;
          e.vy = e.dashDirY * 520 * slowFactor;
          if (e.dashActiveTimer <= 0) {
            for (let k = 0; k < (e.elite ? 8 : 4); k++) {
              this.fireEnemyBullet(e.x, e.y, (k * Math.PI * 2) / (e.elite ? 8 : 4), 320, e.damage * 0.9, '#FACC15', 7);
            }
          }
        } else if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx *= 0.1;
          e.vy *= 0.1;
          if (e.telegraphTimer <= 0) {
            e.dashActiveTimer = 0.34;
          }
        } else {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
          e.shootTimer -= dt * slowFactor * atkRateMult;
          if (e.shootTimer <= 0 && dist < 440) {
            e.shootTimer = 2.8 + Math.random() * 0.8;
            e.telegraphTimer = 0.52;
            e.dashDirX = dirX;
            e.dashDirY = dirY;
            this.telegraphs.push({
              id: this.nextId++,
              kind: 'line',
              x: e.x,
              y: e.y,
              radius: 0,
              angle: e.angle,
              length: 280,
              width: 24,
              timer: 0.52,
              duration: 0.52,
              damage: e.damage,
              color: '#FACC15',
              detonated: false,
            });
          }
        }
      } else if (e.kind === 'acidspitter') {
        // Toxic lime bio-turret: triple venom globs + corrosive pool under the player
        const desired = 260;
        if (dist > desired + 45) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else if (dist < desired - 60) {
          e.vx = -dirX * moveSpeed * 0.72;
          e.vy = -dirY * moveSpeed * 0.72;
        } else {
          e.vx = -dirY * moveSpeed * 0.45;
          e.vy = dirX * moveSpeed * 0.45;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 490) {
          e.shootTimer = 2.6 + Math.random() * 0.9;
          for (const spread of [-0.26, 0, 0.26]) {
            this.fireEnemyBullet(e.x, e.y, e.angle + spread, 270, e.damage * 0.75, '#A3E635', 7);
          }
          if (Math.random() < 0.55) {
            this.hazardWells.push({
              id: this.nextId++,
              kind: 'gravity',
              x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 90, 90),
              y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 90, 90),
              radius: 64,
              life: 2.8,
              maxLife: 2.8,
              tickTimer: 0.65,
              damage: e.damage * 0.45,
              color: '#84CC16',
            });
          }
        }
      } else if (e.kind === 'miragearcher') {
        // Rose-gold agile archer: strafes quickly and fires a crisp piercing fan of arrows
        const desired = 310;
        if (dist > desired + 50) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          const side = e.id % 2 === 0 ? 1 : -1;
          e.vx = -dirY * moveSpeed * 0.85 * side;
          e.vy = dirX * moveSpeed * 0.85 * side;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 540) {
          e.shootTimer = 2.3 + Math.random() * 0.8;
          const count = e.elite ? 5 : 3;
          for (let k = 0; k < count; k++) {
            const off = (k - (count - 1) / 2) * 0.16;
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 420, e.damage * 0.8, '#FDA4AF', 5.5);
          }
        }
      } else if (e.kind === 'starweaver') {
        // Indigo-cyan prism weaver: emits pulsing 4-point (or 8-point elite) star waves
        e.vx = dirX * moveSpeed * 0.7;
        e.vy = dirY * moveSpeed * 0.7;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 500) {
          e.shootTimer = 2.9 + Math.random() * 0.8;
          const count = e.elite ? 8 : 4;
          for (let k = 0; k < count; k++) {
            const a = e.spin + (k * Math.PI * 2) / count;
            this.bullets.push({
              x: e.x,
              y: e.y,
              prevX: e.x,
              prevY: e.y,
              vx: Math.cos(a) * 235,
              vy: Math.sin(a) * 235,
              radius: 7.5,
              damage: e.damage * 0.75,
              life: 3.1,
              maxLife: 3.1,
              fromEnemy: true,
              color: '#67E8F9',
              pierce: 1,
              hitIds: new Set<number>(),
              curveRate: k % 2 === 0 ? 0.9 : -0.9,
            });
          }
        }
      } else if (e.kind === 'chronoarcher') {
        // Cyan temporal crossbowman: triple staggered rapid needles + speed-draining pulse
        const desired = 315;
        if (dist > desired + 45) {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
        } else {
          const side = e.id % 2 === 0 ? 1 : -1;
          e.vx = -dirY * moveSpeed * 0.78 * side;
          e.vy = dirX * moveSpeed * 0.78 * side;
        }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 560) {
          e.shootTimer = 2.15 + Math.random() * 0.7;
          const count = e.elite ? 5 : 3;
          for (let k = 0; k < count; k++) {
            const off = (k - (count - 1) / 2) * 0.14;
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 435 - k * 25, e.damage * 0.78, '#7DD3FC', 5.5);
          }
        }
      } else if (e.kind === 'pyroknight') {
        // Armored solar knight: fires twin flame lances + drops ember meteor telegraph
        e.vx = dirX * moveSpeed * 0.88;
        e.vy = dirY * moveSpeed * 0.88;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 520) {
          e.shootTimer = 2.65 + Math.random() * 0.75;
          for (const off of [-0.18, 0, 0.18]) {
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 330, e.damage * 0.8, '#FB923C', 6.8);
          }
          if (Math.random() < 0.6) {
            this.meteors.push({
              id: this.nextId++,
              x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 90, 90),
              y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 90, 90),
              targetRadius: 56,
              timer: 0.85,
              duration: 0.85,
              damage: e.damage * 0.75,
              fromEnemy: true,
              color: '#F97316',
            });
          }
        }
      } else if (e.kind === 'voidoracle') {
        // Mystic void eye: summons gravity well + fires curving violet orbs
        e.vx = dirX * moveSpeed * 0.65;
        e.vy = dirY * moveSpeed * 0.65;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 540) {
          e.shootTimer = 2.85 + Math.random() * 0.8;
          const count = e.elite ? 6 : 4;
          for (let k = 0; k < count; k++) {
            const a = e.angle + (k - (count - 1) / 2) * 0.28;
            this.bullets.push({
              x: e.x,
              y: e.y,
              prevX: e.x,
              prevY: e.y,
              vx: Math.cos(a) * 265,
              vy: Math.sin(a) * 265,
              radius: 7,
              damage: e.damage * 0.78,
              life: 3.0,
              maxLife: 3.0,
              fromEnemy: true,
              color: '#C084FC',
              pierce: 1,
              hitIds: new Set<number>(),
              curveRate: k % 2 === 0 ? 1.15 : -1.15,
            });
          }
          if (Math.random() < 0.5) {
            this.hazardWells.push({
              id: this.nextId++,
              kind: 'gravity',
              x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 100, 95),
              y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 100, 95),
              radius: 72,
              life: 2.9,
              maxLife: 2.9,
              tickTimer: 0.65,
              damage: e.damage * 0.45,
              color: '#A855F7',
            });
          }
        }
      } else if (e.kind === 'crystalviper') {
        // Serpentine teal prism hunter: darts sideways + fires fast ricochet shards
        const side = Math.sin(this.time * 3.1 + e.id) >= 0 ? 1 : -1;
        e.vx = (dirX * 0.58 - dirY * 0.72 * side) * moveSpeed;
        e.vy = (dirY * 0.58 + dirX * 0.72 * side) * moveSpeed;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 520) {
          e.shootTimer = 2.25 + Math.random() * 0.7;
          const count = e.elite ? 4 : 2;
          for (let k = 0; k < count; k++) {
            const off = (k - (count - 1) / 2) * 0.2;
            this.bullets.push({
              x: e.x,
              y: e.y,
              prevX: e.x,
              prevY: e.y,
              vx: Math.cos(e.angle + off) * 370,
              vy: Math.sin(e.angle + off) * 370,
              radius: 6,
              damage: e.damage * 0.76,
              life: 2.8,
              maxLife: 2.8,
              fromEnemy: true,
              color: '#2DD4BF',
              pierce: 1,
              ricochet: 1,
              hitIds: new Set<number>(),
            });
          }
        }
      } else if (e.kind === 'ionwarden') {
        // Golden hexagonal dynamo: fires electric cross-ring + drops mini tesla coil
        e.vx = dirX * moveSpeed * 0.62;
        e.vy = dirY * moveSpeed * 0.62;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 500) {
          e.shootTimer = 2.75 + Math.random() * 0.8;
          const count = e.elite ? 8 : 6;
          for (let k = 0; k < count; k++) {
            const a = e.spin + (k * Math.PI * 2) / count;
            this.fireEnemyBullet(e.x, e.y, a, 285, e.damage * 0.74, '#FACC15', 6.6);
          }
          if (Math.random() < 0.5) {
            this.hazardWells.push({
              id: this.nextId++,
              kind: 'tesla',
              x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 110, 95),
              y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 110, 95),
              radius: 74,
              life: 3.1,
              maxLife: 3.1,
              tickTimer: 0.6,
              damage: e.damage * 0.48,
              color: '#FDE047',
            });
          }
        }
      } else if (e.kind === 'photonlancer') {
        // Cyan-white precision lance sniper firing twin fast photon bolts
        const desired = 285;
        if (dist > desired + 40) { e.vx = dirX * moveSpeed * 0.9; e.vy = dirY * moveSpeed * 0.9; }
        else if (dist < desired - 40) { e.vx = -dirX * moveSpeed * 0.7; e.vy = -dirY * moveSpeed * 0.7; }
        else { e.vx = -dirY * moveSpeed * 0.65; e.vy = dirX * moveSpeed * 0.65; }
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 600) {
          e.shootTimer = 2.0 + Math.random() * 0.7;
          for (const off of [-0.07, 0.07]) {
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 420, e.damage * 0.8, '#38BDF8', 6.4);
          }
        }
      } else if (e.kind === 'venomhydra') {
        // Emerald-lime hydra firing 3 curving toxic fangs
        e.vx = dirX * moveSpeed * 0.78;
        e.vy = dirY * moveSpeed * 0.78;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 500) {
          e.shootTimer = 2.25 + Math.random() * 0.7;
          for (const off of [-0.28, 0, 0.28]) {
            this.bullets.push({
              x: e.x, y: e.y, prevX: e.x, prevY: e.y,
              vx: Math.cos(e.angle + off) * 280, vy: Math.sin(e.angle + off) * 280,
              radius: 6.2, damage: e.damage * 0.72, life: 2.3, maxLife: 2.3,
              fromEnemy: true, color: '#4ADE80', pierce: 1, curveRate: off * 2.1, hitIds: new Set<number>(),
            });
          }
        }
      } else if (e.kind === 'quakebeetle') {
        // Amber armored beetle dropping seismic telegraph circles
        e.vx = dirX * moveSpeed * 0.62;
        e.vy = dirY * moveSpeed * 0.62;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 480) {
          e.shootTimer = 2.9 + Math.random() * 0.75;
          this.telegraphs.push({
            id: this.nextId++, kind: 'circle',
            x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 60, 80),
            y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 60, 80),
            radius: 66, angle: 0, length: 0, width: 0, timer: 0.9, duration: 0.9,
            damage: e.damage * 0.85, color: '#F59E0B', detonated: false,
          });
        }
      } else if (e.kind === 'astralwisp') {
        // Violet-gold wisp firing spiraling star pairs while orbiting player
        e.vx = -dirY * moveSpeed * 0.85 + dirX * (dist > 260 ? moveSpeed * 0.5 : -moveSpeed * 0.35);
        e.vy = dirX * moveSpeed * 0.85 + dirY * (dist > 260 ? moveSpeed * 0.5 : -moveSpeed * 0.35);
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 520) {
          e.shootTimer = 1.85 + Math.random() * 0.65;
          const cnt = e.elite ? 6 : 4;
          for (let k = 0; k < cnt; k++) {
            this.fireEnemyBullet(e.x, e.y, e.spin + (k * Math.PI * 2) / cnt, 275, e.damage * 0.7, '#C084FC', 6.5);
          }
        }
      } else if (e.kind === 'obsidianfang') {
        // Crimson-obsidian hunter firing cross-slash fan + lunge
        e.vx = dirX * moveSpeed * 0.95;
        e.vy = dirY * moveSpeed * 0.95;
        e.shootTimer -= dt * slowFactor * atkRateMult;
        if (e.shootTimer <= 0 && dist < 490) {
          e.shootTimer = 2.15 + Math.random() * 0.7;
          for (const off of [-0.36, -0.18, 0, 0.18, 0.36]) {
            this.fireEnemyBullet(e.x, e.y, e.angle + off, 330, e.damage * 0.68, '#E11D48', 6.0);
          }
          e.vx += dirX * 190;
          e.vy += dirY * 190;
        }
      } else if (e.kind === 'miniboss') {
        this.updateMiniBossBehavior(e, dirX, dirY, dist, moveSpeed, dt);
      } else if (e.kind === 'dasher') {
        if (e.dashActiveTimer > 0) {
          e.dashActiveTimer -= dt;
          e.vx = e.dashDirX * 430 * slowFactor;
          e.vy = e.dashDirY * 430 * slowFactor;
        } else if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          e.vx *= 0.15;
          e.vy *= 0.15;
          if (e.telegraphTimer <= 0) {
            e.dashActiveTimer = 0.34;
          }
        } else {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
          e.dashTimer -= dt;
          if (e.dashTimer <= 0 && dist < 320 && dist > 90) {
            e.dashTimer = 3.0 + Math.random() * 1.4;
            e.telegraphTimer = 0.52;
            e.dashDirX = dirX;
            e.dashDirY = dirY;
          }
        }
      } else if (e.kind === 'shielder') {
        e.shieldAngle = lerpAngle(e.shieldAngle, e.angle, 1 - Math.exp(-3.2 * dt));
        e.vx = dirX * moveSpeed;
        e.vy = dirY * moveSpeed;
      } else if (e.kind === 'bomber') {
        if (e.armFuseTimer > 0) {
          e.armFuseTimer -= dt;
          e.vx *= 0.4;
          e.vy *= 0.4;
          if (e.armFuseTimer <= 0) {
            this.detonateBomber(e);
            this.enemies.splice(i, 1);
            continue;
          }
        } else {
          e.vx = dirX * moveSpeed;
          e.vy = dirY * moveSpeed;
          if (dist < 105) {
            e.armFuseTimer = 1.1;
          }
        }
      } else if (e.kind === 'boss') {
        this.updateBossBehavior(e, dirX, dirY, dist, moveSpeed, dt);
      } else {
        e.vx = dirX * moveSpeed;
        e.vy = dirY * moveSpeed;
      }

      if (e.kind !== 'boss') {
        for (let j = Math.max(0, i - 14); j < Math.min(this.enemies.length, i + 14); j++) {
          if (i === j) continue;
          const o = this.enemies[j];
          if (o.kind === 'boss') continue;
          const sx = e.x - o.x;
          const sy = e.y - o.y;
          const minSep = e.radius + o.radius + 4;
          const d2 = sx * sx + sy * sy;
          if (d2 > 0 && d2 < minSep * minSep) {
            const d = Math.sqrt(d2);
            const push = (minSep - d) * 3.8;
            e.vx += (sx / d) * push;
            e.vy += (sy / d) * push;
          }
        }
      }

      e.x = this.clampArenaCoord(e.x + e.vx * dt, e.radius + 8);
      e.y = this.clampArenaCoord(e.y + e.vy * dt, e.radius + 8);

      if (dist < e.radius + p.radius - 3) {
        this.damagePlayer(e.damage);
        if (e.kind !== 'boss') {
          e.x -= dirX * 16;
          e.y -= dirY * 16;
        }
      }
    }
  }

  private detonateBomber(e: EnemyEntity): void {
    this.sound.playBossSlam();
    this.shakeMag = Math.max(this.shakeMag, 6.5);
    this.addShockwave(e.x, e.y, 92, '#F97316', 0.36, 5);
    this.spawnExplosion(e.x, e.y, '#FB923C', 16, 1.3);
    if (Math.hypot(this.player.x - e.x, this.player.y - e.y) <= 82 + this.player.radius * 0.6) {
      this.damagePlayer(e.damage);
    }
  }

  private updateMiniBossBehavior(
    mb: EnemyEntity,
    dirX: number,
    dirY: number,
    dist: number,
    moveSpeed: number,
    dt: number
  ): void {
    const p = this.player;
    const arch = mb.miniBossArchetype ?? 'executor';
    if ((mb.miniBossDashActive ?? 0) > 0) {
      mb.miniBossDashActive = (mb.miniBossDashActive ?? 0) - dt;
      mb.vx = (mb.miniBossDashDirX ?? dirX) * 520;
      mb.vy = (mb.miniBossDashDirY ?? dirY) * 520;
      return;
    }

    mb.vx = dirX * moveSpeed * (dist > 220 ? 1.1 : 0.72);
    mb.vy = dirY * moveSpeed * (dist > 220 ? 1.1 : 0.72);

    mb.miniBossAttackTimer = (mb.miniBossAttackTimer ?? 1.8) - dt;
    if (mb.miniBossAttackTimer > 0) return;

    const pat = (mb.miniBossPatternIndex ?? 0) % 2;
    mb.miniBossPatternIndex = pat + 1;

    if (arch === 'executor') {
      // EXECUTOR RUBRO: Teleport blink + X-slash dash / Spinning crimson razor ring!
      mb.miniBossAttackTimer = 2.0;
      if (pat === 0) {
        const ba = Math.random() * Math.PI * 2;
        this.addShockwave(mb.x, mb.y, 70, '#F43F5E', 0.3, 4);
        mb.x = this.clampArenaCoord(p.x + Math.cos(ba) * 190, 80);
        mb.y = this.clampArenaCoord(p.y + Math.sin(ba) * 190, 80);
        const aim = Math.atan2(p.y - mb.y, p.x - mb.x);
        mb.miniBossDashDirX = Math.cos(aim);
        mb.miniBossDashDirY = Math.sin(aim);
        mb.miniBossDashActive = 0.4;
        this.telegraphs.push({
          id: this.nextId++,
          kind: 'line',
          x: mb.x,
          y: mb.y,
          radius: 0,
          angle: aim,
          length: 280,
          width: 44,
          timer: 0.42,
          duration: 0.42,
          damage: mb.damage,
          color: '#F43F5E',
          detonated: false,
        });
      } else {
        for (let k = 0; k < 10; k++) {
          this.fireEnemyBullet(mb.x, mb.y, mb.angle + (k * Math.PI * 2) / 10, 290, mb.damage * 0.85, '#FB7185', 7);
        }
        this.addShockwave(mb.x, mb.y, 110, '#F43F5E', 0.35, 5);
      }
    } else if (arch === 'tesla') {
      // BOBINA TESLA: Deploys electric hazard coils + twin homing plasma orbs!
      mb.miniBossAttackTimer = 2.3;
      if (pat === 0) {
        for (let k = 0; k < 2; k++) {
          const ox = (Math.random() - 0.5) * 210 + p.vx * 0.25;
          const oy = (Math.random() - 0.5) * 210 + p.vy * 0.25;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'tesla',
            x: this.clampArenaCoord(p.x + ox, 90),
            y: this.clampArenaCoord(p.y + oy, 90),
            radius: 78,
            life: 4.0,
            maxLife: 4.0,
            tickTimer: 0.7,
            damage: mb.damage * 0.9,
            color: '#22D3EE',
          });
        }
      } else {
        for (const off of [-0.45, 0.45]) {
          this.bullets.push({
            x: mb.x,
            y: mb.y,
            prevX: mb.x,
            prevY: mb.y,
            vx: Math.cos(mb.angle + off) * 250,
            vy: Math.sin(mb.angle + off) * 250,
            radius: 9,
            damage: mb.damage,
            life: 3.2,
            maxLife: 3.2,
            fromEnemy: true,
            color: '#22D3EE',
            pierce: 1,
            hitIds: new Set<number>(),
            homing: true,
            homingTimer: 1.8,
          });
        }
      }
    } else if (arch === 'colossus') {
      // COLOSSO SÍSMICO: Ground shockwave slam + triple mortar barrage!
      mb.miniBossAttackTimer = 2.4;
      if (pat === 0) {
        this.sound.playBossSlam();
        this.shakeMag = Math.max(this.shakeMag, 8);
        this.addShockwave(mb.x, mb.y, 190, '#F59E0B', 0.5, 6);
        for (let k = 0; k < 12; k++) {
          this.fireEnemyBullet(mb.x, mb.y, (k * Math.PI * 2) / 12, 225, mb.damage * 0.85, '#F59E0B', 8.5);
        }
      } else {
        for (let k = 0; k < 3; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'circle',
            x: this.clampArenaCoord(p.x + (k - 1) * 95 + p.vx * 0.25, 85),
            y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 90 + p.vy * 0.25, 85),
            radius: 74,
            angle: 0,
            length: 0,
            width: 0,
            timer: 1.0,
            duration: 1.0,
            damage: mb.damage,
            color: '#F59E0B',
            detonated: false,
          });
        }
      }
    } else if (arch === 'mirage') {
      // MIRAGEM ESPECTRAL: Alternating curved emerald spirals + multi-angle decoy lasers!
      mb.miniBossAttackTimer = 2.15;
      if (pat === 0) {
        for (let k = 0; k < 10; k++) {
          const a = mb.spin + (k * Math.PI * 2) / 10;
          this.bullets.push({
            x: mb.x,
            y: mb.y,
            prevX: mb.x,
            prevY: mb.y,
            vx: Math.cos(a) * 245,
            vy: Math.sin(a) * 245,
            radius: 6.8,
            damage: mb.damage * 0.8,
            life: 2.8,
            maxLife: 2.8,
            fromEnemy: true,
            color: '#10B981',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.1 : -1.1,
          });
        }
      } else {
        for (let k = 0; k < 3; k++) {
          const a = mb.angle + (k - 1) * 0.42;
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: mb.x,
            y: mb.y,
            radius: 0,
            angle: a,
            length: 620,
            width: 34,
            timer: 0.72,
            duration: 0.72,
            damage: mb.damage,
            color: '#10B981',
            detonated: false,
          });
        }
      }
    } else if (arch === 'inferno') {
      // ARAUTO INFERNAL: Meteor magma rain + expanding 12-way flame ring!
      mb.miniBossAttackTimer = 1.9;
      if (pat === 0) {
        const count = 4;
        for (let k = 0; k < count; k++) {
          const a = (k * Math.PI * 2) / count + Math.random() * 0.35;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * 115, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 115, 95),
            targetRadius: 72,
            timer: 0.68 + k * 0.1,
            duration: 0.68 + k * 0.1,
            damage: mb.damage * 1.1,
            fromEnemy: true,
            color: '#F97316',
          });
        }
      } else {
        for (let k = 0; k < 12; k++) {
          const a = mb.spin + (k * Math.PI * 2) / 12;
          this.fireEnemyBullet(mb.x, mb.y, a, k % 2 === 0 ? 310 : 225, mb.damage * 0.85, k % 2 === 0 ? '#F97316' : '#FEF08A', 8);
        }
      }
    } else if (arch === 'frostlord') {
      // MONARCA GLACIAL: Frost nova double-ring + aimed 7-lance blizzard fan!
      mb.miniBossAttackTimer = 2.05;
      if (pat === 0) {
        for (let k = 0; k < 14; k++) {
          const a = mb.angle + (k * Math.PI * 2) / 14;
          this.fireEnemyBullet(mb.x, mb.y, a, 240, mb.damage * 0.8, '#38BDF8', 7.5);
        }
        this.addShockwave(mb.x, mb.y, 165, '#7DD3FC', 0.4, 6);
      } else {
        for (let k = -3; k <= 3; k++) {
          this.fireEnemyBullet(mb.x, mb.y, mb.angle + k * 0.16, 400, mb.damage * 0.95, '#E0F2FE', 7.5);
        }
      }
    } else if (arch === 'phantomking') {
      // ESPECTRO DO ABISMO: Blink ambush + 5 homing shadow orbs!
      mb.miniBossAttackTimer = 1.95;
      if (pat === 0) {
        const ba = Math.random() * Math.PI * 2;
        this.addShockwave(mb.x, mb.y, 85, '#8B5CF6', 0.3, 5);
        mb.x = this.clampArenaCoord(p.x + Math.cos(ba) * 210, 90);
        mb.y = this.clampArenaCoord(p.y + Math.sin(ba) * 210, 90);
        this.addShockwave(mb.x, mb.y, 95, '#C4B5FD', 0.34, 5);
        for (let k = 0; k < 8; k++) {
          this.fireEnemyBullet(mb.x, mb.y, (k * Math.PI) / 4, 290, mb.damage * 0.85, '#8B5CF6', 7.5);
        }
      } else {
        for (let k = 0; k < 5; k++) {
          const a = mb.angle + (k - 2) * 0.42;
          this.bullets.push({
            x: mb.x,
            y: mb.y,
            prevX: mb.x,
            prevY: mb.y,
            vx: Math.cos(a) * 255,
            vy: Math.sin(a) * 255,
            radius: 8.5,
            damage: mb.damage * 0.9,
            life: 3.2,
            maxLife: 3.2,
            fromEnemy: true,
            color: '#A78BFA',
            pierce: 1,
            hitIds: new Set<number>(),
            homing: true,
            homingTimer: 2.0,
          });
        }
      }
    } else if (arch === 'juggernautx') {
      // TITÃ BLINDADO: High-speed armored charge + triple seismic crater slam!
      mb.miniBossAttackTimer = 2.2;
      if (pat === 0) {
        const aim = Math.atan2(p.y - mb.y, p.x - mb.x);
        mb.miniBossDashDirX = Math.cos(aim);
        mb.miniBossDashDirY = Math.sin(aim);
        mb.miniBossDashActive = 0.48;
        this.telegraphs.push({
          id: this.nextId++,
          kind: 'line',
          x: mb.x,
          y: mb.y,
          radius: 0,
          angle: aim,
          length: 340,
          width: 56,
          timer: 0.48,
          duration: 0.48,
          damage: mb.damage * 1.15,
          color: '#FBBF24',
          detonated: false,
        });
      } else {
        for (let k = 0; k < 3; k++) {
          const a = mb.angle + (k - 1) * 0.9;
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'circle',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 105, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 105, 95),
            radius: 86,
            angle: 0,
            length: 0,
            width: 0,
            timer: 0.72 + k * 0.14,
            duration: 0.72 + k * 0.14,
            damage: mb.damage * 1.1,
            color: '#FBBF24',
            detonated: false,
          });
        }
      }
    } else if (arch === 'vortexmini') {
      // ORBE GRAVITACIONAL: Twin black-hole hazard wells + curved magenta vortex spiral!
      mb.miniBossAttackTimer = 2.15;
      if (pat === 0) {
        for (const side of [-1, 1]) {
          const perp = mb.angle + side * 1.3;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: this.clampArenaCoord(p.x + Math.cos(perp) * 150, 100),
            y: this.clampArenaCoord(p.y + Math.sin(perp) * 150, 100),
            radius: 120,
            life: 4.0,
            maxLife: 4.0,
            tickTimer: 0.45,
            damage: mb.damage * 0.62,
            color: '#E879F9',
          });
        }
      } else {
        for (let k = 0; k < 14; k++) {
          const a = mb.spin + (k * Math.PI * 2) / 14;
          this.bullets.push({
            x: mb.x,
            y: mb.y,
            prevX: mb.x,
            prevY: mb.y,
            vx: Math.cos(a) * 260,
            vy: Math.sin(a) * 260,
            radius: 7.5,
            damage: mb.damage * 0.72,
            life: 3.0,
            maxLife: 3.0,
            fromEnemy: true,
            color: '#E879F9',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.5 : -1.5,
          });
        }
      }
    } else if (arch === 'crimsonduke') {
      // DUQUE ESCARLATE: Rapid vampiric dashes + cross crimson blade volleys
      mb.miniBossAttackTimer = 1.95;
      if (pat === 0) {
        mb.miniBossDashDirX = dirX;
        mb.miniBossDashDirY = dirY;
        mb.miniBossDashActive = 0.42;
        this.addShockwave(mb.x, mb.y, 130, '#E11D48', 0.35, 5);
      } else {
        for (let k = 0; k < 12; k++) {
          const a = mb.angle + (k * Math.PI * 2) / 12;
          this.fireEnemyBullet(mb.x, mb.y, a, k % 2 === 0 ? 355 : 230, mb.damage * 0.68, '#FDA4AF', 7);
        }
      }
    } else if (arch === 'stormwarden') {
      // GUARDIÃO DA TEMPESTADE: Drops emerald-cyan tesla coils + rotating shock bolts
      mb.miniBossAttackTimer = 2.1;
      if (pat === 0) {
        for (const side of [-1, 1]) {
          const a = mb.angle + side * 0.9;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'tesla',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 140, 100),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 140, 100),
            radius: 90,
            life: 3.6,
            maxLife: 3.6,
            tickTimer: 0.55,
            damage: mb.damage * 0.58,
            color: '#67E8F9',
          });
        }
      } else {
        for (let k = 0; k < 8; k++) {
          this.fireEnemyBullet(mb.x, mb.y, mb.spin + (k * Math.PI) / 4, 320, mb.damage * 0.72, '#10B981', 7.5);
        }
      }
    } else if (arch === 'solarexec') {
      // EXECUTOR SOLAR: Rotating sunburst rings + twin flame meteor telegraphs
      mb.miniBossAttackTimer = 2.0;
      if (pat === 0) {
        for (let k = 0; k < 14; k++) {
          this.fireEnemyBullet(mb.x, mb.y, mb.spin + (k * Math.PI * 2) / 14, k % 2 === 0 ? 330 : 215, mb.damage * 0.7, '#F59E0B', 7.5);
        }
      } else {
        for (let k = 0; k < 3; k++) {
          const a = mb.angle + (k - 1) * 0.85;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * 110, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 110, 95),
            targetRadius: 68,
            timer: 0.76 + k * 0.1,
            duration: 0.76 + k * 0.1,
            damage: mb.damage * 0.82,
            fromEnemy: true,
            color: '#F59E0B',
          });
        }
      }
    } else if (arch === 'abysswarden') {
      // GUARDIÃO ABISSAL: Gravity well + curving void spiral barrage
      mb.miniBossAttackTimer = 2.15;
      if (pat === 0) {
        this.hazardWells.push({
          id: this.nextId++,
          kind: 'gravity',
          x: this.clampArenaCoord(p.x, 100),
          y: this.clampArenaCoord(p.y, 100),
          radius: 108,
          life: 3.8,
          maxLife: 3.8,
          tickTimer: 0.55,
          damage: mb.damage * 0.58,
          color: '#6366F1',
        });
      } else {
        for (let k = 0; k < 12; k++) {
          const a = mb.spin + (k * Math.PI * 2) / 12;
          this.bullets.push({
            x: mb.x,
            y: mb.y,
            prevX: mb.x,
            prevY: mb.y,
            vx: Math.cos(a) * 265,
            vy: Math.sin(a) * 265,
            radius: 7.5,
            damage: mb.damage * 0.68,
            life: 3.0,
            maxLife: 3.0,
            fromEnemy: true,
            color: '#818CF8',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.25 : -1.25,
          });
        }
      }
    } else if (arch === 'neonsamura') {
      // SAMURAI NEON: Fast dash slash + perpendicular magenta blade fan
      mb.miniBossAttackTimer = 1.85;
      if (pat === 0) {
        mb.miniBossDashDirX = dirX;
        mb.miniBossDashDirY = dirY;
        mb.miniBossDashActive = 0.44;
        this.addShockwave(mb.x, mb.y, 145, '#EC4899', 0.35, 5.5);
        for (const off of [-0.4, -0.2, 0, 0.2, 0.4]) {
          this.fireEnemyBullet(mb.x, mb.y, mb.angle + off, 390, mb.damage * 0.72, '#F472B6', 7);
        }
      } else {
        for (let k = 0; k < 10; k++) {
          this.fireEnemyBullet(mb.x, mb.y, mb.angle + (k - 4.5) * 0.19, 360, mb.damage * 0.68, '#FBCFE8', 6.5);
        }
      }
    } else if (arch === 'cryoarchon') {
      // ARCONTE GLACIAL: Frost hex rings + sweeping line telegraph
      mb.miniBossAttackTimer = 2.1;
      if (pat === 0) {
        for (const off of [-0.35, 0.35]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: mb.x,
            y: mb.y,
            radius: 0,
            angle: mb.angle + off,
            length: 740,
            width: 28,
            timer: 0.74,
            duration: 0.74,
            damage: mb.damage * 0.85,
            color: '#67E8F9',
            detonated: false,
          });
        }
      } else {
        for (let k = 0; k < 12; k++) {
          this.fireEnemyBullet(mb.x, mb.y, (k * Math.PI * 2) / 12, 270, mb.damage * 0.7, '#67E8F9', 8);
        }
      }
    } else if (arch === 'thunderlord') {
      // LORDE TROVÃO: Twin tesla coils + fast electric cross-volley
      mb.miniBossAttackTimer = 2.0;
      if (pat === 0) {
        for (const side of [-1, 1]) {
          const a = mb.angle + side * 1.1;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'tesla',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 130, 100),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 130, 100),
            radius: 92,
            life: 3.5,
            maxLife: 3.5,
            tickTimer: 0.52,
            damage: mb.damage * 0.6,
            color: '#FDE047',
          });
        }
      } else {
        for (let k = 0; k < 16; k++) {
          const isFast = k % 4 === 0;
          this.fireEnemyBullet(mb.x, mb.y, mb.angle + (k * Math.PI * 2) / 16, isFast ? 390 : 240, mb.damage * 0.68, '#FDE047', isFast ? 8 : 6.5);
        }
      }
    } else if (arch === 'bloodreaper') {
      mb.miniBossAttackTimer = 1.95;
      if (pat === 0) {
        mb.miniBossDashDirX = dirX; mb.miniBossDashDirY = dirY; mb.miniBossDashActive = 0.4;
        for (const off of [-0.32, -0.16, 0, 0.16, 0.32]) this.fireEnemyBullet(mb.x, mb.y, mb.angle + off, 360, mb.damage * 0.72, '#BE123C', 8);
      } else {
        for (let k = 0; k < 14; k++) this.fireEnemyBullet(mb.x, mb.y, mb.spin + (k * Math.PI * 2) / 14, 270, mb.damage * 0.68, '#FDA4AF', 7);
      }
    } else if (arch === 'starforge') {
      mb.miniBossAttackTimer = 2.1;
      if (pat === 0) {
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI * 2) / 3 + mb.spin;
          this.telegraphs.push({ id: this.nextId++, kind: 'circle', x: this.clampArenaCoord(p.x + Math.cos(a) * 110, 90), y: this.clampArenaCoord(p.y + Math.sin(a) * 110, 90), radius: 74, angle: 0, length: 0, width: 0, timer: 0.85, duration: 0.85, damage: mb.damage * 0.8, color: '#F59E0B', detonated: false });
        }
      } else {
        for (let k = 0; k < 12; k++) this.fireEnemyBullet(mb.x, mb.y, (k * Math.PI * 2) / 12 + mb.angle, 300, mb.damage * 0.7, '#FEF08A', 8);
      }
    } else if (arch === 'voidmatriarch') {
      mb.miniBossAttackTimer = 2.2;
      if (pat === 0) {
        this.hazardWells.push({ id: this.nextId++, kind: 'gravity', x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 90, 100), y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 90, 100), radius: 105, life: 3.4, maxLife: 3.4, tickTimer: 0.5, damage: mb.damage * 0.58, color: '#7E22CE' });
      } else {
        for (let k = 0; k < 14; k++) this.fireEnemyBullet(mb.x, mb.y, mb.angle + (k * Math.PI * 2) / 14, 255, mb.damage * 0.66, '#E9D5FF', 7.5);
      }
    } else if (arch === 'ironbehemoth') {
      mb.miniBossAttackTimer = 2.15;
      if (pat === 0) {
        this.telegraphs.push({ id: this.nextId++, kind: 'circle', x: mb.x, y: mb.y, radius: 145, angle: 0, length: 0, width: 0, timer: 0.78, duration: 0.78, damage: mb.damage * 0.9, color: '#94A3B8', detonated: false });
      } else {
        for (let k = 0; k < 8; k++) this.fireEnemyBullet(mb.x, mb.y, mb.angle + (k * Math.PI * 2) / 8, 340, mb.damage * 0.74, '#FDE047', 9);
      }
    } else if (arch === 'plasmaphoenix') {
      mb.miniBossAttackTimer = 1.9;
      for (let k = 0; k < (pat === 0 ? 10 : 16); k++) {
        this.fireEnemyBullet(mb.x, mb.y, mb.angle + (k * Math.PI * 2) / (pat === 0 ? 10 : 16), pat === 0 ? 350 : 250, mb.damage * 0.68, k % 2 === 0 ? '#FB7185' : '#FDE047', 7.5);
      }
    } else if (arch === 'frostvalkyrie') {
      mb.miniBossAttackTimer = 2.0;
      if (pat === 0) {
        for (const off of [-0.3, 0, 0.3]) this.telegraphs.push({ id: this.nextId++, kind: 'line', x: mb.x, y: mb.y, radius: 0, angle: mb.angle + off, length: 680, width: 28, timer: 0.72, duration: 0.72, damage: mb.damage * 0.82, color: '#38BDF8', detonated: false });
      } else {
        for (let k = 0; k < 12; k++) this.fireEnemyBullet(mb.x, mb.y, (k * Math.PI * 2) / 12, 285, mb.damage * 0.68, '#E0F2FE', 7.5);
      }
    } else if (arch === 'stormshaman') {
      mb.miniBossAttackTimer = 2.1;
      if (pat === 0) {
        this.hazardWells.push({ id: this.nextId++, kind: 'tesla', x: this.clampArenaCoord(p.x, 100), y: this.clampArenaCoord(p.y, 100), radius: 96, life: 3.3, maxLife: 3.3, tickTimer: 0.52, damage: mb.damage * 0.6, color: '#2DD4BF' });
      } else {
        for (let k = 0; k < 10; k++) this.bullets.push({ x: mb.x, y: mb.y, prevX: mb.x, prevY: mb.y, vx: Math.cos(mb.angle + k * 0.628) * 260, vy: Math.sin(mb.angle + k * 0.628) * 260, radius: 7, damage: mb.damage * 0.68, life: 2.8, maxLife: 2.8, fromEnemy: true, color: '#2DD4BF', pierce: 1, curveRate: 1.5, hitIds: new Set<number>() });
      }
    } else if (arch === 'prismqueen') {
      mb.miniBossAttackTimer = 2.15;
      if (pat === 0) {
        this.hazardWells.push({ id: this.nextId++, kind: 'prismBeacon', x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 140, 100), y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 140, 100), radius: 85, life: 3.5, maxLife: 3.5, tickTimer: 0.6, damage: mb.damage * 0.6, color: '#E879F9' });
      } else {
        for (let k = 0; k < 12; k++) this.fireEnemyBullet(mb.x, mb.y, mb.spin + (k * Math.PI * 2) / 12, 315, mb.damage * 0.66, k % 2 === 0 ? '#E879F9' : '#22D3EE', 7.5);
      }
    } else if (arch === 'cyberphantom') {
      mb.miniBossAttackTimer = 1.85;
      mb.miniBossDashDirX = dirX; mb.miniBossDashDirY = dirY; mb.miniBossDashActive = 0.36;
      for (const off of [-0.4, -0.2, 0, 0.2, 0.4]) this.fireEnemyBullet(mb.x, mb.y, mb.angle + off, 385, mb.damage * 0.72, '#84CC16', 7.5);
    } else if (arch === 'chaosjester') {
      mb.miniBossAttackTimer = 1.75;
      for (let k = 0; k < 14; k++) {
        const spd = 210 + (k % 3) * 85;
        this.fireEnemyBullet(mb.x, mb.y, mb.spin + (k * Math.PI * 2) / 14, spd, mb.damage * 0.64, k % 2 === 0 ? '#F43F5E' : '#38BDF8', 7);
      }
    } else {
      // CAVALEIRO ASTRAL: Golden-blue telegraphed lance beams + radial star burst
      mb.miniBossAttackTimer = 2.05;
      if (pat === 0) {
        for (const off of [-0.22, 0.22]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: mb.x,
            y: mb.y,
            radius: 0,
            angle: mb.angle + off,
            length: 720,
            width: 30,
            timer: 0.72,
            duration: 0.72,
            damage: mb.damage * 0.85,
            color: '#FBBF24',
            detonated: false,
          });
        }
      } else {
        for (let k = 0; k < 10; k++) {
          this.fireEnemyBullet(mb.x, mb.y, mb.angle + (k * Math.PI * 2) / 10, 300, mb.damage * 0.68, '#60A5FA', 7.5);
        }
      }
    }
  }

  private updateBossBehavior(
    boss: EnemyEntity,
    dirX: number,
    dirY: number,
    dist: number,
    moveSpeed: number,
    dt: number
  ): void {
    const p = this.player;
    const tier = boss.bossTier ?? 1;
    const arch = boss.bossArchetype ?? 'omega';
    const hpRatio = boss.hp / Math.max(1, boss.maxHp);
    const targetPhase: 1 | 2 | 3 = hpRatio <= 0.34 ? 3 : hpRatio <= 0.67 ? 2 : 1;

    // Phase transition overdrive roar + brief invuln armor + 35% Shield recharge + Meteor Shower!
    if ((boss.bossPhase ?? 1) < targetPhase) {
      boss.bossPhase = targetPhase;
      boss.bossShieldTimer = 2.4;
      if (boss.maxShield > 0) {
        boss.shield = Math.min(boss.maxShield, boss.shield + Math.round(boss.maxShield * 0.35));
      }
      for (let m = 0; m < 4 + targetPhase * 2; m++) {
        const ma = Math.random() * Math.PI * 2;
        const mr = 80 + Math.random() * 180;
        this.meteors.push({
          id: this.nextId++,
          x: this.clampArenaCoord(p.x + Math.cos(ma) * mr, 95),
          y: this.clampArenaCoord(p.y + Math.sin(ma) * mr, 95),
          targetRadius: 72,
          timer: 0.72 + m * 0.08,
          duration: 0.72 + m * 0.08,
          damage: boss.damage * 0.85,
          fromEnemy: true,
          color: boss.color,
        });
      }
      this.sound.playBossPhase();
      this.shakeMag = Math.max(this.shakeMag, 16);
      this.hitstopTimer = 0.05;
      this.bossAlert =
        targetPhase === 3
          ? `${boss.bossName} · FASE 3 SOBRECARGA!`
          : `${boss.bossName} · FASE 2 FÚRIA!`;
      this.bossAlertTimer = 2.4;
      this.addShockwave(boss.x, boss.y, 280, boss.color, 0.62, 8);
      this.addRipple(boss.x, boss.y, 540, boss.color, 0.9);
      if (dist < 220) {
        p.x = this.clampArenaCoord(p.x - dirX * 52, 30);
        p.y = this.clampArenaCoord(p.y - dirY * 52, 30);
      }
      const ringCount = 12 + targetPhase * 4;
      for (let k = 0; k < ringCount; k++) {
        this.fireEnemyBullet(boss.x, boss.y, (k * Math.PI * 2) / ringCount, 240 + targetPhase * 22, 18 + tier * 4, boss.coreColor, 8);
      }
    }

    const phase = boss.bossPhase ?? 1;
    if ((boss.bossShieldTimer ?? 0) > 0) {
      boss.bossShieldTimer = Math.max(0, (boss.bossShieldTimer ?? 0) - dt);
    }

    // Active dash charge (used by Sentinela Ômega)
    if ((boss.bossDashActive ?? 0) > 0) {
      boss.bossDashActive = (boss.bossDashActive ?? 0) - dt;
      boss.vx = (boss.bossDashDirX ?? dirX) * (500 + phase * 45);
      boss.vy = (boss.bossDashDirY ?? dirY) * (500 + phase * 45);
      boss.bossSlamCooldown = (boss.bossSlamCooldown ?? 0) - dt;
      if (boss.bossSlamCooldown <= 0) {
        boss.bossSlamCooldown = 0.14;
        this.telegraphs.push({
          id: this.nextId++,
          kind: 'circle',
          x: boss.x,
          y: boss.y,
          radius: 56,
          angle: 0,
          length: 0,
          width: 0,
          timer: 0.72,
          duration: 0.72,
          damage: 20 + tier * 5,
          color: '#F43F5E',
          detonated: false,
        });
      }
      return;
    }

    const phaseSpeedBoost = phase === 3 ? 1.38 : phase === 2 ? 1.18 : 1.0;
    const speedMult = (dist > 250 ? 1.16 : 0.78) * phaseSpeedBoost;
    boss.vx = dirX * moveSpeed * speedMult;
    boss.vy = dirY * moveSpeed * speedMult;

    boss.bossAttackTimer = (boss.bossAttackTimer ?? 2.0) - dt;
    if (boss.bossAttackTimer > 0) return;

    const pattern = (boss.bossPatternIndex ?? 0) % 4;
    boss.bossPatternIndex = pattern + 1;
    boss.bossAttackTimer = Math.max(1.2, 2.4 - tier * 0.12 - (phase - 1) * 0.38);

    // === 5 COMPLETELY DIFFERENT BOSS ABILITY KITS ===
    if (arch === 'omega') {
      // SENTINELA ÔMEGA (Military Dreadnought: Missile clusters, wide beam, mine-laying charge, squad summon)
      if (pattern === 0) {
        const count = 4 + phase;
        for (let k = 0; k < count; k++) {
          const ox = k === 0 ? p.vx * 0.4 : (Math.random() - 0.5) * 280;
          const oy = k === 0 ? p.vy * 0.4 : (Math.random() - 0.5) * 280;
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'circle',
            x: this.clampArenaCoord(p.x + ox, 95),
            y: this.clampArenaCoord(p.y + oy, 95),
            radius: 76,
            angle: 0,
            length: 0,
            width: 0,
            timer: 0.92,
            duration: 0.92,
            damage: 26 + tier * 5,
            color: '#F43F5E',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        this.telegraphs.push({
          id: this.nextId++,
          kind: 'line',
          x: boss.x,
          y: boss.y,
          radius: 0,
          angle: boss.angle,
          length: 840,
          width: 78 + phase * 10,
          timer: 0.85,
          duration: 0.85,
          damage: 32 + tier * 6,
          color: '#F43F5E',
          detonated: false,
        });
        for (const side of [-0.55, 0.55]) {
          this.fireEnemyBullet(boss.x, boss.y, boss.angle + side, 340, 20 + tier * 4, '#FACC15', 8);
        }
      } else if (pattern === 2) {
        boss.bossDashDirX = dirX;
        boss.bossDashDirY = dirY;
        boss.bossDashActive = 0.55;
        boss.bossSlamCooldown = 0.06;
        this.sound.playBossSpawn();
      } else {
        // Shielded tactical radial volley (keeps wave enemy counts strictly exact!)
        const count = 10 + phase * 3;
        for (let k = 0; k < count; k++) {
          const a = boss.angle + (k * Math.PI * 2) / count;
          this.fireEnemyBullet(boss.x, boss.y, a, 285 + phase * 22, 22 + tier * 5, '#FACC15', 8.5);
        }
        boss.bossShieldTimer = 1.6;
      }
    } else if (arch === 'vortex') {
      // ARCONTE VORTEX (Gravity Void Reaper: Gravity wells, curved spirals, void blink nova, homing orbs)
      if (pattern === 0) {
        const wells = phase >= 2 ? 2 : 1;
        for (let k = 0; k < wells; k++) {
          const ox = (Math.random() - 0.5) * 200;
          const oy = (Math.random() - 0.5) * 200;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: this.clampArenaCoord(p.x + ox, 110),
            y: this.clampArenaCoord(p.y + oy, 110),
            radius: 135 + phase * 18,
            life: 4.5,
            maxLife: 4.5,
            tickTimer: 0.5,
            damage: 16 + tier * 4,
            color: '#A855F7',
          });
        }
      } else if (pattern === 1) {
        const count = 14 + phase * 3;
        for (let k = 0; k < count; k++) {
          const a = boss.spin + (k * Math.PI * 2) / count;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * 240,
            vy: Math.sin(a) * 240,
            radius: 7.5,
            damage: 18 + tier * 4,
            life: 3.1,
            maxLife: 3.1,
            fromEnemy: true,
            color: k % 2 === 0 ? '#A855F7' : '#38BDF8',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.25 : -1.25,
          });
        }
      } else if (pattern === 2) {
        const ba = Math.random() * Math.PI * 2;
        this.addShockwave(boss.x, boss.y, 160, '#A855F7', 0.4, 5);
        boss.x = this.clampArenaCoord(p.x + Math.cos(ba) * 240, 120);
        boss.y = this.clampArenaCoord(p.y + Math.sin(ba) * 240, 120);
        this.addShockwave(boss.x, boss.y, 180, '#38BDF8', 0.45, 6);
        for (let k = 0; k < 12; k++) {
          this.fireEnemyBullet(boss.x, boss.y, (k * Math.PI * 2) / 12, 270, 18 + tier * 4, '#38BDF8', 8);
        }
      } else {
        for (let k = 0; k < 2 + phase; k++) {
          const a = boss.angle + (k - 1) * 0.45;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * 255,
            vy: Math.sin(a) * 255,
            radius: 10,
            damage: 22 + tier * 4,
            life: 3.5,
            maxLife: 3.5,
            fromEnemy: true,
            color: '#C084FC',
            pierce: 1,
            hitIds: new Set<number>(),
            homing: true,
            homingTimer: 2.0,
          });
        }
      }
    } else if (arch === 'titan') {
      // TITÃ QUÂNTICO (Heavy Artillery Fortress: Seismic triple rings, mortar carpet lane, twin railguns, flak wall)
      if (pattern === 0) {
        this.sound.playBossSlam();
        this.shakeMag = Math.max(this.shakeMag, 12);
        for (let w = 0; w < 3; w++) {
          this.addShockwave(boss.x, boss.y, 160 + w * 110, '#F97316', 0.5 + w * 0.14, 7);
        }
        const n = 16 + phase * 4;
        for (let k = 0; k < n; k++) {
          this.fireEnemyBullet(boss.x, boss.y, (k * Math.PI * 2) / n, 230, 20 + tier * 4, '#F97316', 9.5);
        }
      } else if (pattern === 1) {
        const horiz = Math.random() < 0.5;
        for (let k = -2; k <= 2; k++) {
          const tx = horiz ? p.x + k * 95 : p.x + (Math.random() - 0.5) * 35;
          const ty = horiz ? p.y + (Math.random() - 0.5) * 35 : p.y + k * 95;
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'circle',
            x: this.clampArenaCoord(tx, 90),
            y: this.clampArenaCoord(ty, 90),
            radius: 74,
            angle: 0,
            length: 0,
            width: 0,
            timer: 0.95 + Math.abs(k) * 0.1,
            duration: 0.95 + Math.abs(k) * 0.1,
            damage: 28 + tier * 5,
            color: '#F97316',
            detonated: false,
          });
        }
      } else if (pattern === 2) {
        const nx = -Math.sin(boss.angle) * 44;
        const ny = Math.cos(boss.angle) * 44;
        for (const side of [-1, 1]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x + nx * side,
            y: boss.y + ny * side,
            radius: 0,
            angle: boss.angle,
            length: 820,
            width: 44,
            timer: 0.78,
            duration: 0.78,
            damage: 30 + tier * 6,
            color: '#FEF08A',
            detonated: false,
          });
        }
      } else {
        const rays = 7 + phase * 2;
        for (let k = 0; k < rays; k++) {
          if (k === Math.floor(rays / 2)) continue; // Fair center dodge lane!
          const off = (k - (rays - 1) * 0.5) * 0.15;
          this.fireEnemyBullet(boss.x, boss.y, boss.angle + off, 300, 22 + tier * 4, '#FB923C', 9);
        }
      }
    } else if (arch === 'hypercore') {
      // HIPER-NÚCLEO (Blazing Solar Star: 8-way laser star, meteor shower, double sunburst, corona pulse)
      if (pattern === 0) {
        const beams = phase === 3 ? 8 : 6;
        for (let k = 0; k < beams; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.spin + (k * Math.PI * 2) / beams,
            length: 760,
            width: 38,
            timer: 0.88,
            duration: 0.88,
            damage: 28 + tier * 5,
            color: '#EAB308',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        const meteors = 5 + phase * 2;
        for (let k = 0; k < meteors; k++) {
          const ox = (Math.random() - 0.5) * 440;
          const oy = (Math.random() - 0.5) * 440;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + ox, 90),
            y: this.clampArenaCoord(p.y + oy, 90),
            targetRadius: 72,
            timer: 0.8 + k * 0.12,
            duration: 0.8 + k * 0.12,
            damage: 24 + tier * 5,
            fromEnemy: true,
            color: '#FACC15',
          });
        }
      } else if (pattern === 2) {
        const count = 18 + phase * 4;
        for (let k = 0; k < count; k++) {
          const a = (k * Math.PI * 2) / count;
          this.fireEnemyBullet(boss.x, boss.y, a, k % 2 === 0 ? 320 : 210, 20 + tier * 4, k % 2 === 0 ? '#FACC15' : '#FFFFFF', 7.5);
        }
      } else {
        this.addShockwave(boss.x, boss.y, 260, '#FACC15', 0.45, 7);
        for (let k = -2; k <= 2; k++) {
          this.fireEnemyBullet(boss.x, boss.y, boss.angle + k * 0.12, 360 + Math.abs(k) * 20, 20 + tier * 4, '#F97316', 8);
        }
      }
    } else if (arch === 'prism') {
      // COLOSSO PRISMA (Crystal Laser Leviathan: Laser cage, diamond shards, prism beacons, mosaic volley)
      if (pattern === 0) {
        for (let k = -1; k <= 1; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: p.x + k * 150,
            y: p.y - 360,
            radius: 0,
            angle: Math.PI * 0.5,
            length: 720,
            width: 30,
            timer: 0.9,
            duration: 0.9,
            damage: 26 + tier * 5,
            color: '#22D3EE',
            detonated: false,
          });
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: p.x - 360,
            y: p.y + k * 150,
            radius: 0,
            angle: 0,
            length: 720,
            width: 30,
            timer: 0.9,
            duration: 0.9,
            damage: 26 + tier * 5,
            color: '#E879F9',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        const groups = 4;
        for (let g = 0; g < groups; g++) {
          const base = boss.angle + (g * Math.PI) / 2;
          for (const off of [-0.14, 0, 0.14]) {
            this.fireEnemyBullet(boss.x, boss.y, base + off, 385, 20 + tier * 4, g % 2 === 0 ? '#22D3EE' : '#E879F9', 7);
          }
        }
      } else if (pattern === 2) {
        const beacons = phase >= 2 ? 3 : 2;
        for (let k = 0; k < beacons; k++) {
          const a = (k * Math.PI * 2) / beacons + Math.random() * 0.5;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'prismBeacon',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 210, 100),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 210, 100),
            radius: 28,
            life: 4.4,
            maxLife: 4.4,
            tickTimer: 0.85,
            damage: 22 + tier * 4,
            color: '#22D3EE',
          });
        }
      } else {
        for (let k = 0; k < 16; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 16;
          this.fireEnemyBullet(boss.x, boss.y, a, k % 2 === 0 ? 310 : 225, 18 + tier * 4, k % 2 === 0 ? '#E879F9' : '#22D3EE', 7.5);
        }
      }
    } else if (arch === 'nebula') {
      // NEBULA ABISSAL (Cosmic Star-Ring: Counter-rotating starfire spirals, astral meteor ring, twin gravity wells, horizon blink)
      if (pattern === 0) {
        const arms = 12 + phase * 4;
        for (let k = 0; k < arms; k++) {
          const a = boss.spin + (k * Math.PI * 2) / arms;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * (k % 2 === 0 ? 275 : 210),
            vy: Math.sin(a) * (k % 2 === 0 ? 275 : 210),
            radius: 8,
            damage: 20 + tier * 5,
            life: 3.3,
            maxLife: 3.3,
            fromEnemy: true,
            color: k % 2 === 0 ? '#C026D3' : '#38BDF8',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.6 : -1.6,
          });
        }
      } else if (pattern === 1) {
        const count = 6 + phase * 2;
        const ringR = 165;
        for (let k = 0; k < count; k++) {
          const a = (k * Math.PI * 2) / count + Math.random() * 0.2;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * ringR, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * ringR, 95),
            targetRadius: 68,
            timer: 0.72 + k * 0.08,
            duration: 0.72 + k * 0.08,
            damage: 26 + tier * 5,
            fromEnemy: true,
            color: '#C026D3',
          });
        }
      } else if (pattern === 2) {
        for (const side of [-1, 1]) {
          const perp = boss.angle + side * Math.PI * 0.5;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: this.clampArenaCoord(p.x + Math.cos(perp) * 180, 110),
            y: this.clampArenaCoord(p.y + Math.sin(perp) * 180, 110),
            radius: 145 + phase * 16,
            life: 4.6,
            maxLife: 4.6,
            tickTimer: 0.45,
            damage: 18 + tier * 4,
            color: '#C026D3',
          });
        }
        for (let k = 0; k < 8; k++) {
          this.fireEnemyBullet(boss.x, boss.y, boss.angle + (k * Math.PI) / 4, 330, 22 + tier * 4, '#38BDF8', 8);
        }
      } else {
        const ba = Math.random() * Math.PI * 2;
        this.addShockwave(boss.x, boss.y, 190, '#C026D3', 0.42, 6);
        boss.x = this.clampArenaCoord(p.x + Math.cos(ba) * 260, 120);
        boss.y = this.clampArenaCoord(p.y + Math.sin(ba) * 260, 120);
        this.addShockwave(boss.x, boss.y, 240, '#38BDF8', 0.5, 7);
        const aimToP = Math.atan2(p.y - boss.y, p.x - boss.x);
        for (let k = -3; k <= 3; k++) {
          this.fireEnemyBullet(boss.x, boss.y, aimToP + k * 0.16, 360, 22 + tier * 5, '#E879F9', 8);
        }
      }
    } else if (arch === 'chronos') {
      // CRONOS MECÂNICO (Giant Clockwork Dreadnought: Clock-hand lasers, concentric cog rings, pendulum mortars, twin tesla beacons + shield)
      if (pattern === 0) {
        const hands = 3 + (phase >= 2 ? 1 : 0) + (phase >= 3 ? 1 : 0);
        for (let k = 0; k < hands; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + (k * Math.PI * 2) / hands,
            length: 800,
            width: 34,
            timer: 0.84,
            duration: 0.84,
            damage: 30 + tier * 6,
            color: k === 0 ? '#2DD4BF' : '#F59E0B',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        for (let ring = 0; ring < 3; ring++) {
          const n = 10 + ring * 4;
          const speed = 190 + ring * 65;
          const col = ring === 1 ? '#2DD4BF' : '#F59E0B';
          for (let k = 0; k < n; k++) {
            const a = boss.spin * (ring % 2 === 0 ? 1 : -1) + (k * Math.PI * 2) / n;
            this.fireEnemyBullet(boss.x, boss.y, a, speed, 19 + tier * 4, col, 7.5);
          }
        }
      } else if (pattern === 2) {
        const count = 5 + (phase >= 3 ? 2 : 0);
        const startOffset = -((count - 1) * 0.5) * 90;
        for (let k = 0; k < count; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'circle',
            x: this.clampArenaCoord(p.x + startOffset + k * 90, 95),
            y: this.clampArenaCoord(p.y + Math.sin(k * 0.7) * 80, 95),
            radius: 68,
            angle: 0,
            length: 0,
            width: 0,
            timer: 0.7 + k * 0.11,
            duration: 0.7 + k * 0.11,
            damage: 28 + tier * 5,
            color: '#F59E0B',
            detonated: false,
          });
        }
      } else {
        for (const side of [-1, 1]) {
          const a = boss.angle + side * 0.9;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'tesla',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 195, 110),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 195, 110),
            radius: 92,
            life: 4.5,
            maxLife: 4.5,
            tickTimer: 0.65,
            damage: 20 + tier * 4,
            color: '#2DD4BF',
          });
        }
        boss.bossShieldTimer = 1.6;
        for (const off of [-0.28, -0.1, 0.1, 0.28]) {
          this.fireEnemyBullet(boss.x, boss.y, boss.angle + off, 390, 22 + tier * 4, '#2DD4BF', 7.5);
        }
      }
    } else if (arch === 'eclipse') {
      // ECLIPSE PRIMORDIAL: Obsidian-gold corona ring, twin solar laser beams, meteor rain, shadow blink slam
      if (pattern === 0) {
        const count = 16 + phase * 4;
        for (let k = 0; k < count; k++) {
          const a = boss.spin + (k * Math.PI * 2) / count;
          this.fireEnemyBullet(boss.x, boss.y, a, k % 2 === 0 ? 320 : 210, boss.damage * 0.65, k % 2 === 0 ? '#F59E0B' : '#FEF08A', 8.5);
        }
      } else if (pattern === 1) {
        for (const off of [-0.22, 0.22]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + off,
            length: 840,
            width: 42,
            timer: 0.78,
            duration: 0.78,
            damage: boss.damage * 0.9,
            color: '#F59E0B',
            detonated: false,
          });
        }
      } else if (pattern === 2) {
        for (let k = 0; k < 6 + phase * 2; k++) {
          const a = Math.random() * Math.PI * 2;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * (60 + Math.random() * 190), 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * (60 + Math.random() * 190), 95),
            targetRadius: 74,
            timer: 0.66 + k * 0.08,
            duration: 0.66 + k * 0.08,
            damage: boss.damage * 0.85,
            fromEnemy: true,
            color: '#F59E0B',
          });
        }
      } else {
        const ba = Math.random() * Math.PI * 2;
        boss.x = this.clampArenaCoord(p.x + Math.cos(ba) * 240, 120);
        boss.y = this.clampArenaCoord(p.y + Math.sin(ba) * 240, 120);
        this.addShockwave(boss.x, boss.y, 260, '#F59E0B', 0.5, 8);
        boss.bossShieldTimer = 1.6;
        for (let k = 0; k < 10; k++) {
          this.fireEnemyBullet(boss.x, boss.y, (k * Math.PI * 2) / 10, 355, boss.damage * 0.7, '#FDE047', 8.5);
        }
      }
    } else if (arch === 'leviathan') {
      // LEVIATÃ CÓSMICO: Triple curving tidal spirals, twin gravity wells, piercing sweeps, shock ring burst
      if (pattern === 0) {
        const arms = 15 + phase * 3;
        for (let k = 0; k < arms; k++) {
          const a = boss.spin + (k * Math.PI * 2) / arms;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * 270,
            vy: Math.sin(a) * 270,
            radius: 8.5,
            damage: boss.damage * 0.65,
            life: 3.4,
            maxLife: 3.4,
            fromEnemy: true,
            color: '#14B8A6',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.85 : -1.85,
          });
        }
      } else if (pattern === 1) {
        for (const side of [-1, 1]) {
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: this.clampArenaCoord(p.x + Math.cos(boss.angle + side * 1.4) * 185, 110),
            y: this.clampArenaCoord(p.y + Math.sin(boss.angle + side * 1.4) * 185, 110),
            radius: 155,
            life: 4.5,
            maxLife: 4.5,
            tickTimer: 0.4,
            damage: boss.damage * 0.55,
            color: '#14B8A6',
          });
        }
      } else if (pattern === 2) {
        for (let k = 0; k < 4; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + (k * Math.PI) / 2,
            length: 800,
            width: 34,
            timer: 0.8,
            duration: 0.8,
            damage: boss.damage * 0.85,
            color: '#2DD4BF',
            detonated: false,
          });
        }
      } else {
        for (let k = 0; k < 18; k++) {
          this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 18, 305, boss.damage * 0.65, '#99F6E4', 7.5);
        }
      }
    } else if (arch === 'seraph') {
      // SERAFIM DO CAOS: Feathered homing volley, 4-way crimson cross laser, sky meteors, blinding nova
      if (pattern === 0) {
        const count = 6 + phase * 2;
        for (let k = 0; k < count; k++) {
          const a = boss.angle + (k - (count - 1) * 0.5) * 0.34;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * 265,
            vy: Math.sin(a) * 265,
            radius: 8.5,
            damage: boss.damage * 0.72,
            life: 3.3,
            maxLife: 3.3,
            fromEnemy: true,
            color: '#FB7185',
            pierce: 1,
            hitIds: new Set<number>(),
            homing: true,
            homingTimer: 2.1,
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 4; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + Math.PI * 0.25 + (k * Math.PI) / 2,
            length: 840,
            width: 38,
            timer: 0.76,
            duration: 0.76,
            damage: boss.damage * 0.9,
            color: '#FB7185',
            detonated: false,
          });
        }
      } else if (pattern === 2) {
        for (let k = 0; k < 7 + phase; k++) {
          const a = (k * Math.PI * 2) / (7 + phase);
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * 145, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 145, 95),
            targetRadius: 72,
            timer: 0.68 + k * 0.07,
            duration: 0.68 + k * 0.07,
            damage: boss.damage * 0.85,
            fromEnemy: true,
            color: '#F43F5E',
          });
        }
      } else {
        this.addShockwave(boss.x, boss.y, 310, '#FFF1F2', 0.55, 8);
        for (let k = 0; k < 20; k++) {
          this.fireEnemyBullet(boss.x, boss.y, (k * Math.PI * 2) / 20, k % 2 === 0 ? 345 : 230, boss.damage * 0.65, '#FFF1F2', 7.5);
        }
      }
    } else if (arch === 'cyberking') {
      // IMPERADOR QUÂNTICO: Twin rail-cannon telegraphs, tesla grid coils, rapid dash blitz, EMP overload ring
      if (pattern === 0) {
        for (const off of [-0.14, 0, 0.14]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + off,
            length: 860,
            width: 30,
            timer: 0.66,
            duration: 0.66,
            damage: boss.damage * 0.9,
            color: '#84CC16',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 3; k++) {
          const a = boss.angle + (k - 1) * 1.1;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'tesla',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 160, 110),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 160, 110),
            radius: 96,
            life: 4.5,
            maxLife: 4.5,
            tickTimer: 0.45,
            damage: boss.damage * 0.6,
            color: '#22D3EE',
          });
        }
      } else if (pattern === 2) {
        boss.bossDashDirX = dirX;
        boss.bossDashDirY = dirY;
        boss.bossDashActive = 0.55;
        this.addShockwave(boss.x, boss.y, 170, '#84CC16', 0.35, 6);
      } else {
        for (let k = 0; k < 16; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 16;
          this.fireEnemyBullet(boss.x, boss.y, a, 380, boss.damage * 0.72, k % 2 === 0 ? '#84CC16' : '#22D3EE', 7.5);
        }
      }
    } else if (arch === 'apocalypse') {
      // DEVASTADOR ÔMEGA: Triple earthquake slams, magma meteor storm, sweeping flame spiral, armored shield charge
      if (pattern === 0) {
        for (let k = 0; k < 5 + phase; k++) {
          const a = (k * Math.PI * 2) / (5 + phase);
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'circle',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 130, 100),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 130, 100),
            radius: 94,
            angle: 0,
            length: 0,
            width: 0,
            timer: 0.68 + k * 0.08,
            duration: 0.68 + k * 0.08,
            damage: boss.damage * 0.9,
            color: '#EA580C',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 8 + phase * 2; k++) {
          const a = Math.random() * Math.PI * 2;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * (40 + Math.random() * 210), 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * (40 + Math.random() * 210), 95),
            targetRadius: 76,
            timer: 0.62 + k * 0.06,
            duration: 0.62 + k * 0.06,
            damage: boss.damage * 0.85,
            fromEnemy: true,
            color: '#EA580C',
          });
        }
      } else if (pattern === 2) {
        for (let k = 0; k < 18; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 18;
          this.fireEnemyBullet(boss.x, boss.y, a, k % 2 === 0 ? 345 : 240, boss.damage * 0.68, '#FEF08A', 8.5);
        }
      } else {
        boss.bossShieldTimer = 2.0;
        boss.bossDashDirX = dirX;
        boss.bossDashDirY = dirY;
        boss.bossDashActive = 0.58;
        this.addShockwave(boss.x, boss.y, 260, '#EA580C', 0.45, 9);
      }
    } else if (arch === 'valkyrie') {
      // VALQUÍRIA ASTRAL: Twin feather laser beams, spiraling sky darts, dashing strike, radial light wave
      if (pattern === 0) {
        for (const off of [-0.32, 0, 0.32]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + off,
            length: 880,
            width: 30,
            timer: 0.72,
            duration: 0.72,
            damage: boss.damage * 0.85,
            color: '#38BDF8',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 16; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 16;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * 280,
            vy: Math.sin(a) * 280,
            radius: 7,
            damage: boss.damage * 0.65,
            life: 3.1,
            maxLife: 3.1,
            fromEnemy: true,
            color: '#7DD3FC',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.15 : -1.15,
          });
        }
      } else if (pattern === 2) {
        boss.bossDashDirX = dirX;
        boss.bossDashDirY = dirY;
        boss.bossDashActive = 0.5;
        this.addShockwave(boss.x, boss.y, 210, '#F8FAFC', 0.4, 7);
      } else {
        for (let k = 0; k < 20; k++) {
          this.fireEnemyBullet(boss.x, boss.y, (k * Math.PI * 2) / 20, k % 2 === 0 ? 330 : 215, boss.damage * 0.65, '#F8FAFC', 7.5);
        }
      }
    } else if (arch === 'obsidianlord') {
      // LORDE DE OBSIDIANA: Dark gravity wells, crimson crystal meteors, expanding shard rings
      if (pattern === 0) {
        for (const side of [-1, 1]) {
          const a = boss.angle + side * 1.15;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 145, 100),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 145, 100),
            radius: 120,
            life: 4.2,
            maxLife: 4.2,
            tickTimer: 0.55,
            damage: boss.damage * 0.58,
            color: '#9333EA',
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 6 + phase; k++) {
          const a = (k * Math.PI * 2) / (6 + phase);
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * 140, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 140, 95),
            targetRadius: 72,
            timer: 0.7 + k * 0.08,
            duration: 0.7 + k * 0.08,
            damage: boss.damage * 0.8,
            fromEnemy: true,
            color: '#F43F5E',
          });
        }
      } else {
        for (let k = 0; k < 18; k++) {
          this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 18, 290, boss.damage * 0.68, k % 2 === 0 ? '#C084FC' : '#F43F5E', 8);
        }
      }
    } else if (arch === 'supernova') {
      // SUPERNOVA REX: Golden-rose star flares, radial nova rings, solar shockwaves
      if (pattern === 0) {
        for (let k = 0; k < 24; k++) {
          this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 24, k % 2 === 0 ? 335 : 225, boss.damage * 0.62, k % 2 === 0 ? '#FACC15' : '#FB7185', 8);
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 7 + phase; k++) {
          const a = Math.random() * Math.PI * 2;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * (50 + Math.random() * 190), 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * (50 + Math.random() * 190), 95),
            targetRadius: 70,
            timer: 0.68 + k * 0.07,
            duration: 0.68 + k * 0.07,
            damage: boss.damage * 0.78,
            fromEnemy: true,
            color: '#FACC15',
          });
        }
      } else {
        this.addShockwave(boss.x, boss.y, 330, '#FACC15', 0.55, 8);
        for (let k = 0; k < 12; k++) {
          this.fireEnemyBullet(boss.x, boss.y, boss.angle + (k * Math.PI * 2) / 12, 360, boss.damage * 0.72, '#FB7185', 8.5);
        }
      }
    } else if (arch === 'celestial') {
      // IMPERADOR CELESTIAL: Counter-rotating radiant rings, divine meteor rain, cross laser beams
      if (pattern === 0) {
        for (let k = 0; k < 4; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + (k * Math.PI) / 2,
            length: 920,
            width: 34,
            timer: 0.7,
            duration: 0.7,
            damage: boss.damage * 0.88,
            color: '#FDE047',
            detonated: false,
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 22; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 22;
          this.fireEnemyBullet(boss.x, boss.y, a, k % 2 === 0 ? 340 : 210, boss.damage * 0.66, '#FFFFFF', 8);
        }
      } else {
        for (let k = 0; k < 6 + phase; k++) {
          const a = (k * Math.PI * 2) / (6 + phase);
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * 145, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 145, 95),
            targetRadius: 74,
            timer: 0.68 + k * 0.08,
            duration: 0.68 + k * 0.08,
            damage: boss.damage * 0.82,
            fromEnemy: true,
            color: '#FDE047',
          });
        }
      }
    } else if (arch === 'voidtitan') {
      // TITÃ DO VAZIO: Triple gravity wells, curving void spirals, crushing dash slam
      if (pattern === 0) {
        for (let k = 0; k < 3; k++) {
          const a = boss.angle + (k * Math.PI * 2) / 3;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'gravity',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 150, 100),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 150, 100),
            radius: 122,
            life: 4.1,
            maxLife: 4.1,
            tickTimer: 0.55,
            damage: boss.damage * 0.6,
            color: '#7C3AED',
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 18; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 18;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * 270,
            vy: Math.sin(a) * 270,
            radius: 8,
            damage: boss.damage * 0.68,
            life: 3.2,
            maxLife: 3.2,
            fromEnemy: true,
            color: '#E879F9',
            pierce: 1,
            hitIds: new Set<number>(),
            curveRate: k % 2 === 0 ? 1.2 : -1.2,
          });
        }
      } else {
        boss.bossDashDirX = dirX;
        boss.bossDashDirY = dirY;
        boss.bossDashActive = 0.54;
        this.addShockwave(boss.x, boss.y, 260, '#7C3AED', 0.45, 8);
      }
    } else if (arch === 'infernox') {
      // INFERNOX SUPREMO: Volcanic crater barrage, flame ring nova, sweeping ember lances
      if (pattern === 0) {
        for (let k = 0; k < 8 + phase; k++) {
          const a = Math.random() * Math.PI * 2;
          this.meteors.push({
            id: this.nextId++,
            x: this.clampArenaCoord(p.x + Math.cos(a) * (40 + Math.random() * 210), 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * (40 + Math.random() * 210), 95),
            targetRadius: 72,
            timer: 0.65 + k * 0.06,
            duration: 0.65 + k * 0.06,
            damage: boss.damage * 0.84,
            fromEnemy: true,
            color: '#EF4444',
          });
        }
      } else if (pattern === 1) {
        for (let k = 0; k < 24; k++) {
          this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 24, 305, boss.damage * 0.66, k % 2 === 0 ? '#EF4444' : '#FACC15', 8);
        }
      } else {
        for (const off of [-0.4, -0.2, 0, 0.2, 0.4]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + off,
            length: 900,
            width: 28,
            timer: 0.72,
            duration: 0.72,
            damage: boss.damage * 0.85,
            color: '#F97316',
            detonated: false,
          });
        }
      }
    } else if (arch === 'glacialrex') {
      // GLACIAL REX: Diamond-prism ricochet storm, cryo blasts, frost line sweeps
      if (pattern === 0) {
        for (let k = 0; k < 14; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 14;
          this.bullets.push({
            x: boss.x,
            y: boss.y,
            prevX: boss.x,
            prevY: boss.y,
            vx: Math.cos(a) * 340,
            vy: Math.sin(a) * 340,
            radius: 7.5,
            damage: boss.damage * 0.7,
            life: 3.1,
            maxLife: 3.1,
            fromEnemy: true,
            color: '#22D3EE',
            pierce: 1,
            ricochet: 1,
            hitIds: new Set<number>(),
          });
        }
      } else if (pattern === 1) {
        for (const off of [-0.28, 0.28]) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + off,
            length: 880,
            width: 34,
            timer: 0.74,
            duration: 0.74,
            damage: boss.damage * 0.86,
            color: '#ECFEFF',
            detonated: false,
          });
        }
      } else {
        for (let k = 0; k < 6; k++) {
          const a = boss.angle + (k * Math.PI * 2) / 6;
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'circle',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 145, 95),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 145, 95),
            radius: 72,
            angle: 0,
            length: 0,
            width: 0,
            timer: 0.78,
            duration: 0.78,
            damage: boss.damage * 0.82,
            color: '#22D3EE',
            detonated: false,
          });
        }
      }
    } else if (arch === 'omegacrown') {
      // COROA ÔMEGA: Hybrid sovereign firing spiral fans, prism beacons, multi-dash strikes, laser crossbars
      if (pattern === 0) {
        for (let k = 0; k < 20; k++) {
          const a = boss.spin + (k * Math.PI * 2) / 20;
          this.fireEnemyBullet(boss.x, boss.y, a, k % 2 === 0 ? 355 : 230, boss.damage * 0.68, k % 2 === 0 ? '#F472B6' : '#38BDF8', 8);
        }
      } else if (pattern === 1) {
        for (const side of [-1, 1]) {
          const a = boss.angle + side * 1.1;
          this.hazardWells.push({
            id: this.nextId++,
            kind: 'prismBeacon',
            x: this.clampArenaCoord(p.x + Math.cos(a) * 150, 100),
            y: this.clampArenaCoord(p.y + Math.sin(a) * 150, 100),
            radius: 95,
            life: 4.0,
            maxLife: 4.0,
            tickTimer: 0.55,
            damage: boss.damage * 0.62,
            color: '#F472B6',
          });
        }
      } else if (pattern === 2) {
        boss.bossDashDirX = dirX;
        boss.bossDashDirY = dirY;
        boss.bossDashActive = 0.52;
        this.addShockwave(boss.x, boss.y, 280, '#F472B6', 0.45, 8);
      } else {
        for (let k = 0; k < 4; k++) {
          this.telegraphs.push({
            id: this.nextId++,
            kind: 'line',
            x: boss.x,
            y: boss.y,
            radius: 0,
            angle: boss.angle + (k * Math.PI) / 2 + Math.PI / 4,
            length: 920,
            width: 32,
            timer: 0.7,
            duration: 0.7,
            damage: boss.damage * 0.88,
            color: '#38BDF8',
            detonated: false,
          });
        }
      }
    } else if (arch === 'solarempress') {
      if (pattern === 0) {
        for (let k = 0; k < 20; k++) this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 20, 310, boss.damage * 0.7, '#FB923C', 8.5);
      } else if (pattern === 1) {
        for (let k = 0; k < 4; k++) this.telegraphs.push({ id: this.nextId++, kind: 'line', x: boss.x, y: boss.y, radius: 0, angle: boss.angle + (k * Math.PI) / 2, length: 940, width: 34, timer: 0.72, duration: 0.72, damage: boss.damage * 0.88, color: '#FEF08A', detonated: false });
      } else {
        for (let k = 0; k < 4; k++) this.meteors.push({ id: this.nextId++, x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 200, 90), y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 200, 90), targetRadius: 88, timer: 0.75 + k * 0.14, duration: 0.75 + k * 0.14, damage: boss.damage * 0.84, fromEnemy: true, color: '#FB923C' });
      }
    } else if (arch === 'abyssleviathan') {
      if (pattern === 0) {
        this.hazardWells.push({ id: this.nextId++, kind: 'gravity', x: this.clampArenaCoord(p.x, 100), y: this.clampArenaCoord(p.y, 100), radius: 135, life: 4.2, maxLife: 4.2, tickTimer: 0.5, damage: boss.damage * 0.65, color: '#3B82F6' });
      } else {
        for (let k = 0; k < 18; k++) this.bullets.push({ x: boss.x, y: boss.y, prevX: boss.x, prevY: boss.y, vx: Math.cos(boss.spin + k * 0.349) * 260, vy: Math.sin(boss.spin + k * 0.349) * 260, radius: 8, damage: boss.damage * 0.68, life: 3.1, maxLife: 3.1, fromEnemy: true, color: '#22D3EE', pierce: 1, curveRate: k % 2 === 0 ? 1.2 : -1.2, hitIds: new Set<number>() });
      }
    } else if (arch === 'stormtitan') {
      if (pattern === 0) {
        for (const side of [-1, 1]) this.hazardWells.push({ id: this.nextId++, kind: 'tesla', x: this.clampArenaCoord(p.x + side * 140, 100), y: this.clampArenaCoord(p.y, 100), radius: 105, life: 3.8, maxLife: 3.8, tickTimer: 0.48, damage: boss.damage * 0.64, color: '#EAB308' });
      } else {
        for (let k = 0; k < 22; k++) this.fireEnemyBullet(boss.x, boss.y, boss.angle + (k * Math.PI * 2) / 22, k % 2 === 0 ? 380 : 240, boss.damage * 0.68, '#38BDF8', 8);
      }
    } else if (arch === 'crimsonshogun') {
      if (pattern === 0) {
        boss.bossDashDirX = dirX; boss.bossDashDirY = dirY; boss.bossDashActive = 0.48;
        for (let k = -3; k <= 3; k++) this.fireEnemyBullet(boss.x, boss.y, boss.angle + k * 0.14, 410, boss.damage * 0.74, '#DC2626', 8.5);
      } else {
        for (let k = 0; k < 4; k++) this.telegraphs.push({ id: this.nextId++, kind: 'line', x: boss.x, y: boss.y, radius: 0, angle: boss.angle + (k * Math.PI) / 4, length: 900, width: 30, timer: 0.68, duration: 0.68, damage: boss.damage * 0.86, color: '#FECACA', detonated: false });
      }
    } else if (arch === 'crystalseraph') {
      if (pattern === 0) {
        this.hazardWells.push({ id: this.nextId++, kind: 'prismBeacon', x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 160, 100), y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 160, 100), radius: 100, life: 4.0, maxLife: 4.0, tickTimer: 0.52, damage: boss.damage * 0.66, color: '#67E8F9' });
      } else {
        for (let k = 0; k < 18; k++) this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 18, 325, boss.damage * 0.68, k % 2 === 0 ? '#67E8F9' : '#F5D0FE', 8);
      }
    } else if (arch === 'ironoverlord') {
      if (pattern === 0) {
        this.telegraphs.push({ id: this.nextId++, kind: 'circle', x: boss.x, y: boss.y, radius: 195, angle: 0, length: 0, width: 0, timer: 0.75, duration: 0.75, damage: boss.damage * 0.94, color: '#F97316', detonated: false });
      } else {
        for (let k = 0; k < 16; k++) this.fireEnemyBullet(boss.x, boss.y, boss.angle + (k * Math.PI * 2) / 16, 355, boss.damage * 0.74, '#94A3B8', 9.5);
      }
    } else if (arch === 'nebulawitch') {
      if (pattern === 0) {
        for (let k = 0; k < 2; k++) this.hazardWells.push({ id: this.nextId++, kind: 'gravity', x: this.clampArenaCoord(p.x + (k === 0 ? -150 : 150), 100), y: this.clampArenaCoord(p.y, 100), radius: 110, life: 3.9, maxLife: 3.9, tickTimer: 0.52, damage: boss.damage * 0.62, color: '#D946EF' });
      } else {
        for (let k = 0; k < 20; k++) this.bullets.push({ x: boss.x, y: boss.y, prevX: boss.x, prevY: boss.y, vx: Math.cos(boss.spin + k * 0.314) * 285, vy: Math.sin(boss.spin + k * 0.314) * 285, radius: 7.5, damage: boss.damage * 0.66, life: 2.9, maxLife: 2.9, fromEnemy: true, color: '#D946EF', pierce: 1, curveRate: 1.35, hitIds: new Set<number>() });
      }
    } else if (arch === 'frostmonarch') {
      if (pattern === 0) {
        for (let k = 0; k < 5; k++) this.telegraphs.push({ id: this.nextId++, kind: 'circle', x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 240, 90), y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 240, 90), radius: 82, angle: 0, length: 0, width: 0, timer: 0.78, duration: 0.78, damage: boss.damage * 0.85, color: '#0EA5E9', detonated: false });
      } else {
        for (let k = 0; k < 24; k++) this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 24, 275, boss.damage * 0.66, '#E0F2FE', 8);
      }
    } else if (arch === 'chaosgod') {
      if (pattern === 0) {
        for (let k = 0; k < 24; k++) this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 24, 210 + (k % 3) * 80, boss.damage * 0.7, k % 2 === 0 ? '#F43F5E' : '#A855F7', 8);
      } else if (pattern === 1) {
        for (let k = 0; k < 5; k++) this.meteors.push({ id: this.nextId++, x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 250, 90), y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 250, 90), targetRadius: 84, timer: 0.7 + k * 0.12, duration: 0.7 + k * 0.12, damage: boss.damage * 0.82, fromEnemy: true, color: '#A855F7' });
      } else {
        boss.bossDashDirX = dirX; boss.bossDashDirY = dirY; boss.bossDashActive = 0.54;
        this.addShockwave(boss.x, boss.y, 290, '#F43F5E', 0.45, 8);
      }
    } else if (arch === 'eternitycore') {
      if (pattern === 0) {
        for (let k = 0; k < 28; k++) this.fireEnemyBullet(boss.x, boss.y, boss.spin + (k * Math.PI * 2) / 28, k % 2 === 0 ? 375 : 235, boss.damage * 0.72, k % 2 === 0 ? '#FDE047' : '#22D3EE', 8.5);
      } else if (pattern === 1) {
        for (const side of [-1, 1]) this.hazardWells.push({ id: this.nextId++, kind: 'prismBeacon', x: this.clampArenaCoord(p.x + side * 165, 100), y: this.clampArenaCoord(p.y, 100), radius: 102, life: 4.1, maxLife: 4.1, tickTimer: 0.5, damage: boss.damage * 0.68, color: '#FDE047' });
      } else if (pattern === 2) {
        for (let k = 0; k < 6; k++) this.telegraphs.push({ id: this.nextId++, kind: 'line', x: boss.x, y: boss.y, radius: 0, angle: boss.angle + (k * Math.PI) / 3, length: 980, width: 32, timer: 0.68, duration: 0.68, damage: boss.damage * 0.9, color: '#22D3EE', detonated: false });
      } else {
        for (let k = 0; k < 5; k++) this.meteors.push({ id: this.nextId++, x: this.clampArenaCoord(p.x + (Math.random() - 0.5) * 260, 90), y: this.clampArenaCoord(p.y + (Math.random() - 0.5) * 260, 90), targetRadius: 90, timer: 0.68 + k * 0.12, duration: 0.68 + k * 0.12, damage: boss.damage * 0.85, fromEnemy: true, color: '#FDE047' });
      }
    }
  }

  private updateTelegraphs(dt: number): void {
    const p = this.player;
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const z = this.telegraphs[i];
      z.timer -= dt;
      if (z.timer > 0) continue;

      this.telegraphs.splice(i, 1);
      const col = z.color || '#F43F5E';
      const isMortar = z.radius <= 68;
      this.sound.playBossSlam();
      this.shakeMag = Math.max(this.shakeMag, isMortar ? 4.5 : 9.0);

      if (z.kind === 'circle') {
        this.addShockwave(z.x, z.y, z.radius * 1.18, col, 0.44, isMortar ? 4.5 : 6.5);
        this.addRipple(z.x, z.y, z.radius * 2.4, col, isMortar ? 0.42 : 0.65);
        this.spawnExplosion(z.x, z.y, col, isMortar ? 12 : 16, isMortar ? 1.1 : 1.4);
        if (Math.hypot(p.x - z.x, p.y - z.y) <= z.radius + p.radius * 0.6) {
          this.damagePlayer(z.damage);
        }
      } else {
        const dx = Math.cos(z.angle);
        const dy = Math.sin(z.angle);
        this.lasers.push({
          x1: z.x,
          y1: z.y,
          x2: z.x + dx * z.length,
          y2: z.y + dy * z.length,
          angle: z.angle,
          life: 0.3,
          maxLife: 0.3,
          width: z.width * 0.65,
          color: col,
        });

        const proj = (p.x - z.x) * dx + (p.y - z.y) * dy;
        const perp = Math.abs((p.x - z.x) * -dy + (p.y - z.y) * dx);
        if (proj >= 0 && proj <= z.length && perp <= z.width * 0.5 + p.radius * 0.6) {
          this.damagePlayer(z.damage);
        }
      }
    }
  }

  private fireEnemyBullet(
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number,
    color: string,
    radius: number
  ): void {
    this.bullets.push({
      x,
      y,
      prevX: x,
      prevY: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      damage,
      life: 2.8,
      maxLife: 2.8,
      fromEnemy: true,
      color,
      pierce: 1,
      hitIds: new Set<number>(),
    });
  }

  private flushPendingHazards(): void {
    if (!this.pendingClearEnemyHazards) return;
    this.pendingClearEnemyHazards = false;
    this.bullets = this.bullets.filter((b) => !b.fromEnemy);
    this.telegraphs = [];
  }

  private updateBullets(dt: number, isDemo: boolean): void {
    const p = this.player;
    const bulletCount = this.bullets.length;
    for (let i = 0; i < bulletCount; i++) {
      const b = this.bullets[i];
      if (!b || b.life <= 0) continue;
      if (b.fromEnemy && this.pendingClearEnemyHazards) {
        b.life = 0;
        continue;
      }

      b.prevX = b.x;
      b.prevY = b.y;
      if (b.homing && (b.homingTimer ?? 0) > 0 && !isDemo) {
        b.homingTimer = (b.homingTimer ?? 0) - dt;
        const spd = Math.hypot(b.vx, b.vy) || 240;
        const curA = Math.atan2(b.vy, b.vx);
        const targetA = Math.atan2(p.y - b.y, p.x - b.x);
        const nextA = lerpAngle(curA, targetA, 1 - Math.exp(-3.4 * dt));
        b.vx = Math.cos(nextA) * spd;
        b.vy = Math.sin(nextA) * spd;
      } else if (b.curveRate) {
        const spd = Math.hypot(b.vx, b.vy) || 240;
        const nextA = Math.atan2(b.vy, b.vx) + b.curveRate * dt;
        b.vx = Math.cos(nextA) * spd;
        b.vy = Math.sin(nextA) * spd;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.life <= 0 || Math.abs(b.x) > HALF_ARENA + 100 || Math.abs(b.y) > HALF_ARENA + 100) {
        b.life = 0;
        continue;
      }

      if (b.fromEnemy) {
        if (!isDemo && Math.hypot(b.x - p.x, b.y - p.y) <= b.radius + p.radius * 0.75) {
          this.damagePlayer(b.damage);
          this.spawnExplosion(b.x, b.y, b.color, 6, 0.7);
          b.life = 0;
        }
        continue;
      }

      // Player bullets can shoot open Golden Loot Crates!
      if (!isDemo && this.crates.length > 0) {
        let hitCrate = false;
        for (const c of this.crates) {
          if (c.hp <= 0) continue;
          if (Math.hypot(b.x - c.x, b.y - c.y) <= c.radius + b.radius + 3) {
            this.damageCrate(c, b.damage);
            this.addParticle(b.x, b.y, -b.vx * 0.15, -b.vy * 0.15, 3, '#FDE047', 0.2, 'spark');
            b.pierce -= 1;
            if (b.pierce <= 0) {
              b.life = 0;
              hitCrate = true;
              break;
            }
          }
        }
        if (hitCrate) continue;
      }

      const enemyCount = this.enemies.length;
      for (let ei = 0; ei < enemyCount; ei++) {
        const e = this.enemies[ei];
        if (!e || e.hp <= 0 || b.hitIds.has(e.id)) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) <= e.radius + b.radius + 3) {
          b.hitIds.add(e.id);
          b.pierce -= 1;

          if (isDemo) {
            e.hp -= 16;
            e.hitFlash = 0.08;
            e.squash = 0.7;
            if (e.hp <= 0) this.spawnExplosion(e.x, e.y, e.color, 10, 1.0);
          } else {
            // Check directional Aegis shield mitigation for Shielder & Juggernaut robots
            let mitigated = false;
            if (e.kind === 'shielder' || e.kind === 'juggernaut') {
              const incomingAngle = Math.atan2(b.y - e.y, b.x - e.x);
              let diff = incomingAngle - e.shieldAngle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              if (Math.abs(diff) < (e.kind === 'juggernaut' ? 1.0 : 0.9)) mitigated = true;
            }
            this.damageEnemy(e, mitigated ? b.damage * 0.44 : b.damage, mitigated ? '#93C5FD' : b.isPrismShard ? '#E879F9' : '#F8FAFC', false, mitigated);
          }

          this.addParticle(b.x, b.y, -b.vx * 0.15 + (Math.random() - 0.5) * 90, -b.vy * 0.15 + (Math.random() - 0.5) * 90, 2.8, b.isPrismShard ? '#E879F9' : '#BAE6FD', 0.18, 'spark');

          // Prism Shard ricochets cleanly to the nearest unhit enemy!
          if (b.isPrismShard && (b.ricochet ?? 0) > 0) {
            let nextTarget: EnemyEntity | null = null;
            let bestD = 360;
            for (const cand of this.enemies) {
              if (cand.hp <= 0 || b.hitIds.has(cand.id)) continue;
              const d = Math.hypot(cand.x - b.x, cand.y - b.y);
              if (d < bestD) {
                bestD = d;
                nextTarget = cand;
              }
            }
            if (nextTarget) {
              b.ricochet = (b.ricochet ?? 0) - 1;
              b.pierce = 1;
              b.damage *= this.player.upgrades.prism >= 4 ? 1.2 : 1.0;
              const na = Math.atan2(nextTarget.y - b.y, nextTarget.x - b.x);
              b.vx = Math.cos(na) * 630;
              b.vy = Math.sin(na) * 630;
              b.color = b.color === '#38BDF8' ? '#E879F9' : '#38BDF8';
              break;
            }
          }

          if (b.pierce <= 0) {
            b.life = 0;
            break;
          }
        }
      }
    }

    const clearEnemyHazards = this.pendingClearEnemyHazards;
    this.bullets = this.bullets.filter((b) => b.life > 0 && (!clearEnemyHazards || !b.fromEnemy));
    if (clearEnemyHazards) {
      this.pendingClearEnemyHazards = false;
      this.telegraphs = [];
      this.hazardWells = [];
    }

    if (isDemo) this.enemies = this.enemies.filter((e) => e.hp > 0);
  }

  private damageEnemy(
    e: EnemyEntity,
    amount: number,
    textColor: string,
    isCrit: boolean,
    isBlocked: boolean
  ): void {
    if (e.hp <= 0) return;
    // Boss phase transition armor & elite shield reduce incoming damage!
    const shieldMult =
      e.kind === 'boss' && (e.bossShieldTimer ?? 0) > 0
        ? 0.45
        : e.elitePower === 'shield'
          ? 0.72
          : 1.0;
    const furyDmg = this.overdriveActive ? 1.9 : 1.0;
    const critLv = this.save.upgrades.crit;
    const critChance = Math.min(1.0, critLv * 0.02);
    const procCrit = !isCrit && Math.random() < critChance;
    const finalCrit = isCrit || procCrit;
    const critMult = procCrit ? 2.0 + Math.max(0, critLv - 50) * 0.04 : 1.0;

    const dmg = Math.max(1, Math.round(amount * shieldMult * furyDmg * critMult));

    // Energy shield absorbs incoming damage before main HP is touched!
    if (e.shield > 0) {
      const absorbed = Math.min(e.shield, dmg);
      e.shield -= absorbed;
      e.shieldHitFlash = 0.095;
      e.squash = Math.min(1, e.squash + 0.2);

      if (e.shield <= 0) {
        this.sound.playShieldBreak();
        this.addShockwave(e.x, e.y, Math.max(58, e.radius * 2.1), '#38BDF8', 0.36, 5);
        this.spawnExplosion(e.x, e.y, '#7DD3FC', e.kind === 'boss' ? 28 : e.kind === 'miniboss' ? 18 : 10, 1.25);
        this.addFloatingText(e.x, e.y - e.radius - 14, 'ESCUDO QUEBRADO!', '#7DD3FC', e.kind === 'boss' ? 18 : 13, true);
        const remainder = dmg - absorbed;
        if (remainder > 0) e.hp -= remainder;
      } else {
        this.sound.playShieldHit();
        this.addFloatingText(
          e.x + (Math.random() - 0.5) * 18,
          e.y - e.radius * 0.85,
          procCrit ? `${dmg}!` : `${dmg}`,
          finalCrit ? '#BAE6FD' : '#38BDF8',
          finalCrit ? 15.5 : 11.5,
          finalCrit
        );
      }
      if (e.hp <= 0) this.killEnemy(e);
      return;
    }

    e.hp -= dmg;
    e.hitFlash = isBlocked || shieldMult < 1 ? 0.04 : 0.085;
    e.squash = Math.min(1, e.squash + (isBlocked || shieldMult < 1 ? 0.18 : 0.55));

    this.sound.playHit();
    this.addFloatingText(
      e.x + (Math.random() - 0.5) * 18,
      e.y - e.radius * 0.75,
      isBlocked || shieldMult < 1 ? `${dmg}*` : procCrit ? `${dmg}!` : `${dmg}`,
      shieldMult < 1 ? '#FDE047' : finalCrit ? '#FACC15' : textColor,
      finalCrit ? 16.5 : 12,
      finalCrit
    );

    if (e.hp <= 0) this.killEnemy(e);
  }

  private killEnemy(e: EnemyEntity): void {
    this.kills += 1;
    this.combo += 1;
    this.comboTimer = 4.2;
    this.addOverdriveCharge(e.kind === 'boss' ? 40 : e.elite ? 12 : 4.5);

    // Addictive Kill-Streak Fever & Jackpot Milestones!
    if (this.combo === 25) {
      this.magnetizeAllPickups();
      this.sound.playLevelUp();
      this.addShockwave(this.player.x, this.player.y, 240, '#22D3EE', 0.52, 6);
      this.addFloatingText(this.player.x, this.player.y - 42, 'FRENESI ×3! SUPER-ÍMÃ!', '#67E8F9', 18, true);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        this.pickups.push({
          id: this.nextId++,
          kind: 'xp',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * 120,
          vy: Math.sin(a) * 120,
          value: Math.round(28 * this.getXpMult()),
          radius: 8.8,
          color: '#E879F9',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: true,
          life: 48,
        });
      }
    } else if (this.combo === 50) {
      this.magnetizeAllPickups();
      this.sound.playChestPickup();
      this.shakeMag = Math.max(this.shakeMag, 12);
      this.addShockwave(this.player.x, this.player.y, 320, '#FACC15', 0.65, 8);
      this.addRipple(this.player.x, this.player.y, 460, '#FACC15', 0.85);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 15);
      this.addOverdriveCharge(25);
      this.addFloatingText(this.player.x, this.player.y - 46, 'JACKPOT NEON! +15 HP!', '#FDE047', 21, true);
      const jCoinVal = Math.round(14 * this.getCoinMult() * this.getGreedMult());
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * Math.PI * 2;
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * (100 + Math.random() * 110),
          vy: Math.sin(a) * (100 + Math.random() * 110),
          value: jCoinVal,
          radius: 9.2,
          color: '#FDE047',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: true,
          life: 55,
        });
        this.pickups.push({
          id: this.nextId++,
          kind: 'xp',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(a + 0.6) * (95 + Math.random() * 90),
          vy: Math.sin(a + 0.6) * (95 + Math.random() * 90),
          value: Math.round(32 * this.getXpMult()),
          radius: 9,
          color: '#C084FC',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: true,
          life: 55,
        });
      }
    } else if (this.combo >= 100 && this.combo % 50 === 0) {
      this.magnetizeAllPickups();
      this.sound.playEvolution();
      this.shakeMag = Math.max(this.shakeMag, 16);
      this.addShockwave(this.player.x, this.player.y, 400, '#E879F9', 0.72, 9);
      this.addShockwave(this.player.x, this.player.y, 310, '#FACC15', 0.58, 7);
      this.addRipple(this.player.x, this.player.y, 560, '#E879F9', 0.95);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 30);
      this.addOverdriveCharge(40);
      this.addFloatingText(this.player.x, this.player.y - 50, `DEUS DA ARENA · ${this.combo}×!`, '#FDE047', 23, true);
      const blastDmg = this.player.baseDamage * 4.5 * this.getDamageMult();
      for (const foe of this.enemies) {
        if (foe.hp > 0 && foe.kind !== 'boss' && Math.hypot(foe.x - this.player.x, foe.y - this.player.y) <= 360) {
          this.damageEnemy(foe, blastDmg, '#FDE047', true, false);
        }
      }
      const gCoinVal = Math.round(22 * this.getCoinMult() * this.getGreedMult());
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: 3,
          x: this.player.x,
          y: this.player.y,
          vx: Math.cos(a) * 185,
          vy: Math.sin(a) * 185,
          value: gCoinVal,
          radius: 9.5,
          color: '#FDE047',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: true,
          life: 60,
        });
        this.pickups.push({
          id: this.nextId++,
          kind: 'xp',
          tier: 3,
          x: this.player.x,
          y: this.player.y,
          vx: Math.cos(a + 0.35) * 150,
          vy: Math.sin(a + 0.35) * 150,
          value: Math.round(40 * this.getXpMult()),
          radius: 9.2,
          color: '#E879F9',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: true,
          life: 60,
        });
      }
    }

    if (e.kind === 'boss') {
      this.bossesDefeated += 1;
      // Clear Boss hazards; wave will automatically advance once all wave attackers are also defeated!
      const wpAfterBoss = this.getWaveProgressState();
      if (wpAfterBoss.remainingRanged === 0) {
        this.isBossWave = false;
      } else {
        this.bossAlert = `CHEFE DERROTADO · RESTAM ${wpAfterBoss.remainingRanged} ATACANTES!`;
        this.bossAlertTimer = 2.6;
      }
      this.waveTimer = 0;

      this.sound.playBossExplosion();
      this.shakeMag = Math.max(this.shakeMag, 24);
      this.hitstopTimer = 0.07;
      this.spawnExplosion(e.x, e.y, e.color, 44, 2.4);
      this.spawnExplosion(e.x, e.y, '#FACC15', 26, 2.0);
      this.addShockwave(e.x, e.y, 340, '#FACC15', 0.75, 9);
      this.addShockwave(e.x, e.y, 240, e.color, 0.6, 6);
      this.addRipple(e.x, e.y, 620, '#FACC15', 1.0);

      this.pendingClearEnemyHazards = true;

      // Drop Golden Boss Chest!
      this.pickups.push({
        id: this.nextId++,
        kind: 'chest',
        x: e.x,
        y: e.y,
        vx: 0,
        vy: 0,
        value: 1,
        radius: 20,
        color: '#FACC15',
        bobPhase: 0,
        magnetized: false,
        life: 999,
      });

      const coinMult = this.getCoinMult() * this.getGreedMult() * this.getComboMult();
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 95 + Math.random() * 190;
        const isHigh = i < 6;
        const val = Math.round((isHigh ? 15 : Math.max(6, Math.round(e.coinValue / 18))) * coinMult);
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: isHigh ? 3 : 2,
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          value: val,
          radius: isHigh ? 9.5 : 8,
          color: isHigh ? '#FDE047' : '#FACC15',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 65,
        });
      }
      for (let i = 0; i < 9; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 150;
        this.pickups.push({
          id: this.nextId++,
          kind: 'xp',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          value: Math.round(34 * this.getXpMult()),
          radius: 9,
          color: '#E879F9',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 65,
        });
      }

      // Immediately advance out of Wave 5 -> Wave 6 with a new random wave ability!
      this.advanceWave();
      return;
    }

    // Mini-Boss drops a massive loot fountain + heal + Overdrive boost!
    if (e.kind === 'miniboss') {
      this.sound.playBossExplosion();
      this.shakeMag = Math.max(this.shakeMag, 14);
      this.addShockwave(e.x, e.y, 210, e.color, 0.58, 7);
      this.spawnExplosion(e.x, e.y, e.color, 30, 1.8);
      this.addFloatingText(e.x, e.y - 28, 'MINI-CHEFE DERROTADO!', '#FDE047', 16, true);
      this.addOverdriveCharge(25);
      const coinMult = this.getCoinMult() * this.getGreedMult() * this.getComboMult();
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 85 + Math.random() * 145;
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          value: Math.round(Math.max(8, e.coinValue / 8) * coinMult),
          radius: 9,
          color: '#FDE047',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 60,
        });
      }
      for (let i = 0; i < 4; i++) {
        const a = Math.random() * Math.PI * 2;
        this.pickups.push({
          id: this.nextId++,
          kind: 'xp',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(a) * 90,
          vy: Math.sin(a) * 90,
          value: Math.round(e.xpValue / 4),
          radius: 9,
          color: '#E879F9',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 60,
        });
      }
      this.pickups.push({
        id: this.nextId++,
        kind: 'heal',
        x: e.x,
        y: e.y,
        vx: 0,
        vy: 0,
        value: 40,
        radius: 9.5,
        color: '#34D399',
        bobPhase: 0,
        magnetized: false,
        life: 60,
      });
      return;
    }

    // Keep exact wave enemy quota intact (do not spawn untracked split clones)


    const isBig = e.kind === 'tank' || e.kind === 'shielder' || e.kind === 'mortar' || e.kind === 'juggernaut' || e.kind === 'artillery' || e.kind === 'pulsar' || e.kind === 'railgunner' || e.kind === 'gravityorb' || !!e.elite;
    const isSpecialRanged =
      e.kind === 'shooter' ||
      e.kind === 'sniper' ||
      e.kind === 'twin' ||
      e.kind === 'laserdrone' ||
      e.kind === 'medic' ||
      e.kind === 'vortex' ||
      e.kind === 'phantom' ||
      e.kind === 'flamer' ||
      e.kind === 'magnetron' ||
      e.kind === 'cryomancer' ||
      e.kind === 'voidwalker' ||
      e.kind === 'tempest' ||
      e.kind === 'plasmawitch' ||
      e.kind === 'necromancer' ||
      e.kind === 'solarflare' ||
      e.kind === 'frostbite' ||
      e.kind === 'voltstriker' ||
      e.kind === 'acidspitter' ||
      e.kind === 'miragearcher' ||
      e.kind === 'starweaver' ||
      e.kind === 'chronoarcher' ||
      e.kind === 'pyroknight' ||
      e.kind === 'voidoracle' ||
      e.kind === 'crystalviper' ||
      e.kind === 'ionwarden' ||
      e.kind === 'photonlancer' ||
      e.kind === 'venomhydra' ||
      e.kind === 'quakebeetle' ||
      e.kind === 'astralwisp' ||
      e.kind === 'obsidianfang';
    this.sound.playEnemyExplode(isBig);
    if (isBig) {
      this.shakeMag = Math.max(this.shakeMag, 6);
      this.addShockwave(e.x, e.y, 76, e.color, 0.34, 4);
      this.addRipple(e.x, e.y, 180, e.color, 0.45);
    }
    this.spawnExplosion(e.x, e.y, e.color, isBig ? 20 : 12, isBig ? 1.4 : 1.0);

    const xpTier: 1 | 2 | 3 = isBig ? 3 : isSpecialRanged ? 2 : 1;
    const comboMult = this.getComboMult();
    const xpMult = this.getXpMult();
    const xpLv = this.save.upgrades.xpBoost;
    const baseXpVal = Math.round(e.xpValue * xpMult * (1 + (comboMult - 1) * 0.35));

    // Fragmentos de XP Hangar upgrade spawns bonus extra glowing crystals!
    const guaranteedBonus = Math.min(3, Math.floor(xpLv / 20));
    const extraChance = Math.min(0.95, (xpLv % 20) * 0.05);
    const extraFragments = guaranteedBonus + (xpLv > 0 && Math.random() < extraChance ? 1 : 0);
    const totalXpDrops = 1 + extraFragments;

    for (let xi = 0; xi < totalXpDrops; xi++) {
      const tierHere: 1 | 2 | 3 = xi > 0 ? Math.min(3, xpTier + 1) as 1 | 2 | 3 : xpTier;
      this.pickups.push({
        id: this.nextId++,
        kind: 'xp',
        tier: tierHere,
        x: e.x + (xi > 0 ? (Math.random() - 0.5) * 26 : 0),
        y: e.y + (xi > 0 ? (Math.random() - 0.5) * 26 : 0),
        vx: (Math.random() - 0.5) * (xi > 0 ? 115 : 70),
        vy: (Math.random() - 0.5) * (xi > 0 ? 115 : 70),
        value: xi > 0 ? Math.round(baseXpVal * 0.85) : baseXpVal,
        radius: tierHere === 3 ? 8.5 : tierHere === 2 ? 7 : 5.8,
        color: tierHere === 3 ? '#C084FC' : tierHere === 2 ? '#22D3EE' : '#34D399',
        bobPhase: Math.random() * Math.PI * 2,
        magnetized: false,
        life: 48,
      });
    }

    // Addictive Lucky Drop ("SORTE!") burst: sudden mini-jackpot of XP crystals & gold!
    const luckyChance = Math.min(0.16, 0.05 + xpLv * 0.001 + (comboMult >= 3 ? 0.03 : 0));
    if (this.phase === 'playing' && Math.random() < luckyChance) {
      this.addFloatingText(e.x, e.y - 22, 'SORTE! ✨', '#FDE047', 15.5, true);
      this.addShockwave(e.x, e.y, 70, '#FDE047', 0.35, 3.5);
      const luckCoin = Math.round(Math.max(8, e.coinValue * 1.4) * this.getCoinMult() * this.getGreedMult() * comboMult);
      for (let li = 0; li < 2; li++) {
        const la = Math.random() * Math.PI * 2;
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(la) * 125,
          vy: Math.sin(la) * 125,
          value: luckCoin,
          radius: 9,
          color: '#FDE047',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 52,
        });
      }
      for (let li = 0; li < 2; li++) {
        const la = Math.random() * Math.PI * 2;
        this.pickups.push({
          id: this.nextId++,
          kind: 'xp',
          tier: 3,
          x: e.x,
          y: e.y,
          vx: Math.cos(la) * 110,
          vy: Math.sin(la) * 110,
          value: Math.round(baseXpVal * 1.1),
          radius: 8.8,
          color: '#E879F9',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 48,
        });
      }
    }

    // Generous, exciting tiered coin drops scaled by Greed & Combo!
    const coinMult = this.getCoinMult() * this.getGreedMult() * comboMult;
    const coinChance = isBig ? 1.0 : isSpecialRanged || e.kind === 'bomber' ? 0.88 : 0.65;
    if (Math.random() < coinChance) {
      const drops = isBig ? 2 : 1;
      for (let d = 0; d < drops; d++) {
        const val = Math.round(e.coinValue * coinMult * (this.activeWaveAbility?.id === 'coinStorm' && Math.random() < 0.25 ? 1.5 : 1));
        const coinTier: 1 | 2 | 3 = val >= 14 ? 3 : val >= 6 ? 2 : 1;
        this.pickups.push({
          id: this.nextId++,
          kind: 'coin',
          tier: coinTier,
          x: e.x + (Math.random() - 0.5) * 18,
          y: e.y + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 95,
          vy: (Math.random() - 0.5) * 95,
          value: val,
          radius: coinTier === 3 ? 9 : coinTier === 2 ? 7.8 : 6.6,
          color: coinTier === 3 ? '#FDE047' : coinTier === 2 ? '#FB7185' : '#FACC15',
          bobPhase: Math.random() * Math.PI * 2,
          magnetized: false,
          life: 52,
        });
      }
    }

    if (isBig && Math.random() < 0.28) {
      this.pickups.push({
        id: this.nextId++,
        kind: 'heal',
        x: e.x,
        y: e.y,
        vx: (Math.random() - 0.5) * 55,
        vy: (Math.random() - 0.5) * 55,
        value: 25,
        radius: 8.5,
        color: '#34D399',
        bobPhase: Math.random() * Math.PI * 2,
        magnetized: false,
        life: 48,
      });
    }
  }

  private damagePlayer(rawAmount: number): void {
    const p = this.player;
    if (p.invulnTimer > 0 || this.overdriveActive || this.phase !== 'playing') return;

    // Reactive Shield absorbs the hit completely and retaliates!
    if (p.shieldCharges > 0) {
      p.shieldCharges -= 1;
      p.invulnTimer = 0.72;
      const blastRadius = p.upgrades.shield >= 4 ? 175 : 130;
      const blastDmg = p.baseDamage * (p.upgrades.shield >= 4 ? 2.4 : 1.5);
      this.sound.playChain();
      this.addShockwave(p.x, p.y, blastRadius, '#60A5FA', 0.42, 6);
      this.addFloatingText(p.x, p.y - 26, 'BLOQUEADO', '#93C5FD', 14, true);
      for (const e of this.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= blastRadius + e.radius) {
          this.damageEnemy(e, blastDmg, '#93C5FD', false, false);
        }
      }
      return;
    }

    const dmg = Math.max(1, Math.round(rawAmount * 0.95));
    p.hp = Math.max(0, p.hp - dmg);
    p.invulnTimer = 0.55;
    p.hitFlash = 0.16;
    this.hitVignette = 0.9;
    this.shakeMag = Math.max(this.shakeMag, 9.5);
    this.sound.playPlayerHit();
    this.addFloatingText(p.x, p.y - 26, `-${dmg}`, '#FB7185', 16, true);
    this.spawnExplosion(p.x, p.y, '#FB7185', 8, 0.9);

    if (p.hp <= 0) this.triggerGameOver();
  }

  private triggerGameOver(): void {
    this.phase = 'gameover';
    this.keys.clear();
    this.resetJoystick();
    this.sound.playGameOver();
    this.shakeMag = 18;
    this.spawnExplosion(this.player.x, this.player.y, '#22D3EE', 36, 1.9);
    this.addShockwave(this.player.x, this.player.y, 210, '#22D3EE', 0.6, 5);

    if (this.time > this.savedTimeAtRunStartBest) {
      this.newRecord = true;
      this.save.bestTime = this.time;
    }
    if (this.kills > this.save.bestKills) {
      this.save.bestKills = this.kills;
    }
    clearActiveRun();
    this.savedRunCheckpoint = null;
    persistSave(this.save);
    this.emitHud();
  }

  private updatePickups(dt: number): void {
    const p = this.player;
    const waveMagBonus = this.activeWaveAbility?.id === 'magnetField' ? 1.9 : 1.0;
    const permMagBonus = 1 + this.save.upgrades.magnet * 0.1;
    const magnetRange = 115 * (1 + p.upgrades.magnet * 0.45) * permMagBonus * waveMagBonus;

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      if (pk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }

      pk.vx *= Math.exp(-5 * dt);
      pk.vy *= Math.exp(-5 * dt);

      const dx = p.x - pk.x;
      const dy = p.y - pk.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (pk.kind !== 'chest' && dist < magnetRange) {
        pk.magnetized = true;
      }

      if (pk.magnetized) {
        const pull = 580 + (magnetRange - Math.min(magnetRange, dist)) * 1.6;
        pk.vx = (dx / dist) * pull;
        pk.vy = (dy / dist) * pull;
      }

      pk.x += pk.vx * dt;
      pk.y += pk.vy * dt;

      if (dist <= p.radius + pk.radius + 10) {
        this.pickups.splice(i, 1);
        if (pk.kind === 'xp') {
          this.sound.playXpPickup();
          this.addOverdriveCharge(1.5);
          this.gainXp(pk.value);
        } else if (pk.kind === 'coin') {
          if ((pk.tier ?? 1) >= 2) this.sound.playCoinBig();
          else this.sound.playCoinPickup();
          this.runCoins += pk.value;
          this.save.coins += pk.value;
          this.save.totalCoinsEarned += pk.value;
          persistSave(this.save);
          this.addFloatingText(
            pk.x,
            pk.y - 14,
            `+${pk.value}`,
            (pk.tier ?? 1) === 3 ? '#FEF08A' : (pk.tier ?? 1) === 2 ? '#FDA4AF' : '#FACC15',
            (pk.tier ?? 1) === 3 ? 16 : 13.5,
            (pk.tier ?? 1) === 3
          );
        } else if (pk.kind === 'heal') {
          this.sound.playHealPickup();
          const amt = Math.min(pk.value, p.maxHp - p.hp);
          p.hp = Math.min(p.maxHp, p.hp + pk.value);
          this.addFloatingText(p.x, p.y - 22, amt > 0 ? `+${amt} HP` : 'HP CHEIO', '#34D399', 14, false);
          this.addShockwave(p.x, p.y, 70, '#34D399', 0.3, 3);
        } else if (pk.kind === 'chest') {
          this.collectBossChest();
        }
      }
    }
  }

  private gainXp(amount: number): void {
    const p = this.player;
    p.xp += amount;
    if (p.xp >= p.xpNext && this.phase === 'playing') {
      p.xp -= p.xpNext;
      p.level += 1;
      p.xpNext = Math.round(p.xpNext * 1.28 + 18);
      this.sound.playLevelUp();
      this.addShockwave(p.x, p.y, 165, '#34D399', 0.5, 4.5);
      this.addRipple(p.x, p.y, 320, '#34D399', 0.65);
      this.openUpgradeSelection('levelup');
    }
  }

  private collectBossChest(): void {
    const bonusCoins = Math.round((160 + this.bossesDefeated * 65) * this.getGreedMult());
    this.runCoins += bonusCoins;
    this.save.coins += bonusCoins;
    this.save.totalCoinsEarned += bonusCoins;
    persistSave(this.save);

    this.sound.playChestPickup();
    this.addShockwave(this.player.x, this.player.y, 220, '#FACC15', 0.58, 7);
    this.addRipple(this.player.x, this.player.y, 440, '#FACC15', 0.85);
    this.addFloatingText(this.player.x, this.player.y - 30, `+${bonusCoins} MOEDAS`, '#FACC15', 17, true);

    if (this.phase === 'levelup') this.pendingChestChoices = true;
    else this.openUpgradeSelection('chest', bonusCoins);
  }

  private isFusionAvailable(): boolean {
    const u = this.player.upgrades;
    return !this.player.evolved && u.multishot >= 5 && u.chain >= 5;
  }

  private openUpgradeSelection(source: 'levelup' | 'chest', chestBonusCoins = 0): void {
    this.choiceSource = source;
    this.bonusCoinsAmount = chestBonusCoins;

    const available: UpgradeId[] = BASE_UPGRADE_ORDER.filter(
      (id) => this.player.upgrades[id] < UPGRADE_DEFS[id].maxLevel
    );
    const fusionReady = this.isFusionAvailable();

    if (!fusionReady && available.length === 0) {
      const extra = source === 'chest' ? 120 : 80;
      this.runCoins += extra;
      this.save.coins += extra;
      this.save.totalCoinsEarned += extra;
      persistSave(this.save);
      this.isBonusCoinsOnly = true;
      this.bonusCoinsAmount = chestBonusCoins + extra;
      this.choices = [];
      this.phase = 'levelup';
      this.keys.clear();
      this.resetJoystick();
      this.emitHud();
      return;
    }

    this.isBonusCoinsOnly = false;
    this.populateChoices();
    this.phase = 'levelup';
    this.keys.clear();
    this.resetJoystick();
    this.emitHud();
  }

  private populateChoices(avoidIds?: Set<UpgradeId>): void {
    const available: UpgradeId[] = BASE_UPGRADE_ORDER.filter(
      (id) => this.player.upgrades[id] < UPGRADE_DEFS[id].maxLevel
    );
    const fusionReady = this.isFusionAvailable();

    // Prefer fresh abilities on reroll when enough alternatives exist
    const fresh = avoidIds ? available.filter((id) => !avoidIds.has(id)) : available;
    const primaryPool = (fresh.length >= 3 ? fresh : available).slice().sort(() => Math.random() - 0.5);
    const fallbackPool = available.filter((id) => !primaryPool.includes(id)).sort(() => Math.random() - 0.5);
    const shuffled = [...primaryPool, ...fallbackPool];

    const selected: UpgradeChoice[] = [];

    if (fusionReady) {
      const def = UPGRADE_DEFS.plasmaStorm;
      selected.push({
        id: 'plasmaStorm',
        nextLevel: 1,
        maxLevel: 1,
        name: def.name,
        description: def.levelDescriptions[0],
        color: def.color,
        accent: def.accent,
        isEvolution: true,
      });
    }

    const needed = 3 - selected.length;
    for (const id of shuffled.slice(0, needed)) {
      const def = UPGRADE_DEFS[id];
      const nextLv = this.player.upgrades[id] + 1;
      selected.push({
        id,
        nextLevel: nextLv,
        maxLevel: def.maxLevel,
        name: def.name,
        description:
          def.levelDescriptions[nextLv - 1] ??
          `Nv. ${nextLv}: +dano, velocidade e alcance amplificados!`,
        color: def.color,
        accent: def.accent,
        isEvolution: false,
        fusionReady:
          (id === 'multishot' && nextLv === 5 && this.player.upgrades.chain >= 5) ||
          (id === 'chain' && nextLv === 5 && this.player.upgrades.multishot >= 5),
      });
    }

    this.choices = selected;
  }

  private updateEffectsOnly(dt: number): void {
    for (let i = this.pillars.length - 1; i >= 0; i--) {
      this.pillars[i].life -= dt;
      if (this.pillars[i].life <= 0) this.pillars.splice(i, 1);
    }
    for (let i = this.chains.length - 1; i >= 0; i--) {
      this.chains[i].life -= dt;
      if (this.chains[i].life <= 0) this.chains.splice(i, 1);
    }
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].life -= dt;
      if (this.lasers[i].life <= 0) this.lasers.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const w = this.shockwaves[i];
      w.life -= dt;
      if (w.life <= 0) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const prog = 1 - w.life / w.maxLife;
      w.radius = w.maxRadius * (1 - Math.pow(1 - prog, 3));
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      r.radius = r.maxRadius * (1 - r.life / r.maxLife);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.vx *= Math.exp(-pt.drag * dt);
      pt.vy *= Math.exp(-pt.drag * dt);
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.x += ft.vx * dt;
      ft.y += ft.vy * dt;
      ft.vy += 65 * dt;
    }
  }

  private findNearestEnemy(x: number, y: number): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestD2 = Infinity;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - x;
      const dy = e.y - y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = e;
      }
    }
    return best;
  }

  private spawnExplosion(x: number, y: number, color: string, count: number, power: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (60 + Math.random() * 210) * power;
      const shape = i % 3 === 0 ? 'spark' : i % 3 === 1 ? 'square' : 'circle';
      this.addParticle(
        x,
        y,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        (2.4 + Math.random() * 3.6) * Math.min(1.6, power),
        i % 5 === 0 ? '#FFFFFF' : color,
        0.26 + Math.random() * 0.34,
        shape
      );
    }
  }

  private addParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife: number,
    shape: Particle['shape']
  ): void {
    if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
    this.particles.push({
      x,
      y,
      vx,
      vy,
      size,
      color,
      life: maxLife,
      maxLife,
      drag: shape === 'spark' ? 4.5 : 3.2,
      shape,
    });
  }

  private addShockwave(
    x: number,
    y: number,
    maxRadius: number,
    color: string,
    maxLife: number,
    lineWidth: number
  ): void {
    this.shockwaves.push({
      x,
      y,
      radius: 8,
      maxRadius,
      life: maxLife,
      maxLife,
      color,
      lineWidth,
    });
  }

  private addRipple(x: number, y: number, maxRadius: number, color: string, strength: number): void {
    if (this.ripples.length > 8) this.ripples.shift();
    this.ripples.push({
      x,
      y,
      radius: 16,
      maxRadius,
      strength,
      color,
      life: 0.65,
      maxLife: 0.65,
    });
  }

  private addFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    size: number,
    isCrit: boolean
  ): void {
    if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) this.floatingTexts.shift();
    this.floatingTexts.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 42,
      vy: isCrit ? -88 : -64,
      text,
      color,
      size,
      life: isCrit ? 0.72 : 0.52,
      maxLife: isCrit ? 0.72 : 0.52,
      isCrit,
    });
  }

  private clampArenaCoord(v: number, pad: number): number {
    return Math.max(-HALF_ARENA + pad, Math.min(HALF_ARENA - pad, v));
  }

  private emitHud(): void {
    const activeBoss = this.enemies.find((e) => e.kind === 'boss');
    const activePowers: ActivePower[] = [];

    if (this.player.evolved) {
      const def = UPGRADE_DEFS.plasmaStorm;
      activePowers.push({
        id: 'plasmaStorm',
        level: 1,
        maxLevel: 1,
        color: def.color,
        shortName: def.shortName,
        isEvolution: true,
      });
    }

    for (const id of BASE_UPGRADE_ORDER) {
      const lv = this.player.upgrades[id];
      if (lv > 0) {
        const def = UPGRADE_DEFS[id];
        activePowers.push({
          id,
          level: lv,
          maxLevel: def.maxLevel,
          color: def.color,
          shortName: def.shortName,
          isEvolution: false,
        });
      }
    }

    const nextBossWave = Math.ceil((this.wave + (this.isBossWave ? 1 : 0)) / BOSS_WAVE_STEP) * BOSS_WAVE_STEP;

    this.onHudUpdate({
      phase: this.phase,
      previousPhaseBeforeShop: this.previousPhaseBeforeShop,
      time: this.time,
      kills: this.kills,
      runCoins: this.runCoins,
      totalCoins: this.save.coins,
      totalCoinsEarned: this.save.totalCoinsEarned,
      level: this.player.level,
      xp: this.player.xp,
      xpNext: this.player.xpNext,
      hp: Math.ceil(this.player.hp),
      maxHp: this.player.maxHp,
      shieldCharges: this.player.shieldCharges,
      maxShieldCharges: this.player.maxShieldCharges,
      boss: activeBoss
        ? {
            name: activeBoss.bossName ?? 'CHEFE',
            hp: Math.max(0, Math.ceil(activeBoss.hp)),
            maxHp: activeBoss.maxHp,
            shield: Math.max(0, Math.ceil(activeBoss.shield)),
            maxShield: activeBoss.maxShield,
            tier: activeBoss.bossTier ?? 1,
            phase: activeBoss.bossPhase ?? 1,
            shielded: (activeBoss.bossShieldTimer ?? 0) > 0,
            archetype: activeBoss.bossArchetype ?? 'omega',
          }
        : null,
      miniBoss: (() => {
        const mb = this.enemies.find((e) => e.kind === 'miniboss');
        return mb
          ? {
              name: mb.miniBossName ?? 'MINI-CHEFE',
              hp: Math.max(0, Math.ceil(mb.hp)),
              maxHp: mb.maxHp,
              shield: Math.max(0, Math.ceil(mb.shield)),
              maxShield: mb.maxShield,
              archetype: mb.miniBossArchetype ?? 'executor',
              color: mb.color,
            }
          : null;
      })(),
      bossAlert: this.bossAlert,
      waveAlert: this.waveAlert,
      activeWaveAbility: this.activeWaveAbility,
      evolutionAlert: this.evolutionAlert,
      wave: this.wave,
      waveProgress: (() => {
        const wp = this.getWaveProgressState();
        return Math.min(1, wp.killedRanged / wp.totalRanged);
      })(),
      waveRangedKilled: this.getWaveProgressState().killedRanged,
      waveRangedTotal: this.getWaveProgressState().totalRanged,
      waveMiniBossAlive: this.getWaveProgressState().hasMiniBoss,
      isBossWave: this.isBossWave,
      nextBossWave,
      activePowers,
      choices: this.choices,
      choiceSource: this.choiceSource,
      rerollCost: this.getRerollCost(),
      isBonusCoinsOnly: this.isBonusCoinsOnly,
      bonusCoinsAmount: this.bonusCoinsAmount,
      bestTime: this.save.bestTime,
      bestKills: this.save.bestKills,
      totalPlayTime: this.save.totalPlayTime,
      newRecord: this.newRecord,
      muted: this.save.muted,
      shopLevels: { ...this.save.upgrades },
      fusionAvailableHint: this.isFusionAvailable(),
      isEvolved: this.player.evolved,
      bossesDefeated: this.bossesDefeated,
      combo: this.combo,
      comboMult: this.getComboMult(),
      comboTimerRatio: Math.min(1, Math.max(0, this.comboTimer / 3.8)),
      overdriveCharge: this.overdriveCharge,
      overdriveActive: this.overdriveActive,
      overdriveTimerRatio: this.overdriveActive ? Math.min(1, Math.max(0, this.overdriveTimer / 5.5)) : 0,
      savedRun: this.savedRunCheckpoint
        ? {
            wave: this.savedRunCheckpoint.wave,
            time: this.savedRunCheckpoint.time,
            level: this.savedRunCheckpoint.player.level,
            kills: this.savedRunCheckpoint.kills,
          }
        : null,
    });
  }
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

function buildJaggedArc(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number
): { x: number; y: number }[] {
  const pts: { x: number; y: number }[] = [{ x: x1, y: y1 }];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const off = (Math.random() - 0.5) * 2 * jitter;
    pts.push({
      x: x1 + dx * t + nx * off,
      y: y1 + dy * t + ny * off,
    });
  }
  pts.push({ x: x2, y: y2 });
  return pts;
}
