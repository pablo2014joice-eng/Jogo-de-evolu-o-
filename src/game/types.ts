export type GamePhase =
  | 'title'
  | 'playing'
  | 'levelup'
  | 'paused'
  | 'shop'
  | 'gameover';

export type UpgradeId =
  | 'multishot'
  | 'orbital'
  | 'chain'
  | 'haste'
  | 'magnet'
  | 'missile'
  | 'nova'
  | 'blade'
  | 'shield'
  | 'drone'
  | 'frost'
  | 'turret'
  | 'lightning'
  | 'saw'
  | 'blackhole'
  | 'flame'
  | 'meteor'
  | 'prism'
  | 'pulse'
  | 'shuriken'
  | 'laserRing'
  | 'homingArc'
  | 'nanoBees'
  | 'cometRain'
  | 'plasmaStorm';

export type ShopUpgradeId = 'damage' | 'maxHp' | 'speed' | 'regen' | 'magnet' | 'crit' | 'greed' | 'xpBoost';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  shortName: string;
  color: string;
  accent: string;
  maxLevel: number;
  isEvolution?: boolean;
  levelDescriptions: string[];
}

export const UPGRADE_DEFS: Record<UpgradeId, UpgradeDef> = {
  multishot: {
    id: 'multishot',
    name: 'Tiro Múltiplo',
    shortName: 'Múltiplo',
    color: '#22D3EE',
    accent: '#0891B2',
    maxLevel: 15,
    levelDescriptions: [
      'Dispara +1 projétil extra em leque',
      '+2 projéteis e +15% de dano por tiro',
      '+3 projéteis em rajada concentrada',
      '+4 projéteis e +25% de dano por tiro',
      '+5 projéteis máximos — pronto para Fusão',
    ],
  },
  orbital: {
    id: 'orbital',
    name: 'Orbe Orbital',
    shortName: 'Orbe',
    color: '#E879F9',
    accent: '#A21CAF',
    maxLevel: 15,
    levelDescriptions: [
      'Cria 2 esferas de plasma ao redor do drone',
      '3 esferas girando com maior velocidade',
      '4 esferas com +30% de dano de contato',
      '5 esferas e raio de órbita ampliado',
      '6 esferas sobrecarregadas de plasma puro',
    ],
  },
  chain: {
    id: 'chain',
    name: 'Raio em Cadeia',
    shortName: 'Raio',
    color: '#38BDF8',
    accent: '#0284C7',
    maxLevel: 15,
    levelDescriptions: [
      'Arco elétrico salta entre 3 inimigos',
      '4 saltos com recarga mais rápida',
      '5 saltos e +35% de dano elétrico',
      '6 saltos com micro-atordoamento',
      '8 saltos máximos — pronto para Fusão',
    ],
  },
  missile: {
    id: 'missile',
    name: 'Mísseis Guiados',
    shortName: 'Mísseis',
    color: '#F97316',
    accent: '#C2410C',
    maxLevel: 15,
    levelDescriptions: [
      'Lança 1 míssil teleguiado explosivo',
      '2 mísseis com maior velocidade de curva',
      '2 mísseis com área de explosão +30%',
      '3 mísseis com dano reforçado',
      '4 mísseis devastadores com mega explosão',
    ],
  },
  nova: {
    id: 'nova',
    name: 'Pulso PEM',
    shortName: 'PEM',
    color: '#818CF8',
    accent: '#4F46E5',
    maxLevel: 15,
    levelDescriptions: [
      'Emite onda de choque que empurra e fere inimigos',
      'Alcance +25% e recarga mais rápida',
      'Onda elétrica mais forte com leve atordoamento',
      'Alcance amplo e dano aumentado em +40%',
      'Pulso contínuo devastador que limpa enxames',
    ],
  },
  blade: {
    id: 'blade',
    name: 'Lâmina Bumerangue',
    shortName: 'Lâmina',
    color: '#2DD4BF',
    accent: '#0F766E',
    maxLevel: 15,
    levelDescriptions: [
      'Arremessa 1 lâmina giratória que vai e volta',
      '2 lâminas em direções opostas',
      'Lâminas maiores com +35% de dano',
      '3 lâminas perfurantes rápidas',
      '4 lâminas solares cortando toda a arena',
    ],
  },
  shield: {
    id: 'shield',
    name: 'Escudo Reativo',
    shortName: 'Escudo',
    color: '#60A5FA',
    accent: '#2563EB',
    maxLevel: 15,
    levelDescriptions: [
      'Cria barreira que absorve 1 golpe (recarga 14s)',
      'Recarrega mais rápido (11s) e explode ao quebrar',
      'Absorve 2 golpes em sequência',
      'Explosão de contra-ataque +50% mais forte',
      'Blindagem suprema: 3 cargas e recarga rápida',
    ],
  },
  drone: {
    id: 'drone',
    name: 'Drone Aliado',
    shortName: 'Aliado',
    color: '#38BDF8',
    accent: '#0369A1',
    maxLevel: 15,
    levelDescriptions: [
      'Invoca 1 drone de escolta que atira automaticamente',
      '2 drones de escolta cobrindo os flancos',
      'Drones atiram +30% mais rápido com +25% dano',
      '3 drones de combate com tiros perfurantes',
      'Esquadrão de 4 drones de elite em fogo contínuo',
    ],
  },
  frost: {
    id: 'frost',
    name: 'Pulso Criogênico',
    shortName: 'Gelo',
    color: '#67E8F9',
    accent: '#0E7490',
    maxLevel: 15,
    levelDescriptions: [
      'Onda glacial que fere e desacelera inimigos em 40%',
      'Alcance +25% e lentidão mais prolongada',
      'Congela até tiros inimigos próximos com dano +35%',
      'Ondas duplas glaciais com recarga reduzida',
      'Zero absoluto: lentidão de 65% em área enorme',
    ],
  },
  turret: {
    id: 'turret',
    name: 'Torre de Plasma',
    shortName: 'Torre',
    color: '#A78BFA',
    accent: '#6D28D9',
    maxLevel: 15,
    levelDescriptions: [
      'Posiciona 1 torre holográfica automática na arena',
      'Permite 2 torres ativas simultaneamente',
      'Torres atiram rajadas duplas mais rápidas',
      'Permite 3 torres com +35% de dano de plasma',
      'Fortaleza: 4 torres pesadas com tiros perfurantes',
    ],
  },
  lightning: {
    id: 'lightning',
    name: 'Trovão Orbital',
    shortName: 'Trovão',
    color: '#FDE047',
    accent: '#CA8A04',
    maxLevel: 15,
    levelDescriptions: [
      'Invoca 1 pilar de raio vertical no inimigo mais forte',
      '2 pilares simultâneos com explosão elétrica',
      'Área de impacto +30% e +40% de dano em chefes',
      '3 pilares devastadores com recarga mais rápida',
      'Tempestade celeste: 5 pilares de alta voltagem',
    ],
  },
  saw: {
    id: 'saw',
    name: 'Serra Orbital',
    shortName: 'Serra',
    color: '#F43F5E',
    accent: '#BE123C',
    maxLevel: 15,
    levelDescriptions: [
      'Cria 1 serra giratória externa que retalha inimigos',
      '2 serras mais rápidas com maior raio de corte',
      'Serras maiores com +35% de dano cortante',
      '3 serras que também destroem tiros inimigos',
      '4 serras rubras em rotação frenética',
    ],
  },
  blackhole: {
    id: 'blackhole',
    name: 'Buraco Negro',
    shortName: 'Vórtice',
    color: '#8B5CF6',
    accent: '#4C1D95',
    maxLevel: 15,
    levelDescriptions: [
      'Lança 1 singularidade que puxa e esmaga inimigos',
      'Raio gravitacional +25% e dano contínuo maior',
      'Singularidade dura mais tempo e explode ao final',
      'Lança 2 buracos negros em ângulos opostos',
      'Colapso quântico gigante com explosão devastadora',
    ],
  },
  flame: {
    id: 'flame',
    name: 'Onda Solar',
    shortName: 'Chama',
    color: '#FB923C',
    accent: '#EA580C',
    maxLevel: 15,
    levelDescriptions: [
      'Dispara onda de fogo que queima inimigos por 3s',
      'Cone mais largo com queimadura mais intensa',
      'Onda dupla de plasma solar incandescente',
      'Queimadura espalha faíscas e causa +40% dano',
      'Supernova solar contínua derretendo enxames',
    ],
  },
  haste: {
    id: 'haste',
    name: 'Cadência e Velocidade',
    shortName: 'Cadência',
    color: '#FB923C',
    accent: '#EA580C',
    maxLevel: 15,
    levelDescriptions: [
      '+16% cadência de tiro · +8% movimento',
      '+32% cadência de tiro · +15% movimento',
      '+50% cadência de tiro · +22% movimento',
      '+68% cadência de tiro · +30% movimento',
      '+88% cadência de tiro · +38% movimento',
    ],
  },
  magnet: {
    id: 'magnet',
    name: 'Ímã e Regeneração',
    shortName: 'Ímã',
    color: '#34D399',
    accent: '#059669',
    maxLevel: 15,
    levelDescriptions: [
      '+45% alcance de coleta · +2 HP/seg',
      '+90% alcance de coleta · +4 HP/seg',
      '+135% alcance de coleta · +6 HP/seg',
      '+180% alcance de coleta · +8 HP/seg',
      '+240% alcance de coleta · +12 HP/seg',
    ],
  },
  meteor: {
    id: 'meteor',
    name: 'Chuva de Meteoros',
    shortName: 'Meteoro',
    color: '#EF4444',
    accent: '#F97316',
    maxLevel: 15,
    levelDescriptions: [
      'Convoca 1 meteoro de magma explosivo em inimigos próximos',
      '2 meteoros simultâneos com raio maior',
      '3 meteoros com dano queimante adicional',
      '4 meteoros em rápida sucessão',
      '5 meteoros apocalípticos com explosões em cadeia',
    ],
  },
  prism: {
    id: 'prism',
    name: 'Prisma Refletor',
    shortName: 'Prisma',
    color: '#38BDF8',
    accent: '#E879F9',
    maxLevel: 15,
    levelDescriptions: [
      'Dispara fragmento de cristal que ricocheteia em 3 inimigos',
      '2 fragmentos com 4 ricochetes cada',
      '3 fragmentos velozes com 5 ricochetes',
      '4 fragmentos que ganham +20% de dano a cada salto',
      '5 fragmentos prismáticos com 7 ricochetes',
    ],
  },
  pulse: {
    id: 'pulse',
    name: 'Onda Sônica',
    shortName: 'Sônica',
    color: '#14B8A6',
    accent: '#5EEAD4',
    maxLevel: 15,
    levelDescriptions: [
      'Onda expansiva que empurra inimigos e causa dano',
      '+25% alcance e impacto mais forte',
      'Destrói projéteis inimigos atingidos pela onda',
      '+40% dano e recarga reduzida',
      'Superonda sônica maciça com atordoamento',
    ],
  },
  shuriken: {
    id: 'shuriken',
    name: 'Shuriken Neon',
    shortName: 'Shuriken',
    color: '#F472B6',
    accent: '#EC4899',
    maxLevel: 15,
    levelDescriptions: [
      'Lança 2 shurikens giratórios que perfuram inimigos',
      '3 shurikens com maior velocidade e dano',
      '4 shurikens em leque perfurante',
      '5 shurikens velozes com recarga reduzida',
      '6 shurikens cortantes que atravessam enxames',
    ],
  },
  laserRing: {
    id: 'laserRing',
    name: 'Anel Laser',
    shortName: 'Anel',
    color: '#06B6D4',
    accent: '#67E8F9',
    maxLevel: 15,
    levelDescriptions: [
      'Dispara 4 feixes de laser radiais ao redor do drone',
      '5 feixes mais largos com dano ampliado',
      '6 feixes sincronizados perfurando toda a área',
      '7 feixes intensos com recarga acelerada',
      '8 feixes formando estrela de plasma mortal',
    ],
  },
  homingArc: {
    id: 'homingArc',
    name: 'Dardos Guiados',
    shortName: 'Dardos',
    color: '#C084FC',
    accent: '#A855F7',
    maxLevel: 15,
    levelDescriptions: [
      'Rajada de 2 dardos de energia que perseguem o alvo',
      '3 dardos mais rápidos com curva precisa',
      '4 dardos perfurantes de alta voltagem',
      '5 dardos rastreando múltiplos inimigos',
      '6 dardos cósmicos em fogo contínuo',
    ],
  },
  nanoBees: {
    id: 'nanoBees',
    name: 'Enxame Nano',
    shortName: 'Enxame',
    color: '#4ADE80',
    accent: '#16A34A',
    maxLevel: 15,
    levelDescriptions: [
      'Envia 2 nano-ferrões que perseguem e corroem inimigos',
      '3 nano-ferrões velozes com dano ampliado',
      '4 nano-ferrões que atravessam escudos mais rápido',
      '5 nano-ferrões em ataque teleguiado',
      '6 nano-ferrões letais em enxame constante',
    ],
  },
  cometRain: {
    id: 'cometRain',
    name: 'Cometas Cósmicos',
    shortName: 'Cometa',
    color: '#818CF8',
    accent: '#38BDF8',
    maxLevel: 15,
    levelDescriptions: [
      'Invoca 1 cometa glacial que explode e congela a área',
      '2 cometas simultâneos com raio ampliado',
      '3 cometas congelantes com dano reforçado',
      '4 cometas em rápida sequência orbital',
      '5 cometas absolutos paralisando o campo',
    ],
  },
  plasmaStorm: {
    id: 'plasmaStorm',
    name: 'Tempestade de Plasma',
    shortName: 'Tempestade',
    color: '#FACC15',
    accent: '#E879F9',
    maxLevel: 1,
    isEvolution: true,
    levelDescriptions: [
      'FUSÃO: Substitui tiros por lasers contínuos perfurantes que disparam arcos elétricos',
    ],
  },
};

