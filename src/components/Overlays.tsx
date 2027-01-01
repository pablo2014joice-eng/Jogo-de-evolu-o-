import { useState } from 'react';
import {
  HudSnapshot,
  SHOP_UPGRADES,
  ShopUpgradeId,
  UpgradeId,
  getShopBulkCost,
} from '../game/types';
import {
  CoinIcon,
  PauseIcon,
  ShopIcon,
  SkullIcon,
  SoundIcon,
  TitleLockup,
  TrophyIcon,
  UpgradeIcon,
} from './GameIcons';

export function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface TitleOverlayProps {
  hud: HudSnapshot;
  onPlay: () => void;
  onContinue: () => void;
  onOpenShop: () => void;
  onOpenRank: () => void;
  onToggleMute: () => void;
}

export function TitleOverlay({ hud, onPlay, onContinue, onOpenShop, onOpenRank, onToggleMute }: TitleOverlayProps) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-8 pointer-events-none">
      {/* Minimal top-right sound toggle */}
      <div className="flex justify-end">
        <button
          onClick={onToggleMute}
          aria-label={hud.muted ? 'Ativar som' : 'Silenciar som'}
          className="pointer-events-auto flex items-center justify-center w-11 h-11 rounded-lg bg-[#07101F]/80 border border-cyan-400/25 text-slate-200 hover:border-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
        >
          <SoundIcon muted={hud.muted} />
        </button>
      </div>

      {/* Centered lockup & primary actions over live animated arena */}
      <div className="flex flex-col items-center text-center gap-6 my-auto">
        <div className="px-4 w-full flex flex-col items-center">
          <TitleLockup />
        </div>

        {/* Clean unboxed stats line */}
        <div className="flex items-center flex-wrap justify-center gap-x-4 gap-y-1 text-sm sm:text-base text-slate-200/95">
          <span className="flex items-center gap-1.5">
            <TrophyIcon className="w-4 h-4 text-cyan-300" />
            <span className="text-slate-400">Recorde</span>
            <span className="font-num font-bold text-white">{formatTime(hud.bestTime)}</span>
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="flex items-center gap-1.5">
            <CoinIcon className="w-4 h-4" />
            <span className="text-slate-400">Moedas</span>
            <span className="font-num font-bold text-amber-300">{hud.totalCoins}</span>
          </span>
        </div>

        {/* Saved Run Banner + Resume / Play / Shop / Rank */}
        {hud.savedRun && (
          <div className="pointer-events-auto flex flex-col items-center gap-1 px-4 py-2 rounded-xl bg-emerald-950/75 border border-emerald-400/55 text-emerald-200 text-xs sm:text-sm font-display font-bold">
            <span>
              PROGRESSO SALVO · ONDA {hud.savedRun.wave} · {formatTime(hud.savedRun.time)} · Nv.{hud.savedRun.level}
            </span>
          </div>
        )}

        {/* Primary CTA + Secondary Shop & Rank buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3 mt-1 w-full max-w-sm sm:max-w-none justify-center">
          {hud.savedRun && (
            <button
              type="button"
              onClick={onContinue}
              className="pointer-events-auto touch-manipulation w-full sm:w-auto min-w-[205px] min-h-[54px] px-8 py-3.5 rounded-lg bg-emerald-400 text-[#03140E] font-display font-extrabold text-lg sm:text-xl tracking-wider hover:bg-emerald-300 active:scale-[0.98] transition-all cursor-pointer shadow-[0_0_28px_rgba(52,211,153,0.45)]"
            >
              CONTINUAR
            </button>
          )}
          <button
            type="button"
            onClick={onPlay}
            className={`pointer-events-auto touch-manipulation w-full sm:w-auto min-w-[180px] min-h-[54px] px-9 py-3.5 rounded-lg font-display font-extrabold text-xl tracking-wider active:scale-[0.98] transition-all cursor-pointer ${
              hud.savedRun
                ? 'bg-[#081326]/90 border border-cyan-400/55 text-cyan-200 hover:bg-[#0D1E3B] hover:border-cyan-300'
                : 'bg-cyan-400 text-[#04101B] hover:bg-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.45)]'
            }`}
          >
            {hud.savedRun ? 'NOVA PARTIDA' : 'JOGAR'}
          </button>
          <button
            type="button"
            onClick={onOpenShop}
            className="pointer-events-auto touch-manipulation w-full sm:w-auto min-w-[175px] min-h-[54px] px-6 py-3.5 rounded-lg bg-[#081326]/90 border border-amber-300/45 text-amber-200 font-display font-bold text-base sm:text-lg tracking-wider hover:bg-[#0D1E3B] hover:border-amber-300 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <CoinIcon className="w-5 h-5" />
            <span>LOJA / HANGAR</span>
          </button>
          <button
            type="button"
            onClick={onOpenRank}
            className="pointer-events-auto touch-manipulation w-full sm:w-auto min-w-[155px] min-h-[54px] px-6 py-3.5 rounded-lg bg-[#0F1028]/90 border border-purple-400/55 text-purple-200 font-display font-bold text-base sm:text-lg tracking-wider hover:bg-[#1B163D] hover:border-purple-300 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <TrophyIcon className="w-5 h-5 text-amber-300" />
            <span>RANKING</span>
          </button>
        </div>
      </div>

      {/* Single flat control hint line */}
      <div className="flex justify-center">
        <p className="text-xs sm:text-sm text-slate-300/80 tracking-wide text-center">
          WASD / Setas ou arraste na tela · Tiro automático · Espaço Fúria · Esc Pausa
        </p>
      </div>
    </div>
  );
}

