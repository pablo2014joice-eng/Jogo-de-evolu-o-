import { Component, ErrorInfo, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import { LeaderboardOverlay } from './components/LeaderboardOverlay';
import {
  GameOverOverlay,
  GameHud,
  LevelUpOverlay,
  PauseOverlay,
  ShopOverlay,
  TitleOverlay,
} from './components/Overlays';
import { resolveGoogleRedirect, subscribeToAuth, syncLeaderboardEntry } from './firebase';
import { NeonSwarmEngine } from './game/engine';
import { HudSnapshot } from './game/types';

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('AppErrorBoundary caught error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <main className="w-screen h-[100dvh] bg-[#050A12] text-slate-100 flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="font-display font-extrabold text-2xl text-rose-300">Ops, algo deu errado</h1>
          <p className="text-sm text-slate-400 max-w-md">
            Ocorreu um erro inesperado ao renderizar o jogo ou o ranking. Clique abaixo para recarregar.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 rounded-lg bg-cyan-400 text-[#04101B] font-display font-extrabold cursor-pointer"
          >
            RECARREGAR
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

function NeonSwarmApp() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<NeonSwarmEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [showRank, setShowRank] = useState(false);

  useEffect(() => {
    void resolveGoogleRedirect();
    const unsub = subscribeToAuth((u) => {
      setUser(u);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new NeonSwarmEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const syncPlayTime = useCallback(
    async (customName?: string): Promise<number | null> => {
      const eng = engineRef.current;
      if (!eng || !user) return null;
      const stats = eng.getRankStats();
      const savedName = (() => {
        try {
          return window.localStorage.getItem('neon_swarm_pilot_name') || undefined;
        } catch {
          return undefined;
        }
      })();
      const res = await syncLeaderboardEntry({
        displayName: customName || savedName || user.displayName || undefined,
        totalPlayTime: stats.totalPlayTime,
        totalCoins: stats.totalCoins,
        bestRunTime: stats.bestRunTime,
        bestWave: stats.bestWave,
      });
      if (res) {
        eng.mergeCloudPlayTime(res.syncedPlayTime, res.syncedCoins);
        return res.syncedPlayTime;
      }
      return null;
    },
    [user]
  );

  // Periodic background playtime sync (every 45s while playing and signed in — quota-safe)
  const phase = hud?.phase;
  useEffect(() => {
    if (!user || phase !== 'playing') return;
    const timer = window.setInterval(() => {
      void syncPlayTime().catch(() => {
        // Ignore transient sync failures during active play
      });
    }, 45000);
    return () => window.clearInterval(timer);
  }, [user, phase, syncPlayTime]);

  // Sync automatically on gameover
  useEffect(() => {
    if (!user || phase !== 'gameover') return;
    void syncPlayTime().catch(() => {
      // Ignore transient sync errors
    });
  }, [user, phase, syncPlayTime]);

  const rankStats = engineRef.current?.getRankStats() ?? {
    totalPlayTime: Math.floor(hud?.totalPlayTime ?? 0),
    totalCoins: Math.floor(hud?.totalCoinsEarned ?? hud?.totalCoins ?? 0),
    bestRunTime: Math.floor(hud?.bestTime ?? 0),
    bestWave: Math.max(1, hud?.wave ?? 1),
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#050A12]">
      {/* Isolated full-viewport Canvas */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none cursor-crosshair"
        aria-label="Arena de combate Neon Swarm"
      />

      {hud && hud.phase === 'title' && !showRank && (
        <TitleOverlay
          hud={hud}
          onPlay={() => engineRef.current?.startGame()}
          onContinue={() => engineRef.current?.continueSavedRun()}
          onOpenShop={() => engineRef.current?.openShop('title')}
          onOpenRank={() => setShowRank(true)}
          onToggleMute={() => engineRef.current?.toggleMute()}
        />
      )}

      {hud && (hud.phase === 'playing' || hud.phase === 'levelup' || hud.phase === 'paused') && (
        <GameHud
          hud={hud}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onTogglePause={() => engineRef.current?.togglePause()}
          onActivateOverdrive={() => engineRef.current?.activateOverdrive()}
        />
      )}

      {hud && hud.phase === 'levelup' && (
        <LevelUpOverlay
          hud={hud}
          onSelect={(id) => engineRef.current?.selectUpgrade(id)}
          onSkip={() => engineRef.current?.skipUpgrade()}
          onReroll={() => engineRef.current?.rerollUpgrades()}
          onCloseBonus={() => engineRef.current?.closeBonusCoinModal()}
        />
      )}

      {hud && hud.phase === 'paused' && (
        <PauseOverlay
          hud={hud}
          onResume={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.startGame()}
          onQuit={() => engineRef.current?.returnToTitle()}
        />
      )}

      {hud && hud.phase === 'shop' && (
        <ShopOverlay
          hud={hud}
          onBuy={(id, count) => engineRef.current?.buyShopUpgrade(id, count)}
          onClose={() => engineRef.current?.closeShop()}
        />
      )}

      {hud && hud.phase === 'gameover' && !showRank && (
        <GameOverOverlay
          hud={hud}
          onRetry={() => engineRef.current?.startGame()}
          onOpenShop={() => engineRef.current?.openShop('gameover')}
          onOpenRank={() => setShowRank(true)}
          onMenu={() => engineRef.current?.returnToTitle()}
        />
      )}

      {showRank && (
        <LeaderboardOverlay
          user={user}
          totalPlayTime={rankStats.totalPlayTime}
          totalCoins={rankStats.totalCoins}
          bestRunTime={rankStats.bestRunTime}
          bestWave={rankStats.bestWave}
          onSyncPlayTime={syncPlayTime}
          onClose={() => setShowRank(false)}
        />
      )}
    </main>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <NeonSwarmApp />
    </AppErrorBoundary>
  );
}