export const BASE_UPGRADE_ORDER: UpgradeId[] = [
  'multishot',
  'orbital',
  'chain',
  'missile',
  'nova',
  'blade',
  'shield',
  'drone',
  'frost',
  'turret',
  'lightning',
  'saw',
  'blackhole',
  'flame',
  'meteor',
  'prism',
  'pulse',
  'shuriken',
  'laserRing',
  'homingArc',
  'nanoBees',
  'cometRain',
  'haste',
  'magnet',
];

export type WaveAbilityId =
  | 'overclock'
  | 'storm'
  | 'magnetField'
  | 'goldRush'
  | 'coinStorm'
  | 'nanorepair'
  | 'turbo'
  | 'critical'
  | 'cryoAura'
  | 'hyperCore';

export interface WaveAbilityDef {
  id: WaveAbilityId;
  name: string;
  description: string;
  color: string;
}

export const WAVE_ABILITIES: WaveAbilityDef[] = [
  {
    id: 'overclock',
    name: 'Sobrecarga de Tiro',
    description: '+28% cadência de tiro nesta onda',
    color: '#22D3EE',
  },
  {
    id: 'storm',
    name: 'Furacão Elétrico',
    description: 'Habilidades recarregam 32% mais rápido',
    color: '#818CF8',
  },
  {
    id: 'magnetField',
    name: 'Ímã Quântico',
    description: '+90% alcance de coleta nesta onda',
    color: '#34D399',
  },
  {
    id: 'goldRush',
    name: 'Chuva de Ouro',
    description: 'Inimigos soltam 2× mais moedas',
    color: '#FACC15',
  },
  {
    id: 'coinStorm',
    name: 'Tempestade Dourada',
    description: '3× moedas e chance extra de barras de ouro',
    color: '#FBBF24',
  },
  {
    id: 'nanorepair',
    name: 'Reparo Nano',
    description: 'Regenera +30 HP e carrega o escudo',
    color: '#10B981',
  },
  {
    id: 'turbo',
    name: 'Propulsores Turbo',
    description: '+22% velocidade de movimento',
    color: '#FB923C',
  },
  {
    id: 'critical',
    name: 'Núcleo Crítico',
    description: '+32% de dano total nesta onda',
    color: '#F472B6',
  },
  {
    id: 'cryoAura',
    name: 'Inverno Neon',
    description: 'Inimigos ficam 20% mais lentos nesta onda',
    color: '#67E8F9',
  },
  {
    id: 'hyperCore',
    name: 'Hiper-Núcleo',
    description: '+25% dano e +18% cadência nesta onda',
    color: '#A78BFA',
  },
];