interface GameHudProps {
  hud: HudSnapshot;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onActivateOverdrive: () => void;
}

export function GameHud({ hud, onToggleMute, onTogglePause, onActivateOverdrive }: GameHudProps) {
  const xpPct = Math.min(100, (hud.xp / Math.max(1, hud.xpNext)) * 100);
  const hpPct = Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100);
  const hpLow = hpPct <= 30;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between">
      {/* Top Perimeter Cluster */}
      <div className="w-full flex flex-col">
        {/* Full-width slim XP bar at very top */}
        <div className="relative w-full h-3 bg-[#060D1A]/95 border-b border-cyan-500/20 overflow-hidden">
          <div
            className="h-full transition-[width] duration-150 ease-out"
            style={{
              width: `${xpPct}%`,
              background: hud.isEvolved
                ? 'linear-gradient(90deg, #FACC15 0%, #E879F9 55%, #22D3EE 100%)'
                : 'linear-gradient(90deg, #10B981 0%, #22D3EE 100%)',
            }}
          />
        </div>

        {/* Clean Top Info Row */}
        <div className="flex items-start justify-between gap-2 px-3 sm:px-5 pt-2.5">
          {/* Left: Level, Wave & exact Attacker Quota progress */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 sm:gap-2.5 bg-[#060D1A]/88 border border-slate-700/60 rounded-lg px-3 py-1.5 text-xs sm:text-sm">
              <span className="font-display font-bold text-cyan-300">Nv.{hud.level}</span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className={`font-display font-bold ${hud.isBossWave ? 'text-rose-300' : 'text-white'}`}>
                Onda {hud.wave}
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span
                className="font-num font-bold text-amber-300"
                title="Inimigos eliminados nesta onda"
              >
                {hud.waveRangedKilled}/{hud.waveRangedTotal}
              </span>
              {!hud.isBossWave && (
                <>
                  <span className="hidden md:inline text-slate-600" aria-hidden="true">·</span>
                  <span className="hidden md:inline text-[11px] font-num text-slate-400">
                    Chefe Onda {hud.nextBossWave}
                  </span>
                </>
              )}
            </div>
            {/* Slim wave progress bar */}
            <div className="w-full h-1.5 bg-[#060D1A]/90 rounded-sm overflow-hidden border border-slate-800/80">
              <div
                className="h-full transition-[width] duration-150 ease-out"
                style={{
                  width: `${Math.round(hud.waveProgress * 100)}%`,
                  backgroundColor: hud.waveMiniBossAlive
                    ? '#F59E0B'
                    : hud.isBossWave
                      ? '#F43F5E'
                      : hud.activeWaveAbility?.color ?? '#22D3EE',
                }}
              />
            </div>
            {hud.waveMiniBossAlive && (
              <div className="bg-[#1F1205]/92 border border-amber-400/70 rounded-md px-2 py-0.5 text-[10px] font-display font-bold tracking-wider text-amber-300 max-w-[210px] truncate">
                ELIMINE O MINI-CHEFE
              </div>
            )}
            {/* Active random Wave Ability readout */}
            {hud.activeWaveAbility && (
              <div
                className="bg-[#060D1A]/85 rounded-md px-2 py-0.5 text-[10px] sm:text-[11px] font-display font-semibold tracking-wide border max-w-[200px] truncate"
                style={{
                  color: hud.activeWaveAbility.color,
                  borderColor: `${hud.activeWaveAbility.color}55`,
                }}
                title={hud.activeWaveAbility.description}
              >
                {hud.activeWaveAbility.name}
              </div>
            )}
          </div>

          {/* Center: Timer & Boss HP bar */}
          <div className="flex flex-col items-center">
            <div className="bg-[#060D1A]/88 border border-cyan-400/30 rounded-lg px-4 py-1 text-lg sm:text-2xl font-num font-bold text-white tracking-wider">
              {formatTime(hud.time)}
            </div>
            {hud.boss && (
              <div
                className="mt-2 w-[min(82vw,490px)] bg-[#140713]/94 border rounded-lg px-3 py-1.5"
                style={{
                  borderColor: hud.boss.shielded
                    ? '#FACC15'
                    : hud.boss.phase === 3
                      ? '#EF4444'
                      : hud.boss.phase === 2
                        ? '#F97316'
                        : 'rgba(244,63,94,0.68)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-display font-bold tracking-wider mb-1">
                  <span className="truncate flex items-center gap-1.5">
                    <span
                      className={
                        hud.boss.phase === 3
                          ? 'text-red-300'
                          : hud.boss.phase === 2
                            ? 'text-orange-300'
                            : 'text-rose-300'
                      }
                    >
                      {hud.boss.name}
                    </span>
                    <span className="text-[10px] font-num px-1.5 py-0.5 rounded bg-black/50 text-amber-200 border border-white/10">
                      F{hud.boss.phase}/3
                    </span>
                    {hud.boss.shielded && (
                      <span className="text-[10px] text-amber-300 font-bold">
                        BLINDADO
                      </span>
                    )}
                  </span>
                  <span className="font-num text-rose-100 shrink-0">
                    {hud.boss.hp} / {hud.boss.maxHp}
                  </span>
                </div>
                <div className="relative w-full h-3 bg-slate-900 rounded-sm overflow-hidden">
                  <div
                    className="h-full transition-[width] duration-100"
                    style={{
                      width: `${Math.min(100, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100)}%`,
                      background:
                        hud.boss.phase === 3
                          ? 'linear-gradient(90deg, #991B1B, #EF4444, #FEF08A)'
                          : hud.boss.phase === 2
                            ? 'linear-gradient(90deg, #C2410C, #F97316, #FACC15)'
                            : 'linear-gradient(90deg, #BE123C, #FB7185, #FACC15)',
                    }}
                  />
                  {/* Phase divider markers */}
                  <div className="absolute inset-y-0 left-[34%] w-[2px] bg-black/65" />
                  <div className="absolute inset-y-0 left-[67%] w-[2px] bg-black/65" />
                </div>
                {hud.boss.maxShield > 0 && (
                  <div className="mt-1">
                    <div className="flex items-center justify-between text-[10px] font-num text-sky-300 mb-0.5">
                      <span>ESCUDO</span>
                      <span>{hud.boss.shield} / {hud.boss.maxShield}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-sm overflow-hidden">
                      <div
                        className="h-full transition-[width] duration-100"
                        style={{
                          width: `${Math.min(100, (hud.boss.shield / Math.max(1, hud.boss.maxShield)) * 100)}%`,
                          background: 'linear-gradient(90deg, #0284C7, #38BDF8, #E0F2FE)',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
            {hud.miniBoss && (
              <div
                className="mt-2 w-[min(74vw,390px)] bg-[#0A1020]/92 border rounded-lg px-3 py-1"
                style={{ borderColor: `${hud.miniBoss.color}CC` }}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-display font-bold tracking-wider mb-1">
                  <span className="truncate flex items-center gap-1.5" style={{ color: hud.miniBoss.color }}>
                    <span className="text-[9px] font-num px-1 py-0.5 rounded bg-black/50 text-white/90 border border-white/15">
                      MINI-CHEFE
                    </span>
                    <span>{hud.miniBoss.name}</span>
                  </span>
                  <span className="font-num text-slate-100 shrink-0">
                    {hud.miniBoss.hp} / {hud.miniBoss.maxHp}
                  </span>
                </div>
                <div className="relative w-full h-2.5 bg-slate-900 rounded-sm overflow-hidden">
                  <div
                    className="h-full transition-[width] duration-100"
                    style={{
                      width: `${Math.min(100, (hud.miniBoss.hp / Math.max(1, hud.miniBoss.maxHp)) * 100)}%`,
                      background: `linear-gradient(90deg, ${hud.miniBoss.color}, #FFFFFF)`,
                    }}
                  />
                </div>
                {hud.miniBoss.maxShield > 0 && hud.miniBoss.shield > 0 && (
                  <div className="mt-1">
                    <div className="flex items-center justify-between text-[9px] font-num text-sky-300 mb-0.5">
                      <span>ESCUDO</span>
                      <span>{hud.miniBoss.shield} / {hud.miniBoss.maxShield}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-sm overflow-hidden">
                      <div
                        className="h-full transition-[width] duration-100"
                        style={{
                          width: `${Math.min(100, (hud.miniBoss.shield / Math.max(1, hud.miniBoss.maxShield)) * 100)}%`,
                          background: 'linear-gradient(90deg, #0284C7, #7DD3FC)',
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Kills, Coins, Audio, Pause + Combo Streak */}
          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="hidden sm:flex items-center gap-2.5 bg-[#060D1A]/85 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm">
                <span className="flex items-center gap-1 text-rose-300 font-num font-semibold">
                  <SkullIcon className="w-3.5 h-3.5" />
                  {hud.kills}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="flex items-center gap-1 text-amber-300 font-num font-semibold">
                  <CoinIcon className="w-3.5 h-3.5" />
                  {hud.runCoins}
                </span>
              </div>

              <button
                onClick={onToggleMute}
                aria-label={hud.muted ? 'Ativar som' : 'Silenciar som'}
                className="pointer-events-auto flex items-center justify-center w-10 h-10 rounded-lg bg-[#060D1A]/85 border border-slate-700/60 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                <SoundIcon muted={hud.muted} className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={onTogglePause}
                aria-label="Pausar jogo"
                className="pointer-events-auto flex items-center justify-center w-10 h-10 rounded-lg bg-[#060D1A]/85 border border-slate-700/60 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                <PauseIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {hud.combo >= 3 && (
              <div className="bg-[#1A0D05]/92 border border-amber-400/70 rounded-lg px-2.5 py-1 min-w-[104px]">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display font-extrabold text-xs sm:text-sm text-amber-300 tracking-wide">
                    {hud.combo}x
                  </span>
                  <span className="font-num font-bold text-[10px] sm:text-xs text-rose-300">
                    COMBO ×{hud.comboMult}
                  </span>
                </div>
                <div className="w-full h-1 bg-slate-900 rounded-xs overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-amber-300 transition-[width] duration-75"
                    style={{ width: `${Math.round(hud.comboTimerRatio * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Transient Wave Ability / Boss alerts */}
        {hud.waveAlert && !hud.bossAlert && (
          <div className="mt-3 flex justify-center px-4">
            <div
              className="animate-boss-alert bg-[#060E1F]/94 border rounded-lg px-5 py-2 text-center"
              style={{ borderColor: hud.waveAlert.isBossWave ? '#F43F5E' : hud.waveAlert.ability?.color ?? '#22D3EE' }}
            >
              <div
                className="font-display font-extrabold text-sm sm:text-base tracking-widest"
                style={{ color: hud.waveAlert.isBossWave ? '#FDA4AF' : hud.waveAlert.ability?.color ?? '#22D3EE' }}
              >
                {hud.waveAlert.isBossWave
                  ? `ONDA ${hud.waveAlert.wave} · CHEFE`
                  : `ONDA ${hud.waveAlert.wave}${hud.waveAlert.ability ? ` · ${hud.waveAlert.ability.name}` : ''}`}
              </div>
              {hud.waveAlert.ability && (
                <div className="text-[11px] sm:text-xs text-slate-300 mt-0.5">
                  {hud.waveAlert.ability.description}
                </div>
              )}
            </div>
          </div>
        )}

        {hud.bossAlert && (
          <div className="mt-4 flex justify-center px-4">
            <div className="animate-boss-alert bg-[#1F0812]/92 border border-rose-500/80 text-rose-200 font-display font-extrabold text-sm sm:text-lg tracking-widest px-5 py-2 rounded-lg">
              {hud.bossAlert}
            </div>
          </div>
        )}

        {hud.evolutionAlert && (
          <div className="mt-4 flex justify-center px-4">
            <div className="animate-evo-banner bg-[#1B1304]/95 border border-amber-300 text-amber-200 font-display font-extrabold text-sm sm:text-lg tracking-widest px-5 py-2 rounded-lg">
              {hud.evolutionAlert}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Perimeter Cluster: Player HP, Shield charges & Active Power Icons */}
      <div className="flex flex-wrap items-end justify-between gap-2 px-3 sm:px-5 pb-3 sm:pb-4">
        <div className="flex flex-col gap-2">
          {hud.activePowers.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {hud.activePowers.map((pw) => (
                <div
                  key={pw.id}
                  title={`${pw.shortName} Nv.${pw.level}`}
                  className="relative flex items-center justify-center w-9 h-9 rounded-md bg-[#060D1A]/88 border"
                  style={{
                    borderColor: pw.isEvolution ? '#FACC15' : `${pw.color}88`,
                    color: pw.color,
                  }}
                >
                  <UpgradeIcon id={pw.id} className="w-5 h-5" />
                  <span className="absolute -bottom-1 -right-1 px-1 rounded bg-[#050A12] border border-slate-700 text-[9px] font-num font-bold text-white leading-tight">
                    {pw.isEvolution ? 'MAX' : pw.level}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Player HP & Reactive Shield bar */}
          <div className="w-48 sm:w-60 bg-[#060D1A]/88 border border-slate-700/70 rounded-lg px-2.5 py-2">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-num mb-1">
              <span className={hpLow ? 'text-rose-300 font-bold' : 'text-emerald-300 font-semibold'}>
                HP
              </span>
              {hud.maxShieldCharges > 0 && (
                <span className="flex items-center gap-1" title="Escudo Reativo">
                  {Array.from({ length: hud.maxShieldCharges }).map((_, i) => (
                    <span
                      key={i}
                      className="w-2.5 h-2 rounded-xs border border-blue-400/70"
                      style={{
                        backgroundColor: i < hud.shieldCharges ? '#60A5FA' : 'transparent',
                      }}
                    />
                  ))}
                </span>
              )}
              <span className="text-slate-100 font-semibold">
                {hud.hp} / {hud.maxHp}
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-900 rounded-sm overflow-hidden">
              <div
                className="h-full transition-[width] duration-120 ease-out"
                style={{
                  width: `${hpPct}%`,
                  background: hpLow
                    ? 'linear-gradient(90deg, #E11D48, #FB7185)'
                    : 'linear-gradient(90deg, #059669, #34D399)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom-Right: Overdrive / Fúria Super Button + Mobile Kills/Coins */}
        <div className="flex flex-col items-end gap-2">
          <div className="flex sm:hidden items-center gap-2.5 bg-[#060D1A]/85 border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs">
            <span className="flex items-center gap-1 text-rose-300 font-num font-semibold">
              <SkullIcon className="w-3.5 h-3.5" />
              {hud.kills}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="flex items-center gap-1 text-amber-300 font-num font-semibold">
              <CoinIcon className="w-3.5 h-3.5" />
              {hud.runCoins}
            </span>
          </div>

          {(() => {
            const ready = hud.overdriveCharge >= 100 && !hud.overdriveActive;
            const active = hud.overdriveActive;
            const pct = active
              ? Math.round(hud.overdriveTimerRatio * 100)
              : Math.round(hud.overdriveCharge);
            return (
              <button
                onClick={onActivateOverdrive}
                disabled={!ready}
                className={`pointer-events-auto relative overflow-hidden min-w-[146px] sm:min-w-[168px] rounded-xl px-4 py-2.5 border font-display font-extrabold tracking-wider text-xs sm:text-sm transition-all ${
                  active
                    ? 'bg-[#2A0E24]/95 border-fuchsia-400 text-amber-200 shadow-[0_0_24px_rgba(232,121,249,0.55)] cursor-default'
                    : ready
                      ? 'bg-gradient-to-r from-amber-400 via-yellow-300 to-fuchsia-400 border-white text-[#150800] shadow-[0_0_28px_rgba(250,204,21,0.68)] animate-pulse cursor-pointer active:scale-[0.95]'
                      : 'bg-[#060D1A]/90 border-slate-700/80 text-slate-300 cursor-default'
                }`}
              >
                {!ready && (
                  <div
                    className="absolute inset-y-0 left-0 transition-[width] duration-100 opacity-30"
                    style={{
                      width: `${pct}%`,
                      background: active
                        ? 'linear-gradient(90deg, #E879F9, #FACC15)'
                        : 'linear-gradient(90deg, #F59E0B, #E879F9)',
                    }}
                  />
                )}
                <div className="relative flex items-center justify-between gap-2.5">
                  <span>{active ? 'FÚRIA ATIVA' : ready ? 'ATIVAR FÚRIA!' : 'FÚRIA'}</span>
                  <span className="font-num text-[11px] opacity-90">
                    {active ? `${pct}%` : ready ? 'ESPAÇO' : `${pct}%`}
                  </span>
                </div>
              </button>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

interface LevelUpOverlayProps {
  hud: HudSnapshot;
  onSelect: (id: UpgradeId) => void;
  onSkip: () => void;
  onReroll: () => void;
  onCloseBonus: () => void;
}

export function LevelUpOverlay({
  hud,
  onSelect,
  onSkip,
  onReroll,
  onCloseBonus,
}: LevelUpOverlayProps) {
  const rerollCost = hud.rerollCost;
  const isFree = rerollCost === 0;
  const canReroll = isFree || hud.totalCoins >= rerollCost;
  return (
    <div className="absolute inset-0 bg-[#030712]/80 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="animate-modal-enter w-full max-w-3xl flex flex-col items-center gap-5">
        <div className="text-center">
          <p className="text-xs sm:text-sm font-display font-bold tracking-[0.22em] text-amber-300 mb-1">
            {hud.choiceSource === 'chest' ? 'BAÚ DOURADO DO CHEFE' : `NÍVEL ${hud.level} ALCANÇADO`}
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white">
            {hud.isBonusCoinsOnly
              ? 'Arsenal no nível máximo'
              : hud.choices.some((c) => c.isEvolution)
                ? 'Fusão secreta disponível'
                : 'Escolha uma melhoria'}
          </h2>
          {hud.choiceSource === 'chest' && hud.bonusCoinsAmount > 0 && (
            <p className="text-sm text-amber-300 mt-1 font-num font-semibold">
              +{hud.bonusCoinsAmount} moedas adicionadas ao Hangar
            </p>
          )}
        </div>

        {hud.isBonusCoinsOnly ? (
          <button
            onClick={onCloseBonus}
            className="min-h-[50px] px-9 py-3 rounded-lg bg-amber-400 text-[#181004] font-display font-extrabold text-lg hover:bg-amber-300 transition-colors cursor-pointer"
          >
            CONTINUAR
          </button>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 w-full">
            {hud.choices.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => onSelect(c.id)}
                style={{
                  animationDelay: `${idx * 55}ms`,
                  borderColor: c.isEvolution ? '#FACC15' : `${c.color}66`,
                }}
                className={`animate-card-reveal group relative flex flex-row md:flex-col items-center md:items-start text-left gap-3.5 p-4 sm:p-5 rounded-xl bg-[#081224]/95 border transition-transform duration-150 hover:-translate-y-1 active:scale-[0.98] cursor-pointer ${
                  c.isEvolution ? 'animate-fusion-pulse' : 'hover:border-white/70'
                }`}
              >
                {/* Hotkey indicator */}
                <span className="hidden md:inline-block absolute top-3 right-3 text-[11px] font-num text-slate-500">
                  {idx + 1}
                </span>

                {/* Icon box */}
                <div
                  className="shrink-0 w-13 h-13 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center border"
                  style={{
                    backgroundColor: c.isEvolution ? 'rgba(250, 204, 21, 0.14)' : `${c.color}18`,
                    borderColor: c.isEvolution ? '#FACC15' : `${c.color}66`,
                    color: c.color,
                  }}
                >
                  <UpgradeIcon id={c.id} className="w-8 h-8" />
                </div>

                {/* Copy & level pips */}
                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="font-display font-bold text-base sm:text-lg text-white leading-tight">
                      {c.name}
                    </span>
                  </div>

                  {c.isEvolution ? (
                    <span className="text-[11px] font-display font-bold tracking-wider text-amber-300">
                      FUSÃO EVOLUÍDA · MÚLTIPLO + RAIO
                    </span>
                  ) : (
                    <div className="flex items-center gap-2 w-full">
                      <span className="text-xs font-num text-slate-300 shrink-0">
                        Nv.{c.nextLevel}/{c.maxLevel}
                      </span>
                      {c.maxLevel > 5 ? (
                        <div className="flex-1 h-2 max-w-[140px] rounded-full bg-slate-800/90 overflow-hidden border border-slate-700/60">
                          <div
                            className="h-full rounded-full transition-all duration-200"
                            style={{
                              width: `${Math.min(100, Math.round((c.nextLevel / c.maxLevel) * 100))}%`,
                              backgroundColor: c.color,
                            }}
                          />
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: c.maxLevel }).map((_, i) => (
                            <span
                              key={i}
                              className="w-3.5 h-1.5 rounded-xs"
                              style={{
                                backgroundColor: i < c.nextLevel ? c.color : 'rgba(148,163,184,0.2)',
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-slate-300 leading-snug">
                    {c.description}
                  </p>

                  {c.fusionReady && (
                    <span className="text-[11px] font-semibold text-amber-300 mt-0.5">
                      Desbloqueia a Fusão Secreta!
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {!hud.isBonusCoinsOnly && (
          <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-1">
            <button
              onClick={onSkip}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0F1E36] border border-slate-500/70 text-slate-200 font-display font-extrabold text-sm tracking-wide hover:bg-[#183054] hover:border-slate-300 transition-colors cursor-pointer"
            >
              PULAR
            </button>

            <button
              onClick={onReroll}
              disabled={!canReroll}
              className={`min-h-[46px] px-6 py-2.5 rounded-xl font-display font-extrabold text-sm tracking-wide inline-flex items-center justify-center gap-2 border transition-all ${
                isFree
                  ? 'bg-emerald-400 text-[#052014] border-emerald-200 hover:bg-emerald-300 active:scale-[0.98] cursor-pointer'
                  : canReroll
                    ? 'bg-amber-400 text-[#1A1002] border-yellow-200 hover:bg-amber-300 active:scale-[0.98] cursor-pointer'
                    : 'bg-slate-800/70 text-slate-500 border-slate-700 cursor-not-allowed'
              }`}
            >
              <span>TROCAR</span>
              {isFree ? (
                <span className="px-2 py-0.5 rounded-md bg-[#052014]/20 text-xs font-black">
                  GRÁTIS
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-num font-black text-xs px-2 py-0.5 rounded-md bg-black/15">
                  <CoinIcon className="w-3.5 h-3.5" />
                  {rerollCost.toLocaleString('pt-BR')} {rerollCost === 1 ? 'moeda' : 'moedas'}
                </span>
              )}
            </button>

            <div className="w-full text-center text-[11px] font-num font-semibold text-slate-400 flex items-center justify-center gap-1.5">
              <span>Suas moedas:</span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <CoinIcon className="w-3.5 h-3.5" />
                {hud.totalCoins.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ShopOverlayProps {
  hud: HudSnapshot;
  onBuy: (id: ShopUpgradeId, count?: number) => void;
  onClose: () => void;
}

export function ShopOverlay({ hud, onBuy, onClose }: ShopOverlayProps) {
  const [buyMult, setBuyMult] = useState<1 | 5 | 10 | 25>(1);

  return (
    <div className="absolute inset-0 bg-[#030712]/84 flex items-center justify-center p-3 sm:p-6">
      <div className="animate-modal-enter w-full max-w-4xl max-h-[92dvh] rounded-xl bg-[#071020]/96 border border-amber-300/35 p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3.5 shrink-0 flex-wrap">
          <div>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              Hangar de Melhorias
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              7 bônus permanentes salvos automaticamente (até Nv. 345)
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-800 rounded-lg p-1">
              {([1, 5, 10, 25] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setBuyMult(m)}
                  className={`px-2.5 py-1 rounded-md font-num text-xs font-bold transition-colors cursor-pointer ${
                    buyMult === m
                      ? 'bg-amber-400 text-[#1A1002]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  ×{m}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-lg sm:text-xl font-num font-bold text-amber-300">
              <CoinIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              <span>{hud.totalCoins}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 overflow-y-auto pr-1">
          {SHOP_UPGRADES.map((def) => {
            const level = hud.shopLevels[def.id];
            const isMax = level >= def.maxLevel;
            const bulk = getShopBulkCost(def, level, buyMult);
            const canAfford = hud.totalCoins >= bulk.totalCost && bulk.count > 0 && !isMax;
            const pct = Math.min(100, Math.round((level / def.maxLevel) * 100));

            return (
              <div
                key={def.id}
                className="flex flex-col justify-between gap-3 p-3.5 sm:p-4 rounded-lg bg-[#0A172C] border border-slate-800"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border"
                    style={{
                      color: def.color,
                      backgroundColor: `${def.color}16`,
                      borderColor: `${def.color}55`,
                    }}
                  >
                    <ShopIcon id={def.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-display font-bold text-base sm:text-lg text-white leading-tight">
                        {def.name}
                      </span>
                      <span className="font-num text-xs font-semibold" style={{ color: def.color }}>
                        {def.perLevelLabel(level)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-snug">
                      {def.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 h-2 bg-slate-900 rounded-sm overflow-hidden border border-slate-800">
                        <div
                          className="h-full transition-[width] duration-150"
                          style={{ width: `${pct}%`, backgroundColor: def.color }}
                        />
                      </div>
                      <span className="font-num text-[11px] text-slate-400 shrink-0">
                        Nv.{level}/{def.maxLevel}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onBuy(def.id, buyMult)}
                  disabled={!canAfford}
                  className={`min-h-[42px] w-full px-4 py-2 rounded-lg font-display font-bold text-sm flex items-center justify-center gap-1.5 transition-all ${
                    isMax
                      ? 'bg-slate-800/80 text-slate-400 border border-slate-700 cursor-default'
                      : canAfford
                        ? 'bg-amber-400 text-[#1A1002] hover:bg-amber-300 active:scale-[0.98] cursor-pointer'
                        : 'bg-slate-800/60 text-slate-500 border border-slate-800 cursor-not-allowed'
                  }`}
                >
                  {isMax ? (
                    <span>MÁXIMO (NV.345)</span>
                  ) : (
                    <>
                      <CoinIcon className="w-4 h-4" />
                      <span className="font-num">{bulk.totalCost}</span>
                      {bulk.count > 1 && (
                        <span className="text-[11px] font-num opacity-85 ml-1">
                          (+{bulk.count} Nv.)
                        </span>
                      )}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-3 pt-1 shrink-0 border-t border-slate-800/80">
          <button
            onClick={onClose}
            className="min-h-[44px] px-7 py-2 rounded-lg bg-cyan-400 text-[#04101B] font-display font-extrabold text-base hover:bg-cyan-300 transition-colors cursor-pointer"
          >
            VOLTAR
          </button>
        </div>
      </div>
    </div>
  );
}

interface PauseOverlayProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

export function PauseOverlay({ hud, onResume, onRestart, onQuit }: PauseOverlayProps) {
  return (
    <div className="absolute inset-0 bg-[#030712]/78 flex items-center justify-center p-4">
      <div className="animate-modal-enter w-full max-w-sm rounded-xl bg-[#071020]/96 border border-cyan-400/35 p-6 flex flex-col items-center gap-5 text-center">
        <div>
          <h2 className="font-display font-extrabold text-3xl text-white">PAUSADO</h2>
          <p className="text-sm text-slate-400 font-num mt-1">
            Onda {hud.wave} · {formatTime(hud.time)} · {hud.kills} abates · Nv.{hud.level}
          </p>
          <p className="text-[11px] font-display font-bold text-emerald-300 mt-1">
            Progresso salvo automaticamente neste dispositivo
          </p>
        </div>

        <div className="flex flex-col gap-2.5 w-full">
          <button
            onClick={onResume}
            className="min-h-[48px] w-full rounded-lg bg-cyan-400 text-[#04101B] font-display font-extrabold text-lg hover:bg-cyan-300 transition-colors cursor-pointer"
          >
            CONTINUAR
          </button>
          <button
            onClick={onRestart}
            className="min-h-[46px] w-full rounded-lg bg-[#0D1A30] border border-slate-700 text-slate-100 font-display font-bold text-base hover:border-cyan-400/60 transition-colors cursor-pointer"
          >
            REINICIAR
          </button>
          <button
            onClick={onQuit}
            className="min-h-[44px] w-full rounded-lg text-slate-400 hover:text-white font-display font-semibold text-sm transition-colors cursor-pointer"
          >
            MENU INICIAL
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameOverOverlayProps {
  hud: HudSnapshot;
  onRetry: () => void;
  onOpenShop: () => void;
  onOpenRank: () => void;
  onMenu: () => void;
}

export function GameOverOverlay({ hud, onRetry, onOpenShop, onOpenRank, onMenu }: GameOverOverlayProps) {
  return (
    <div className="absolute inset-0 bg-[#04060E]/82 flex items-center justify-center p-4">
      <div className="animate-modal-enter w-full max-w-md rounded-xl bg-[#071020]/96 border border-rose-500/45 p-6 sm:p-7 flex flex-col items-center gap-5 text-center">
        <div>
          {hud.newRecord && (
            <p className="text-xs font-display font-extrabold tracking-[0.22em] text-amber-300 mb-1">
              NOVO RECORDE DE TEMPO
            </p>
          )}
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">
            FIM DE JOGO
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Recorde atual: <span className="font-num text-cyan-300">{formatTime(hud.bestTime)}</span>
          </p>
        </div>

        {/* Clean metric summary grid */}
        <div className="grid grid-cols-3 gap-2.5 w-full">
          <div className="rounded-lg bg-[#0A172C] border border-slate-800 py-3 px-2">
            <div className="text-[11px] text-slate-400">Tempo</div>
            <div className="font-num font-bold text-lg sm:text-xl text-white mt-0.5">
              {formatTime(hud.time)}
            </div>
          </div>
          <div className="rounded-lg bg-[#0A172C] border border-slate-800 py-3 px-2">
            <div className="text-[11px] text-slate-400">Abates</div>
            <div className="font-num font-bold text-lg sm:text-xl text-rose-300 mt-0.5">
              {hud.kills}
            </div>
          </div>
          <div className="rounded-lg bg-[#0A172C] border border-slate-800 py-3 px-2">
            <div className="text-[11px] text-slate-400">Moedas</div>
            <div className="font-num font-bold text-lg sm:text-xl text-amber-300 mt-0.5">
              +{hud.runCoins}
            </div>
          </div>
        </div>

        {(hud.bossesDefeated > 0 || hud.isEvolved) && (
          <div className="text-xs text-slate-300 flex items-center gap-2">
            {hud.bossesDefeated > 0 && (
              <span>{hud.bossesDefeated} {hud.bossesDefeated === 1 ? 'chefe derrotado' : 'chefes derrotados'}</span>
            )}
            {hud.bossesDefeated > 0 && hud.isEvolved && <span className="text-slate-600">·</span>}
            {hud.isEvolved && (
              <span className="text-amber-300 font-semibold">Tempestade de Plasma ativa</span>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2.5 w-full">
          <button
            onClick={onRetry}
            className="min-h-[52px] w-full rounded-lg bg-cyan-400 text-[#04101B] font-display font-extrabold text-lg tracking-wider hover:bg-cyan-300 active:scale-[0.98] transition-all cursor-pointer shadow-[0_0_24px_rgba(34,211,238,0.35)]"
          >
            JOGAR NOVAMENTE
          </button>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={onOpenShop}
              className="min-h-[46px] rounded-lg bg-[#0D1A30] border border-amber-300/45 text-amber-200 font-display font-bold text-xs sm:text-sm hover:border-amber-300 transition-colors cursor-pointer flex items-center justify-center gap-1"
            >
              <CoinIcon className="w-4 h-4" />
              <span>LOJA</span>
            </button>
            <button
              onClick={onOpenRank}
              className="min-h-[46px] rounded-lg bg-[#141132] border border-purple-400/50 text-purple-200 font-display font-bold text-xs sm:text-sm hover:border-purple-300 transition-colors cursor-pointer flex items-center justify-center gap-1"
            >
              <TrophyIcon className="w-4 h-4 text-amber-300" />
              <span>RANK</span>
            </button>
            <button
              onClick={onMenu}
              className="min-h-[46px] rounded-lg bg-[#0D1A30] border border-slate-700 text-slate-200 font-display font-bold text-xs sm:text-sm hover:border-slate-500 transition-colors cursor-pointer"
            >
              MENU
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