export interface ShopUpgradeDef {
  id: ShopUpgradeId;
  name: string;
  description: string;
  color: string;
  maxLevel: number;
  baseCost: number;
  costMult: number;
  perLevelLabel: (level: number) => string;
}

export const SHOP_UPGRADES: ShopUpgradeDef[] = [
  {
    id: 'damage',
    name: 'Dano Base',
    description: 'Potencia todos os tiros, orbes, serras, raios e lasers.',
    color: '#22D3EE',
    maxLevel: 345,
    baseCost: 25,
    costMult: 1.0,
    perLevelLabel: (lv) => `+${lv * 12}%`,
  },
  {
    id: 'maxHp',
    name: 'Vida Máxima',
    description: 'Blindagem reforçada para aguentar chefes e elites.',
    color: '#34D399',
    maxLevel: 345,
    baseCost: 25,
    costMult: 1.0,
    perLevelLabel: (lv) => `+${lv * 25} HP`,
  },
  {
    id: 'speed',
    name: 'Velocidade',
    description: 'Propulsores de resposta rápida para desviar de tudo.',
    color: '#FB923C',
    maxLevel: 345,
    baseCost: 25,
    costMult: 1.0,
    perLevelLabel: (lv) => `+${lv * 2}%`,
  },
  {
    id: 'regen',
    name: 'Regeneração',
    description: 'Nanorobôs que recuperam vida continuamente na arena.',
    color: '#10B981',
    maxLevel: 345,
    baseCost: 30,
    costMult: 1.0,
    perLevelLabel: (lv) => `+${(lv * 1.2).toFixed(1)} HP/s`,
  },
  {
    id: 'magnet',
    name: 'Ímã Quântico',
    description: 'Amplia permanentemente o alcance de coleta de moedas e XP.',
    color: '#67E8F9',
    maxLevel: 345,
    baseCost: 25,
    costMult: 1.0,
    perLevelLabel: (lv) => `+${lv * 10}%`,
  },
  {
    id: 'crit',
    name: 'Chance Crítica',
    description: 'Chance de crítico (máx. 100%) e bônus de dano após o Nv. 50.',
    color: '#F43F5E',
    maxLevel: 345,
    baseCost: 35,
    costMult: 1.0,
    perLevelLabel: (lv) =>
      lv > 50
        ? `100% · ×${(2 + (lv - 50) * 0.04).toFixed(2)}`
        : `${lv * 2}%`,
  },
  {
    id: 'greed',
    name: 'Fortuna Dourada',
    description: 'Multiplica todas as moedas ganhas em inimigos e baús.',
    color: '#FACC15',
    maxLevel: 345,
    baseCost: 35,
    costMult: 1.0,
    perLevelLabel: (lv) => `+${lv * 15}%`,
  },
  {
    id: 'xpBoost',
    name: 'Fragmentos de XP',
    description: 'Gera mais fragmentos de XP para subir de nível e escolher habilidades muito mais rápido.',
    color: '#C084FC',
    maxLevel: 345,
    baseCost: 30,
    costMult: 1.0,
    perLevelLabel: (lv) => `+${lv * 18}% XP · +${Math.min(100, lv * 5)}% Extra`,
  },
];

export function getShopCost(def: ShopUpgradeDef, currentLevel: number): number {
  const linear = currentLevel * def.baseCost * 0.85;
  const quad = currentLevel * currentLevel * def.baseCost * 0.14;
  return Math.max(5, Math.round((def.baseCost + linear + quad) / 5) * 5);
}

export function getShopBulkCost(
  def: ShopUpgradeDef,
  currentLevel: number,
  amount: number
): { count: number; totalCost: number } {
  const count = Math.max(0, Math.min(amount, def.maxLevel - currentLevel));
  let totalCost = 0;
  for (let i = 0; i < count; i++) {
    totalCost += getShopCost(def, currentLevel + i);
  }
  return { count, totalCost };
}

export interface SaveData {
  coins: number;
  totalCoinsEarned: number;
  bestTime: number;
  bestKills: number;
  totalPlayTime: number;
  muted: boolean;
  upgrades: Record<ShopUpgradeId, number>;
}

export interface ActiveRunSnapshot {
  version: 1;
  savedAt: number;
  autoResume: boolean;
  time: number;
  wave: number;
  waveTimer: number;
  waveTargetRanged: number;
  waveRangedSpawned: number;
  waveMiniBossSpawned: boolean;
  isBossWave: boolean;
  bossSpawnedForWave: number;
  activeWaveAbilityId: WaveAbilityId | null;
  bestWave: number;
  kills: number;
  runCoins: number;
  bossesDefeated: number;
  rerollCount: number;
  combo: number;
  comboTimer: number;
  overdriveCharge: number;
  overdriveActive: boolean;
  overdriveTimer: number;
  savedTimeAtRunStartBest: number;
  player: {
    x: number;
    y: number;
    hp: number;
    maxHp: number;
    level: number;
    xp: number;
    xpNext: number;
    shieldCharges: number;
    maxShieldCharges: number;
    upgrades: Record<UpgradeId, number>;
    evolved: boolean;
  };
}

export interface UpgradeChoice {
  id: UpgradeId;
  nextLevel: number;
  maxLevel: number;
  name: string;
  description: string;
  color: string;
  accent: string;
  isEvolution: boolean;
  fusionReady?: boolean;
}

export interface ActivePower {
  id: UpgradeId;
  level: number;
  maxLevel: number;
  color: string;
  shortName: string;
  isEvolution: boolean;
}

export type BossArchetype =
  | 'omega'
  | 'vortex'
  | 'titan'
  | 'hypercore'
  | 'prism'
  | 'nebula'
  | 'chronos'
  | 'eclipse'
  | 'leviathan'
  | 'seraph'
  | 'cyberking'
  | 'apocalypse'
  | 'valkyrie'
  | 'obsidianlord'
  | 'supernova'
  | 'celestial'
  | 'voidtitan'
  | 'infernox'
  | 'glacialrex'
  | 'omegacrown'
  | 'solarempress'
  | 'abyssleviathan'
  | 'stormtitan'
  | 'crimsonshogun'
  | 'crystalseraph'
  | 'ironoverlord'
  | 'nebulawitch'
  | 'frostmonarch'
  | 'chaosgod'
  | 'eternitycore';

export type MiniBossArchetype =
  | 'executor'
  | 'tesla'
  | 'colossus'
  | 'mirage'
  | 'inferno'
  | 'frostlord'
  | 'phantomking'
  | 'juggernautx'
  | 'vortexmini'
  | 'crimsonduke'
  | 'stormwarden'
  | 'astralknight'
  | 'solarexec'
  | 'abysswarden'
  | 'neonsamura'
  | 'cryoarchon'
  | 'thunderlord'
  | 'bloodreaper'
  | 'starforge'
  | 'voidmatriarch'
  | 'ironbehemoth'
  | 'plasmaphoenix'
  | 'frostvalkyrie'
  | 'stormshaman'
  | 'prismqueen'
  | 'cyberphantom'
  | 'chaosjester';

export interface MiniBossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  archetype: MiniBossArchetype;
  color: string;
}

export interface BossHudInfo {
  name: string;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  tier: number;
  phase: 1 | 2 | 3;
  shielded: boolean;
  archetype: BossArchetype;
}

export interface HudSnapshot {
  phase: GamePhase;
  previousPhaseBeforeShop: GamePhase;
  time: number;
  kills: number;
  runCoins: number;
  totalCoins: number;
  totalCoinsEarned: number;
  level: number;
  xp: number;
  xpNext: number;
  hp: number;
  maxHp: number;
  shieldCharges: number;
  maxShieldCharges: number;
  combo: number;
  comboMult: number;
  comboTimerRatio: number;
  overdriveCharge: number;
  overdriveActive: boolean;
  overdriveTimerRatio: number;
  boss: BossHudInfo | null;
  miniBoss: MiniBossHudInfo | null;
  bossAlert: string | null;
  waveAlert: { wave: number; ability: WaveAbilityDef | null; isBossWave: boolean } | null;
  activeWaveAbility: WaveAbilityDef | null;
  evolutionAlert: string | null;
  wave: number;
  waveProgress: number;
  waveRangedKilled: number;
  waveRangedTotal: number;
  waveMiniBossAlive: boolean;
  isBossWave: boolean;
  nextBossWave: number;
  activePowers: ActivePower[];
  choices: UpgradeChoice[];
  choiceSource: 'levelup' | 'chest';
  rerollCost: number;
  isBonusCoinsOnly: boolean;
  bonusCoinsAmount: number;
  bestTime: number;
  bestKills: number;
  totalPlayTime: number;
  newRecord: boolean;
  muted: boolean;
  shopLevels: Record<ShopUpgradeId, number>;
  fusionAvailableHint: boolean;
  isEvolved: boolean;
  bossesDefeated: number;
  savedRun: {
    wave: number;
    time: number;
    level: number;
    kills: number;
  } | null;
}

export type EnemyKind =
  | 'striker'
  | 'swarm'
  | 'tank'
  | 'shooter'
  | 'sniper'
  | 'mortar'
  | 'twin'
  | 'laserdrone'
  | 'medic'
  | 'vortex'
  | 'phantom'
  | 'juggernaut'
  | 'flamer'
  | 'magnetron'
  | 'artillery'
  | 'cryomancer'
  | 'voidwalker'
  | 'pulsar'
  | 'railgunner'
  | 'tempest'
  | 'plasmawitch'
  | 'necromancer'
  | 'solarflare'
  | 'frostbite'
  | 'gravityorb'
  | 'voltstriker'
  | 'acidspitter'
  | 'miragearcher'
  | 'starweaver'
  | 'chronoarcher'
  | 'pyroknight'
  | 'voidoracle'
  | 'crystalviper'
  | 'ionwarden'
  | 'photonlancer'
  | 'venomhydra'
  | 'quakebeetle'
  | 'astralwisp'
  | 'obsidianfang'
  | 'dasher'
  | 'splitter'
  | 'shielder'
  | 'bomber'
  | 'miniboss'
  | 'boss';

export interface Vec2 {
  x: number;
  y: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  aimAngle: number;
  moveAngle: number;
  radius: number;
  hp: number;
  maxHp: number;
  baseDamage: number;
  baseSpeed: number;
  fireCooldown: number;
  chainCooldown: number;
  missileCooldown: number;
  novaCooldown: number;
  bladeCooldown: number;
  droneCooldown: number;
  frostCooldown: number;
  turretCooldown: number;
  lightningCooldown: number;
  sawCooldown: number;
  blackholeCooldown: number;
  flameCooldown: number;
  meteorCooldown: number;
  prismCooldown: number;
  pulseCooldown: number;
  shurikenCooldown: number;
  laserRingCooldown: number;
  homingArcCooldown: number;
  nanoBeesCooldown: number;
  cometRainCooldown: number;
  droneAngle: number;
  sawAngle: number;
  shieldCharges: number;
  maxShieldCharges: number;
  shieldRegenTimer: number;
  invulnTimer: number;
  hitFlash: number;
  recoil: number;
  orbitalAngle: number;
  trail: { x: number; y: number; angle: number; life: number }[];
  muzzleFlash: number;
  plasmaTargetAngles: number[];
  plasmaActiveTimer: number;
  level: number;
  xp: number;
  xpNext: number;
  upgrades: Record<UpgradeId, number>;
  evolved: boolean;
  regenAccum: number;
}

export interface EnemyEntity {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  radius: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  shieldHitFlash?: number;
  speed: number;
  damage: number;
  xpValue: number;
  coinValue: number;
  color: string;
  coreColor: string;
  hitFlash: number;
  stunTimer: number;
  slowTimer: number;
  shootTimer: number;
  telegraphTimer: number;
  telegraphAngle: number;
  dashTimer: number;
  dashActiveTimer: number;
  dashDirX: number;
  dashDirY: number;
  shieldAngle: number;
  armFuseTimer: number;
  orbitalHitCooldown: number;
  altShot?: boolean;
  elite?: boolean;
  elitePower?: 'shield' | 'fury' | 'haste';
  burnTimer?: number;
  burnAccum?: number;
  teleportTimer?: number;
  miniBossArchetype?: MiniBossArchetype;
  miniBossName?: string;
  miniBossAttackTimer?: number;
  miniBossPatternIndex?: number;
  miniBossDashActive?: number;
  miniBossDashDirX?: number;
  miniBossDashDirY?: number;
  bossTier?: number;
  bossName?: string;
  bossArchetype?: BossArchetype;
  bossPhase?: 1 | 2 | 3;
  bossShieldTimer?: number;
  bossAttackTimer?: number;
  bossPatternIndex?: number;
  bossSlamCooldown?: number;
  bossDashActive?: number;
  bossDashDirX?: number;
  bossDashDirY?: number;
  squash: number;
}

export interface BulletEntity {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  maxLife: number;
  fromEnemy: boolean;
  color: string;
  pierce: number;
  hitIds: Set<number>;
  homing?: boolean;
  homingTimer?: number;
  curveRate?: number;
  ricochet?: number;
  isPrismShard?: boolean;
}

export interface MissileEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  damage: number;
  splashRadius: number;
  life: number;
  turnRate: number;
  speed: number;
  trail: Vec2[];
}

export interface BladeEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  radius: number;
  damage: number;
  life: number;
  maxLife: number;
  returning: boolean;
  hitCooldowns: Map<number, number>;
}

export interface TurretEntity {
  id: number;
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
  fireCooldown: number;
  damage: number;
  pierce: number;
  burst: number;
  color: string;
}

export interface LightningPillar {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface BlackHoleEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pullRadius: number;
  damage: number;
  life: number;
  maxLife: number;
  tickTimer: number;
}

export interface HealTether {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
}

export interface LootCrate {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  radius: number;
  bobPhase: number;
  hitFlash: number;
  life?: number;
}

export interface EnemyHazardWell {
  id: number;
  kind: 'gravity' | 'tesla' | 'prismBeacon';
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  damage: number;
  color: string;
}

export interface MeteorStrike {
  id: number;
  x: number;
  y: number;
  targetRadius: number;
  timer: number;
  duration: number;
  damage: number;
  fromEnemy: boolean;
  color: string;
}

export interface PickupEntity {
  id: number;
  kind: 'xp' | 'coin' | 'heal' | 'chest';
  tier?: 1 | 2 | 3;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  radius: number;
  color: string;
  bobPhase: number;
  magnetized: boolean;
  life: number;
}

export interface TelegraphZone {
  id: number;
  kind: 'circle' | 'line';
  x: number;
  y: number;
  radius: number;
  angle: number;
  length: number;
  width: number;
  timer: number;
  duration: number;
  damage: number;
  color: string;
  detonated: boolean;
}

export interface ChainArc {
  points: Vec2[];
  life: number;
  maxLife: number;
  color: string;
  width: number;
}

export interface LaserBeam {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  angle: number;
  life: number;
  maxLife: number;
  width: number;
  color: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  drag: number;
  shape: 'circle' | 'square' | 'spark' | 'ring';
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vx: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  isCrit: boolean;
}

export interface GridRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface JoystickState {
  active: boolean;
  pointerId: number | null;
  originX: number;
  originY: number;
  currentX: number;
  currentY: number;
  dx: number;
  dy: number;
}
