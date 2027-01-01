import {
  BlackHoleEntity,
  BladeEntity,
  BulletEntity,
  ChainArc,
  EnemyEntity,
  EnemyHazardWell,
  FloatingText,
  GridRipple,
  HealTether,
  JoystickState,
  LaserBeam,
  LightningPillar,
  LootCrate,
  MeteorStrike,
  MissileEntity,
  Particle,
  PickupEntity,
  PlayerState,
  Shockwave,
  TelegraphZone,
  TurretEntity,
} from './types';

export interface RenderContextState {
  width: number;
  height: number;
  arenaSize: number;
  camX: number;
  camY: number;
  shakeX: number;
  shakeY: number;
  time: number;
  ambientTime: number;
  player: PlayerState;
  enemies: EnemyEntity[];
  bullets: BulletEntity[];
  missiles: MissileEntity[];
  blades: BladeEntity[];
  turrets: TurretEntity[];
  pillars: LightningPillar[];
  blackHoles: BlackHoleEntity[];
  healTethers: HealTether[];
  crates: LootCrate[];
  hazardWells: EnemyHazardWell[];
  meteors: MeteorStrike[];
  pickups: PickupEntity[];
  telegraphs: TelegraphZone[];
  chains: ChainArc[];
  lasers: LaserBeam[];
  particles: Particle[];
  shockwaves: Shockwave[];
  floatingTexts: FloatingText[];
  ripples: GridRipple[];
  joystick: JoystickState;
  isTitle: boolean;
  hitVignette: number;
  waveAccentColor: string;
  overdriveActive: boolean;
}

const GRID_STEP = 64;

export function renderGame(ctx: CanvasRenderingContext2D, s: RenderContextState): void {
  const { width, height, arenaSize, camX, camY, shakeX, shakeY } = s;

  // Base deep abyssal slate-navy fill
  ctx.save();
  ctx.fillStyle = '#050A13';
  ctx.fillRect(0, 0, width, height);

  // World camera transform
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  ctx.translate(halfW - camX + shakeX, halfH - camY + shakeY);

  // 1. Subtle parallax background stars/nodes (deeper plane)
  drawStarfield(ctx, camX, camY, halfW, halfH, s.ambientTime);

  // 2. Dynamic reactive neon arena grid & floor (tinted subtly by active wave ability)
  drawArenaGrid(ctx, camX, camY, halfW, halfH, arenaSize, s.ambientTime, s.ripples, s.waveAccentColor);

  // 3. Containment walls & glowing boundary border
  drawArenaBorder(ctx, arenaSize, s.ambientTime, s.waveAccentColor);

  // 4. Red telegraphed danger zones on the floor (Boss attacks)
  drawTelegraphs(ctx, s.telegraphs, s.ambientTime);

  // 4b. Active gravity Black Holes & Enemy Hazard Wells (gravity/tesla/prismBeacon)
  drawBlackHoles(ctx, s.blackHoles, s.ambientTime);
  drawHazardWells(ctx, s.hazardWells, s.ambientTime);

  // 5. Shockwaves on the ground
  drawShockwaves(ctx, s.shockwaves);

  // 6. Tiered Pickups & Destructible Golden Loot Crates
  drawLootCrates(ctx, s.crates, s.ambientTime);
  drawPickups(ctx, s.pickups, s.player, s.ambientTime, camX, camY, halfW, halfH);

  // 7. Player trail & deployed holographic plasma turrets
  drawPlayerTrail(ctx, s.player);
  drawTurrets(ctx, s.turrets, s.ambientTime);

  // 7b. Medic healing tethers between allies
  drawHealTethers(ctx, s.healTethers);

  // 8. Enemies (16 distinct cyber robot archetypes + 5 bespoke bosses)
  drawEnemies(ctx, s.enemies, s.ambientTime, camX, camY, halfW, halfH);

  // 9. Orbital Plasma Orbs, Outer Buzzsaws & Autonomous Escort Wing-Drones
  drawOrbitals(ctx, s.player, s.ambientTime);
  drawSawBlades(ctx, s.player, s.ambientTime);
  drawEscortDrones(ctx, s.player, s.ambientTime);

  // 10. Player Combat Drone + Reactive Shield charges + Overdrive Aura
  drawPlayerDrone(ctx, s.player, s.ambientTime, s.overdriveActive);

  // 10b. Boomerang Energy Blades & Homing Missiles
  drawBlades(ctx, s.blades, s.ambientTime);
  drawMissiles(ctx, s.missiles, s.ambientTime);

  // 11. Plasma Storm continuous laser beams, Orbital Lightning Pillars & Falling Meteors
  drawLasers(ctx, s.lasers, s.ambientTime);
  drawLightningPillars(ctx, s.pillars, s.ambientTime);
  drawMeteors(ctx, s.meteors, s.ambientTime);

  // 12. Bullets with luminous trails
  drawBullets(ctx, s.bullets, camX, camY, halfW, halfH);

  // 13. Chain lightning arcs
  drawChainArcs(ctx, s.chains);

  // 14. Explosion particles (additive blend for punchy glow)
  drawParticles(ctx, s.particles);

  // 15. Floating damage numbers
  drawFloatingTexts(ctx, s.floatingTexts);

  ctx.restore();

  // Screen-space atmospheric vignette & damage edge flash
  drawScreenVignette(ctx, width, height, s.hitVignette, s.player.evolved, s.ambientTime, s.waveAccentColor);

  // Off-screen indicators for Boss & Golden Chest (only during gameplay)
  if (!s.isTitle) {
    drawOffscreenIndicators(ctx, s);
  }

  // Smooth virtual joystick (touch / mouse drag)
  if (s.joystick.active && !s.isTitle) {
    drawJoystick(ctx, s.joystick);
  }
}

function drawStarfield(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  halfW: number,
  halfH: number,
  t: number
): void {
  const cell = 240;
  const px = camX * 0.65;
  const py = camY * 0.65;
  const minX = Math.floor((px - halfW - cell) / cell) * cell;
  const maxX = Math.ceil((px + halfW + cell) / cell) * cell;
  const minY = Math.floor((py - halfH - cell) / cell) * cell;
  const maxY = Math.ceil((py + halfH + cell) / cell) * cell;

  ctx.save();
  for (let gx = minX; gx <= maxX; gx += cell) {
    for (let gy = minY; gy <= maxY; gy += cell) {
      const seed = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
      const fx = seed - Math.floor(seed);
      const fy = Math.sin(seed * 1.37) * 0.5 + 0.5;
      const sx = gx + fx * cell + (camX - px);
      const sy = gy + fy * cell + (camY - py);
      const pulse = 0.25 + 0.2 * Math.sin(t * 1.6 + fx * 20);
      ctx.fillStyle = fx > 0.5 ? `rgba(56,189,248,${pulse * 0.45})` : `rgba(148,163,184,${pulse * 0.35})`;
      const r = fx > 0.8 ? 2.2 : 1.3;
      ctx.fillRect(sx - r * 0.5, sy - r * 0.5, r, r);
    }
  }
  ctx.restore();
}

function drawArenaGrid(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  halfW: number,
  halfH: number,
  arenaSize: number,
  t: number,
  ripples: GridRipple[],
  waveAccent: string
): void {
  const halfArena = arenaSize * 0.5;
  const viewLeft = Math.max(-halfArena, camX - halfW - GRID_STEP);
  const viewRight = Math.min(halfArena, camX + halfW + GRID_STEP);
  const viewTop = Math.max(-halfArena, camY - halfH - GRID_STEP);
  const viewBottom = Math.min(halfArena, camY + halfH + GRID_STEP);

  // Rich brushed-metal sci-fi arena deck
  ctx.fillStyle = '#050D1A';
  ctx.fillRect(viewLeft, viewTop, Math.max(0, viewRight - viewLeft), Math.max(0, viewBottom - viewTop));

  const startX = Math.floor(viewLeft / GRID_STEP) * GRID_STEP;
  const endX = Math.ceil(viewRight / GRID_STEP) * GRID_STEP;
  const startY = Math.floor(viewTop / GRID_STEP) * GRID_STEP;
  const endY = Math.ceil(viewBottom / GRID_STEP) * GRID_STEP;

  // Alternating recessed floor armor plates with subtle corner bevels
  for (let x = startX; x < endX; x += GRID_STEP * 2) {
    for (let y = startY; y < endY; y += GRID_STEP * 2) {
      if (x < -halfArena || y < -halfArena || x >= halfArena || y >= halfArena) continue;
      ctx.fillStyle = 'rgba(14, 30, 54, 0.34)';
      ctx.fillRect(x + 2, y + 2, GRID_STEP - 4, GRID_STEP - 4);
      ctx.fillStyle = 'rgba(22, 48, 82, 0.16)';
      ctx.fillRect(x + 4, y + 4, GRID_STEP - 8, 2);
      ctx.fillStyle = 'rgba(10, 22, 42, 0.32)';
      ctx.fillRect(x + GRID_STEP + 3, y + GRID_STEP + 3, GRID_STEP - 6, GRID_STEP - 6);
    }
  }

  // Minor grid lines
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(30, 64, 108, 0.32)';
  ctx.beginPath();
  for (let x = startX; x <= endX; x += GRID_STEP) {
    if (x < -halfArena || x > halfArena) continue;
    ctx.moveTo(x, Math.max(-halfArena, viewTop));
    ctx.lineTo(x, Math.min(halfArena, viewBottom));
  }
  for (let y = startY; y <= endY; y += GRID_STEP) {
    if (y < -halfArena || y > halfArena) continue;
    ctx.moveTo(Math.max(-halfArena, viewLeft), y);
    ctx.lineTo(Math.min(halfArena, viewRight), y);
  }
  ctx.stroke();

  // Major sector conduit lines + traveling energy data pulses
  const major = GRID_STEP * 4;
  const majStartX = Math.floor(viewLeft / major) * major;
  const majStartY = Math.floor(viewTop / major) * major;
  const shimmer = 0.28 + 0.1 * Math.sin(t * 1.9);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = hexWithAlpha(waveAccent, shimmer * 0.62);
  ctx.beginPath();
  for (let x = majStartX; x <= endX; x += major) {
    if (x < -halfArena || x > halfArena) continue;
    ctx.moveTo(x, Math.max(-halfArena, viewTop));
    ctx.lineTo(x, Math.min(halfArena, viewBottom));
  }
  for (let y = majStartY; y <= endY; y += major) {
    if (y < -halfArena || y > halfArena) continue;
    ctx.moveTo(Math.max(-halfArena, viewLeft), y);
    ctx.lineTo(Math.min(halfArena, viewRight), y);
  }
  ctx.stroke();

  // Animated light pulses gliding along major power conduits
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pulsePos = ((t * 165) % major);
  ctx.fillStyle = hexWithAlpha(waveAccent, 0.42);
  for (let x = majStartX; x <= endX; x += major) {
    if (x < -halfArena || x > halfArena) continue;
    for (let y = majStartY; y <= endY; y += major) {
      if (y < -halfArena || y > halfArena) continue;
      if (y + pulsePos <= halfArena) {
        ctx.fillRect(x - 1.5, y + pulsePos, 3, 18);
      }
      if (x + pulsePos <= halfArena) {
        ctx.fillRect(x + pulsePos, y - 1.5, 18, 3);
      }
    }
  }
  ctx.restore();

  // Major sector intersection hex nodes & subtle coordinates
  ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  for (let x = majStartX; x <= endX; x += major) {
    if (x < -halfArena || x > halfArena) continue;
    for (let y = majStartY; y <= endY; y += major) {
      if (y < -halfArena || y > halfArena) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(7, 17, 34, 0.9)';
      ctx.strokeStyle = hexWithAlpha(waveAccent, shimmer * 0.85);
      ctx.lineWidth = 1.4;
      drawPolygon(ctx, 6, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hexWithAlpha(waveAccent, shimmer * 0.95);
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const col = Math.round((x + halfArena) / major);
      const row = Math.round((y + halfArena) / major);
      if (col < 10 && row < 10 && (x < halfArena - 40) && (y < halfArena - 40)) {
        ctx.fillStyle = hexWithAlpha(waveAccent, 0.16);
        ctx.fillText(`S-${String.fromCharCode(65 + Math.min(25, col))}${row + 1}`, x + 14, y + 12);
      }
    }
  }

  // Cardinal highway power lanes pointing to the Central Cyber Reactor
  ctx.save();
  ctx.strokeStyle = hexWithAlpha(waveAccent, 0.14);
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(-halfArena, 0);
  ctx.lineTo(halfArena, 0);
  ctx.moveTo(0, -halfArena);
  ctx.lineTo(0, halfArena);
  ctx.stroke();
  ctx.strokeStyle = hexWithAlpha(waveAccent, 0.25);
  ctx.lineWidth = 2;
  ctx.setLineDash([18, 22]);
  ctx.lineDashOffset = -t * 40;
  ctx.beginPath();
  ctx.moveTo(-halfArena, 0);
  ctx.lineTo(halfArena, 0);
  ctx.moveTo(0, -halfArena);
  ctx.lineTo(0, halfArena);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Central Cyber Reactor Core landmark at (0,0)
  const centerDist = Math.hypot(camX, camY);
  if (centerDist < 1050) {
    ctx.save();
    // Ambient reactor floor glow
    const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, 320);
    grad.addColorStop(0, hexWithAlpha(waveAccent, 0.18));
    grad.addColorStop(0.55, hexWithAlpha(waveAccent, 0.05));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 320, 0, Math.PI * 2);
    ctx.fill();

    // Outer dashed orbital ring
    ctx.strokeStyle = hexWithAlpha(waveAccent, 0.2);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([18, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, 320, t * 0.09, t * 0.09 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating turbine ring
    ctx.save();
    ctx.rotate(-t * 0.22);
    ctx.strokeStyle = hexWithAlpha(waveAccent, 0.28);
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a0 = (i * Math.PI * 2) / 6 + 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, 170, a0, a0 + 0.65);
      ctx.stroke();
    }
    ctx.restore();

    // Inner hex core emblem
    ctx.strokeStyle = hexWithAlpha(waveAccent, 0.34);
    ctx.lineWidth = 2.2;
    drawPolygon(ctx, 6, 86);
    ctx.stroke();
    ctx.fillStyle = hexWithAlpha(waveAccent, 0.1 + 0.04 * Math.sin(t * 3));
    drawPolygon(ctx, 6, 56);
    ctx.fill();
    ctx.restore();
  }

  // Reactive grid ripples from explosions, boss slams, level-ups
  if (ripples.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const r of ripples) {
      const alpha = (r.life / r.maxLife) * 0.5;
      if (alpha <= 0.01) continue;
      const cellMinX = Math.floor((r.x - r.radius - GRID_STEP) / GRID_STEP) * GRID_STEP;
      const cellMaxX = Math.ceil((r.x + r.radius + GRID_STEP) / GRID_STEP) * GRID_STEP;
      const cellMinY = Math.floor((r.y - r.radius - GRID_STEP) / GRID_STEP) * GRID_STEP;
      const cellMaxY = Math.ceil((r.y + r.radius + GRID_STEP) / GRID_STEP) * GRID_STEP;

      ctx.strokeStyle = hexWithAlpha(r.color, alpha);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let gx = cellMinX; gx <= cellMaxX; gx += GRID_STEP) {
        for (let gy = cellMinY; gy <= cellMaxY; gy += GRID_STEP) {
          if (Math.abs(gx) > halfArena || Math.abs(gy) > halfArena) continue;
          const dist = Math.hypot(gx - r.x, gy - r.y);
          if (Math.abs(dist - r.radius) < 56) {
            ctx.moveTo(gx - 12, gy);
            ctx.lineTo(gx + 12, gy);
            ctx.moveTo(gx, gy - 12);
            ctx.lineTo(gx, gy + 12);
          }
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawArenaBorder(ctx: CanvasRenderingContext2D, arenaSize: number, t: number, waveAccent: string): void {
  const h = arenaSize * 0.5;
  const pulse = 0.7 + 0.25 * Math.sin(t * 2.8);

  ctx.save();
  // Dark fortified outer wall apron
  ctx.strokeStyle = '#091426';
  ctx.lineWidth = 42;
  ctx.strokeRect(-h - 21, -h - 21, arenaSize + 42, arenaSize + 42);

  // Caution diagonal chevrons along perimeter wall
  ctx.strokeStyle = `rgba(244, 63, 94, ${0.22 + 0.1 * pulse})`;
  ctx.lineWidth = 10;
  ctx.setLineDash([18, 22]);
  ctx.lineDashOffset = t * 22;
  ctx.strokeRect(-h - 14, -h - 14, arenaSize + 28, arenaSize + 28);
  ctx.setLineDash([]);

  // Outer crimson energy bleed
  ctx.strokeStyle = `rgba(244, 63, 94, ${pulse * 0.26})`;
  ctx.lineWidth = 18;
  ctx.strokeRect(-h - 6, -h - 6, arenaSize + 12, arenaSize + 12);

  // Inner glowing plasma containment rail
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = hexWithAlpha(waveAccent, pulse * 0.72);
  ctx.lineWidth = 7;
  ctx.strokeRect(-h, -h, arenaSize, arenaSize);

  ctx.strokeStyle = '#F0F9FF';
  ctx.lineWidth = 2;
  ctx.strokeRect(-h, -h, arenaSize, arenaSize);

  // Perimeter emitter pylons
  const step = 300;
  ctx.fillStyle = waveAccent;
  for (let p = -h + step; p < h; p += step) {
    for (const [px, py] of [[p, -h], [p, h], [-h, p], [h, p]]) {
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fortress Corner Beacons
  const corners = [
    [-h, -h],
    [h, -h],
    [h, h],
    [-h, h],
  ];
  for (const [cx, cy] of corners) {
    ctx.strokeStyle = waveAccent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 22 + 5 * Math.sin(t * 4), 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = waveAccent;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTelegraphs(ctx: CanvasRenderingContext2D, telegraphs: TelegraphZone[], t: number): void {
  if (telegraphs.length === 0) return;
  ctx.save();
  for (const z of telegraphs) {
    const progress = Math.min(1, 1 - z.timer / z.duration);
    const pulse = 0.55 + 0.45 * Math.sin(t * 24);
    if (z.kind === 'circle') {
      // Base warning circle
      ctx.fillStyle = `rgba(244, 63, 94, ${0.12 + progress * 0.22})`;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
      ctx.fill();

      // Inner expanding fill showing exact impact moment
      ctx.fillStyle = `rgba(251, 113, 133, ${0.22 + progress * 0.35})`;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.radius * progress, 0, Math.PI * 2);
      ctx.fill();

      // Crisp border
      ctx.strokeStyle = `rgba(255, 70, 100, ${0.7 + pulse * 0.3})`;
      ctx.lineWidth = progress > 0.85 ? 4 : 2.5;
      ctx.setLineDash(progress > 0.82 ? [] : [10, 6]);
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner crosshair target
      ctx.strokeStyle = `rgba(254, 205, 211, ${0.4 + progress * 0.5})`;
      ctx.lineWidth = 1.5;
      const c = 10 + (1 - progress) * 8;
      ctx.beginPath();
      ctx.moveTo(z.x - c, z.y);
      ctx.lineTo(z.x + c, z.y);
      ctx.moveTo(z.x, z.y - c);
      ctx.lineTo(z.x, z.y + c);
      ctx.stroke();
    } else {
      // Line barrage telegraph
      ctx.save();
      ctx.translate(z.x, z.y);
      ctx.rotate(z.angle);
      ctx.fillStyle = `rgba(244, 63, 94, ${0.1 + progress * 0.22})`;
      ctx.fillRect(0, -z.width * 0.5, z.length, z.width);
      ctx.fillStyle = `rgba(251, 113, 133, ${0.18 + progress * 0.38})`;
      ctx.fillRect(0, (-z.width * 0.5) * progress, z.length, z.width * progress);
      ctx.strokeStyle = `rgba(255, 90, 110, ${0.65 + pulse * 0.35})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(0, -z.width * 0.5, z.length, z.width);
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawShockwaves(ctx: CanvasRenderingContext2D, waves: Shockwave[]): void {
  if (waves.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const w of waves) {
    const alpha = Math.max(0, w.life / w.maxLife);
    ctx.strokeStyle = hexWithAlpha(w.color, alpha * 0.78);
    ctx.lineWidth = w.lineWidth * alpha;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPickups(
  ctx: CanvasRenderingContext2D,
  pickups: PickupEntity[],
  player: PlayerState,
  t: number,
  camX: number,
  camY: number,
  halfW: number,
  halfH: number
): void {
  ctx.save();
  for (const p of pickups) {
    if (
      p.x < camX - halfW - 60 ||
      p.x > camX + halfW + 60 ||
      p.y < camY - halfH - 60 ||
      p.y > camY + halfH + 60
    ) {
      continue;
    }

    const bob = Math.sin(t * 4.8 + p.bobPhase) * 2.8;
    const x = p.x;
    const y = p.y + bob;

    // Luminous magnetic energy tether when pulling toward the player drone!
    if (p.magnetized && p.kind !== 'chest') {
      ctx.save();
      ctx.strokeStyle = hexWithAlpha(p.color, 0.34);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(player.x, player.y);
      ctx.stroke();
      ctx.restore();
    }

    if (p.kind === 'xp') {
      const tier = p.tier ?? 1;
      const r = p.radius;

      // Ground contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(x, p.y + r * 1.15, r * 0.72, r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Radiant additive halo
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = hexWithAlpha(p.color, tier === 3 ? 0.35 : 0.24);
      ctx.beginPath();
      ctx.arc(x, y, r * (tier === 3 ? 2.6 : 2.1), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * 2.4 + p.bobPhase) * 0.22);

      // Multi-faceted crystalline shard body
      ctx.fillStyle = p.color;
      ctx.strokeStyle = tier === 3 ? '#FAF5FF' : tier === 2 ? '#ECFEFF' : '#D1FAE5';
      ctx.lineWidth = tier === 3 ? 1.6 : 1.1;
      ctx.beginPath();
      if (tier === 3) {
        // Large 6-point prism star crystal
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI * 0.5;
          const rad = i % 2 === 0 ? r * 1.4 : r * 0.85;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
      } else {
        ctx.moveTo(0, -r * 1.38);
        ctx.lineTo(r * 0.92, -r * 0.15);
        ctx.lineTo(0, r * 1.35);
        ctx.lineTo(-r * 0.92, -r * 0.15);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Left bright facet bevel (gives genuine 3D gem depth!)
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.32);
      ctx.lineTo(-r * 0.86, -r * 0.14);
      ctx.lineTo(0, r * 0.18);
      ctx.closePath();
      ctx.fill();

      // Sparkling bright core
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.52);
      ctx.lineTo(r * 0.34, 0);
      ctx.lineTo(0, r * 0.52);
      ctx.lineTo(-r * 0.34, 0);
      ctx.closePath();
      ctx.fill();

      if (tier === 3) {
        ctx.strokeStyle = hexWithAlpha(p.color, 0.72);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.65, t * 3 + p.bobPhase, t * 3 + p.bobPhase + Math.PI * 0.9);
        ctx.stroke();
      }
      ctx.restore();
    } else if (p.kind === 'coin') {
      const tier = p.tier ?? 1;
      const spinScale = Math.max(0.32, 0.52 + 0.48 * Math.abs(Math.cos(t * (tier === 3 ? 4.2 : 5.4) + p.bobPhase)));

      // Soft coin aura glow
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle =
        tier === 3
          ? 'rgba(253, 224, 71, 0.36)'
          : tier === 2
            ? 'rgba(251, 113, 133, 0.30)'
            : 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(x, y, p.radius * (tier === 3 ? 2.6 : 2.15), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);

      if (tier === 3) {
        // Tier 3: Radiant Golden Diamond Ingot / Barra de Ouro!
        ctx.rotate(Math.sin(t * 2.5 + p.bobPhase) * 0.16);
        ctx.fillStyle = '#F59E0B';
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 2;
        drawPolygon(ctx, 6, p.radius * 1.2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FEF08A';
        drawPolygon(ctx, 6, p.radius * 0.65);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        const sx = Math.cos(t * 5 + p.bobPhase) * p.radius * 0.9;
        const sy = Math.sin(t * 5 + p.bobPhase) * p.radius * 0.9;
        ctx.fillRect(sx - 1, sy - 4, 2, 8);
        ctx.fillRect(sx - 4, sy - 1, 8, 2);
      } else if (tier === 2) {
        // Tier 2: Ruby-Gold Octagonal Medallion
        ctx.scale(spinScale, 1);
        ctx.fillStyle = '#E11D48';
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2.2;
        drawPolygon(ctx, 8, p.radius * 1.08);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FDE047';
        drawPolygon(ctx, 4, p.radius * 0.48);
        ctx.fill();
      } else {
        // Tier 1: Spinning Embossed Gold Coin
        ctx.scale(spinScale, 1);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 1;
        drawPolygon(ctx, 6, p.radius * 0.62);
        ctx.stroke();

        ctx.fillStyle = '#FFFBEB';
        ctx.beginPath();
        ctx.arc(-p.radius * 0.2, -p.radius * 0.2, p.radius * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (p.kind === 'heal') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(52, 211, 153, 0.3)';
      ctx.beginPath();
      ctx.arc(x, y, p.radius * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#065F46';
      ctx.strokeStyle = '#6EE7B7';
      ctx.lineWidth = 2;
      drawPolygon(ctx, 6, p.radius * 1.15);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(-2.1, -5.8, 4.2, 11.6);
      ctx.fillRect(-5.8, -2.1, 11.6, 4.2);
      ctx.restore();
    } else if (p.kind === 'chest') {
      // Vertical golden sky beacon
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createLinearGradient(x, y - 190, x, y + 12);
      grad.addColorStop(0, 'rgba(250, 204, 21, 0)');
      grad.addColorStop(1, 'rgba(250, 204, 21, 0.38)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 24, y - 190, 48, 202);

      // Pulsing rings
      const pr = 25 + 9 * Math.sin(t * 6);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(x, y, pr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Golden Cyber Vault Chest
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#5B2809';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      roundRect(ctx, -19, -14, 38, 28, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(-17, -4, 34, 6);

      // Glowing diamond lock
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(0, -6.5);
      ctx.lineTo(6, 0);
      ctx.lineTo(0, 6.5);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();

      // Orbiting sparkle stars
      for (let i = 0; i < 2; i++) {
        const a = t * 3.8 + i * Math.PI;
        const sx = Math.cos(a) * 22;
        const sy = Math.sin(a) * 14 - 7;
        ctx.fillStyle = '#FEF9C3';
        ctx.fillRect(sx - 1.5, sy - 5, 3, 10);
        ctx.fillRect(sx - 5, sy - 1.5, 10, 3);
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawPlayerTrail(ctx: CanvasRenderingContext2D, player: PlayerState): void {
  if (player.trail.length < 2) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < player.trail.length; i++) {
    const pt = player.trail[i];
    const alpha = (pt.life / 0.25) * 0.28;
    const rad = player.radius * (0.45 + (pt.life / 0.25) * 0.4);
    ctx.fillStyle = player.evolved
      ? `rgba(232, 121, 249, ${alpha})`
      : `rgba(34, 211, 238, ${alpha})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlayerDrone(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  t: number,
  overdriveActive = false
): void {
  ctx.save();
  ctx.translate(player.x, player.y);

  // Subtle magnet field ring when upgraded
  if (player.upgrades.magnet > 0) {
    const mRad = 115 * (1 + player.upgrades.magnet * 0.45);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.09)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, mRad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Ground contact shadow beneath drone
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 11, player.radius * 1.15, player.radius * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft volumetric aura glow beneath drone
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const auraColor = overdriveActive
    ? 'rgba(250, 204, 21, 0.42)'
    : player.evolved
      ? 'rgba(250, 204, 21, 0.28)'
      : 'rgba(34, 211, 238, 0.24)';
  ctx.fillStyle = auraColor;
  ctx.beginPath();
  ctx.arc(0, 0, player.radius * (overdriveActive ? 3.5 : player.evolved ? 2.7 : 2.2), 0, Math.PI * 2);
  ctx.fill();

  if (overdriveActive) {
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, player.radius * (2.15 + Math.sin(t * 16) * 0.2), 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    drawPolygon(ctx, 6, player.radius * 2.45);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle rotating tactical halo ring around chassis
  ctx.save();
  ctx.rotate(t * (overdriveActive ? 3.4 : 0.9));
  ctx.strokeStyle = overdriveActive
    ? 'rgba(253, 224, 71, 0.72)'
    : player.evolved
      ? 'rgba(250, 204, 21, 0.35)'
      : 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = overdriveActive ? 2.2 : 1.2;
  ctx.setLineDash([7, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, player.radius + (overdriveActive ? 15 : 11), 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Blink gently during invulnerability frames
  if (player.invulnTimer > 0 && !overdriveActive && Math.floor(t * 20) % 2 === 0) {
    ctx.globalAlpha = 0.62;
  }

  const recoilShift = -player.recoil * 5.2;
  const speedMag = Math.hypot(player.vx, player.vy);
  const thrust = 12 + Math.min(20, speedMag * 0.055) + Math.sin(t * 48) * 3.8;

  const isHit = player.hitFlash > 0;
  const hullDark = isHit ? '#FFFFFF' : '#091324';
  const hullMid = isHit ? '#FFFFFF' : '#182C4C';
  const primary = isHit ? '#FFFFFF' : player.evolved ? '#FACC15' : '#22D3EE';
  const accent = isHit ? '#FFFFFF' : player.evolved ? '#E879F9' : '#38BDF8';
  const hotCore = isHit ? '#FFFFFF' : player.evolved ? '#FEF08A' : '#ECFEFF';

  ctx.save();
  ctx.rotate(player.aimAngle);

  // 0. Evolved Tempestade de Plasma glowing energy wings
  if (player.evolved && !isHit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const side of [-1, 1]) {
      const flap = Math.sin(t * 8) * 2.5;
      ctx.fillStyle = 'rgba(232, 121, 249, 0.34)';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, side * 14);
      ctx.lineTo(-10, side * (30 + flap));
      ctx.lineTo(-22, side * (22 + flap * 0.6));
      ctx.lineTo(-14, side * 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 1. Dynamic tri-layer ion thruster plumes (twin outer + central booster)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const drawFlame = (fy: number, len: number, width: number) => {
    ctx.fillStyle = player.evolved ? 'rgba(232,121,249,0.55)' : 'rgba(56,189,248,0.5)';
    ctx.beginPath();
    ctx.moveTo(-13, fy - width);
    ctx.lineTo(-13 - len * 1.15, fy);
    ctx.lineTo(-13, fy + width);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(-13, fy - width * 0.65);
    ctx.lineTo(-13 - len * 0.8, fy);
    ctx.lineTo(-13, fy + width * 0.65);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-13, fy - width * 0.28);
    ctx.lineTo(-13 - len * 0.42, fy);
    ctx.lineTo(-13, fy + width * 0.28);
    ctx.closePath();
    ctx.fill();
  };
  drawFlame(-7.5, thrust * 0.88, 3.6);
  drawFlame(7.5, thrust * 0.88, 3.6);
  drawFlame(0, thrust * 1.1, 4.2);
  ctx.restore();

  // 2. Articulated rear plasma stabilizer blades + swept-back wing fins
  ctx.fillStyle = hullDark;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.8;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(-4, side * 11);
    ctx.lineTo(-19, side * 23);
    ctx.lineTo(-15, side * 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing plasma vane inside rear blade
    if (!isHit) {
      ctx.strokeStyle = primary;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, side * 13);
      ctx.lineTo(-16, side * 19.5);
      ctx.stroke();
    }
  }

  // 3. Swept-back main armored interceptor wings with metallic bevels
  const wingGrad = ctx.createLinearGradient(-15, 0, 22, 0);
  if (isHit) {
    wingGrad.addColorStop(0, '#FFFFFF');
    wingGrad.addColorStop(1, '#FFFFFF');
  } else if (player.evolved) {
    wingGrad.addColorStop(0, '#3B0764');
    wingGrad.addColorStop(0.55, '#581C87');
    wingGrad.addColorStop(1, '#86198F');
  } else {
    wingGrad.addColorStop(0, '#071327');
    wingGrad.addColorStop(0.55, '#132B52');
    wingGrad.addColorStop(1, '#1E4073');
  }
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(23 + recoilShift * 0.4, 0);
  ctx.lineTo(11, -7.5);
  ctx.lineTo(3, -21);
  ctx.lineTo(-11, -20);
  ctx.lineTo(-16, -12);
  ctx.lineTo(-11, -6);
  ctx.lineTo(-16, 0);
  ctx.lineTo(-11, 6);
  ctx.lineTo(-16, 12);
  ctx.lineTo(-11, 20);
  ctx.lineTo(3, 21);
  ctx.lineTo(11, 7.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. Layered mid-hull armor chevron plates & glowing wing conduits
  ctx.fillStyle = isHit ? '#FFFFFF' : hullMid;
  ctx.beginPath();
  ctx.moveTo(16 + recoilShift * 0.3, 0);
  ctx.lineTo(5, -10);
  ctx.lineTo(-10, -11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 11);
  ctx.lineTo(5, 10);
  ctx.closePath();
  ctx.fill();

  if (!isHit) {
    ctx.strokeStyle = hotCore;
    ctx.lineWidth = 1.6;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(5, side * 8.5);
      ctx.lineTo(-2, side * 14);
      ctx.lineTo(-10, side * 17.5);
      ctx.stroke();

      // Forward energy intake vent
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(6.5, side * 6.5, 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Wingtip beacon light
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-6, side * 19.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. Dual outboard plasma weapon pods (recoil-linked)
  for (const side of [-1, 1]) {
    const py = side * 11.2;
    ctx.fillStyle = hullMid;
    ctx.strokeStyle = primary;
    ctx.lineWidth = 1.7;
    roundRect(ctx, 1 + recoilShift, py - 2.8, 16, 5.6, 1.8);
    ctx.fill();
    ctx.stroke();

    // Glowing rail barrel tip
    ctx.fillStyle = hotCore;
    ctx.fillRect(10 + recoilShift, py - 1.2, 11.5, 2.4);
  }

  // 6. Central forward nose lance emitter
  ctx.fillStyle = primary;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(25 + recoilShift * 0.6, 0);
  ctx.lineTo(13 + recoilShift * 0.4, -3.5);
  ctx.lineTo(13 + recoilShift * 0.4, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 7. Armored crystal cockpit canopy with pulsing diamond reactor core
  ctx.fillStyle = isHit ? '#FFFFFF' : '#051526';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0.5, 0, 8.2, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const corePulse = 1 + 0.16 * Math.sin(t * 10);
  ctx.fillStyle = hotCore;
  ctx.beginPath();
  ctx.moveTo(0.8 + 4.4 * corePulse, 0);
  ctx.lineTo(0.8, -3.4 * corePulse);
  ctx.lineTo(0.8 - 3.8 * corePulse, 0);
  ctx.lineTo(0.8, 3.4 * corePulse);
  ctx.closePath();
  ctx.fill();

  if (!isHit) {
    // Dual specular visor glints
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0.8, 0, 6.1, -Math.PI * 0.72, -Math.PI * 0.12);
    ctx.stroke();
    ctx.strokeStyle = hexWithAlpha(primary, 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0.8, 0, 4.9, Math.PI * 0.15, Math.PI * 0.65);
    ctx.stroke();
  }

  // 8. Twin muzzle flashes on firing
  if (player.muzzleFlash > 0) {
    const mf = player.muzzleFlash / 0.08;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = player.evolved ? 'rgba(250,204,21,0.9)' : 'rgba(125,211,252,0.92)';
    for (const py of [-10.5, 10.5]) {
      ctx.beginPath();
      ctx.arc(21 + recoilShift, py, 5.2 * mf, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(25 + recoilShift * 0.6, 0, 8.2 * mf, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Reactive shield energy barrier (from Escudo Reativo ability)
  if (player.shieldCharges > 0 && !isHit) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
    ctx.lineWidth = 2.2;
    const shieldR = player.radius + 11;
    for (let i = 0; i < player.shieldCharges; i++) {
      const a0 = t * 1.4 + (i * Math.PI * 2) / player.shieldCharges + 0.14;
      const a1 = t * 1.4 + ((i + 1) * Math.PI * 2) / player.shieldCharges - 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, shieldR, a0, a1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Temporary hexagonal energy shield bubble on hit invulnerability
  if (player.invulnTimer > 0.12 && !isHit) {
    ctx.save();
    ctx.rotate(t * 2.5);
    ctx.strokeStyle = `rgba(56, 189, 248, ${Math.min(0.6, player.invulnTimer * 0.9)})`;
    ctx.lineWidth = 2;
    drawPolygon(ctx, 6, player.radius + 9);
    ctx.stroke();
    ctx.restore();
  }

  // Evolved Tempestade de Plasma rotating energy crown
  if (player.evolved) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.rotate(-t * 2.1);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      const a0 = (i * Math.PI * 2) / 3 + 0.25;
      const a1 = a0 + 1.15;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 14, a0, a1);
      ctx.stroke();
    }
    ctx.rotate(t * 4.2);
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, player.radius + 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore();
}

function drawOrbitals(ctx: CanvasRenderingContext2D, player: PlayerState, t: number): void {
  const lv = player.upgrades.orbital;
  if (lv <= 0) return;

  const count = Math.min(6, lv + 1);
  const orbitRadius = 56 + (lv >= 4 ? 14 : 0) + (lv === 5 ? 8 : 0);
  const orbRadius = 9 + (lv >= 3 ? 2 : 0) + (lv === 5 ? 2 : 0);

  ctx.save();
  // Faint orbit ring path
  ctx.strokeStyle = 'rgba(232, 121, 249, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(player.x, player.y, orbitRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) {
    const a = player.orbitalAngle + (i * Math.PI * 2) / count;
    const ox = player.x + Math.cos(a) * orbitRadius;
    const oy = player.y + Math.sin(a) * orbitRadius;

    // Motion arc tail
    ctx.strokeStyle = lv >= 5 ? 'rgba(250, 204, 21, 0.48)' : 'rgba(232, 121, 249, 0.42)';
    ctx.lineWidth = orbRadius * 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(player.x, player.y, orbitRadius, a - 0.35, a);
    ctx.stroke();

    // Outer plasma glow
    ctx.fillStyle = lv >= 5 ? 'rgba(250, 204, 21, 0.42)' : 'rgba(232, 121, 249, 0.45)';
    ctx.beginPath();
    ctx.arc(ox, oy, orbRadius * 1.9 + Math.sin(t * 10 + i) * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Solid core
    ctx.fillStyle = lv >= 5 ? '#FACC15' : '#E879F9';
    ctx.beginPath();
    ctx.arc(ox, oy, orbRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ox, oy, orbRadius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEnemies(
  ctx: CanvasRenderingContext2D,
  enemies: EnemyEntity[],
  t: number,
  camX: number,
  camY: number,
  halfW: number,
  halfH: number
): void {
  for (const e of enemies) {
    const pad = e.radius + 36;
    if (e.x < camX - halfW - pad || e.x > camX + halfW + pad || e.y < camY - halfH - pad || e.y > camY + halfH + pad) {
      continue;
    }

    // Sniper railgun lock-on laser line
    if ((e.kind === 'shooter' || e.kind === 'sniper') && e.telegraphTimer > 0) {
      const isSniper = e.kind === 'sniper';
      ctx.save();
      ctx.strokeStyle = isSniper
        ? `rgba(244, 63, 94, ${0.5 + 0.45 * Math.sin(t * 42)})`
        : `rgba(163, 230, 53, ${0.35 + 0.45 * Math.sin(t * 30)})`;
      ctx.lineWidth = isSniper ? 2.4 : 1.6;
      ctx.setLineDash(isSniper ? [12, 6] : [6, 6]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      const len = isSniper ? 620 : 320;
      ctx.lineTo(e.x + Math.cos(e.telegraphAngle) * len, e.y + Math.sin(e.telegraphAngle) * len);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Laserdrone cross-burst warning rays
    if (e.kind === 'laserdrone' && e.telegraphTimer > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(192, 132, 252, ${0.45 + 0.45 * Math.sin(t * 36)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      for (let k = 0; k < 4; k++) {
        const a = e.spin + (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + Math.cos(a) * 140, e.y + Math.sin(a) * 140);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Dasher lunge lock-on line
    if (e.kind === 'dasher' && e.telegraphTimer > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(232, 121, 249, ${0.4 + 0.45 * Math.sin(t * 36)})`;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + e.dashDirX * 220, e.y + e.dashDirY * 220);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Bomber arming danger blast ring
    if (e.kind === 'bomber' && e.armFuseTimer > 0) {
      const prog = Math.min(1, 1 - e.armFuseTimer / 1.15);
      ctx.save();
      ctx.fillStyle = `rgba(249, 115, 22, ${0.12 + prog * 0.22})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.55 + 0.4 * Math.sin(t * 28)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 82 * prog, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Ground contact shadow beneath every enemy
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y + e.radius * 0.55, e.radius * 0.95, e.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(e.x, e.y);
    const sx = 1 + e.squash * 0.22;
    const sy = 1 - e.squash * 0.16;
    ctx.scale(sx, sy);

    const flash = e.hitFlash > 0;
    const mainColor = flash ? '#FFFFFF' : e.color;
    const coreColor = flash ? '#FFFFFF' : e.coreColor;

    // Rich layered enemy under-glow + crisp rim aura for stronger silhouette clarity
    if (!flash) {
      const auraGrad = ctx.createRadialGradient(0, 0, e.radius * 0.2, 0, 0, e.radius * (e.kind === 'boss' ? 1.7 : e.elite ? 1.85 : 1.58));
      auraGrad.addColorStop(0, hexWithAlpha(e.color, e.kind === 'boss' ? 0.34 : e.elite ? 0.32 : 0.24));
      auraGrad.addColorStop(0.65, hexWithAlpha(e.color, 0.08));
      auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * (e.kind === 'boss' ? 1.7 : e.elite ? 1.85 : 1.58), 0, Math.PI * 2);
      ctx.fill();

      // Enhanced segmented double rim contour + counter-rotating tactical nodes for attacking enemies
      if (e.kind !== 'swarm' && e.kind !== 'boss' && e.kind !== 'miniboss') {
        const pulse = 0.4 + 0.2 * Math.sin(t * 7.2 + e.id);
        ctx.strokeStyle = hexWithAlpha(e.coreColor, pulse);
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + 4.2, 0, Math.PI * 2);
        ctx.stroke();

        // Segmented outer targeting halo
        ctx.save();
        ctx.rotate(-t * 1.4 + e.id * 0.7);
        ctx.strokeStyle = hexWithAlpha(e.color, 0.58);
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) {
          const sa = (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(0, 0, e.radius + 7.2, sa, sa + 0.62);
          ctx.stroke();
        }
        ctx.restore();

        // Orbiting glowing energy nodes around attacking enemies
        ctx.save();
        ctx.rotate(t * 2.2 + e.id * 1.3);
        ctx.fillStyle = hexWithAlpha(e.coreColor, 0.92);
        for (let k = 0; k < 3; k++) {
          const oa = (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(oa) * (e.radius + 4.2), Math.sin(oa) * (e.radius + 4.2), 2.15, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    if (e.elite && e.kind !== 'boss') {
      ctx.save();
      const ec = e.elitePower === 'shield' ? '#60A5FA' : e.elitePower === 'fury' ? '#F43F5E' : '#FACC15';
      ctx.strokeStyle = ec;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([5, 5]);
      ctx.rotate(t * 2.2);
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 7.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (e.kind === 'striker') {
      // Fierce swept-wing cyber interceptor
      ctx.rotate(e.angle);
      const r = e.radius;

      // Rear ion thruster flicker
      if (!flash) {
        const tf = 5 + Math.sin(t * 36 + e.id) * 2.5;
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, -3.2);
        ctx.lineTo(-r * 0.55 - tf, 0);
        ctx.lineTo(-r * 0.55, 3.2);
        ctx.closePath();
        ctx.fill();
      }

      // Outer razor swept wings
      ctx.fillStyle = flash ? '#FFFFFF' : '#240B18';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(r * 1.25, 0);
      ctx.lineTo(r * 0.25, -r * 0.55);
      ctx.lineTo(-r * 0.9, -r * 1.02);
      ctx.lineTo(-r * 0.55, -r * 0.28);
      ctx.lineTo(-r * 0.78, 0);
      ctx.lineTo(-r * 0.55, r * 0.28);
      ctx.lineTo(-r * 0.9, r * 1.02);
      ctx.lineTo(r * 0.25, r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner armored chevron ridge
      if (!flash) {
        ctx.fillStyle = '#3F1126';
        ctx.beginPath();
        ctx.moveTo(r * 0.85, 0);
        ctx.lineTo(-r * 0.35, -r * 0.45);
        ctx.lineTo(-r * 0.15, 0);
        ctx.lineTo(-r * 0.35, r * 0.45);
        ctx.closePath();
        ctx.fill();
      }

      // Menacing visor eye
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.moveTo(r * 0.48, 0);
      ctx.lineTo(0, -r * 0.24);
      ctx.lineTo(-r * 0.22, 0);
      ctx.lineTo(0, r * 0.24);
      ctx.closePath();
      ctx.fill();
    } else if (e.kind === 'swarm') {
      // Agile mechanical cyber-wasp with fluttering translucent wing-fins
      ctx.rotate(e.angle);
      const r = e.radius;
      const flap = Math.sin(t * 28 + e.id * 2) * 0.22;

      // Animated side wing-fins
      if (!flash) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 1.2;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.rotate(side * (0.5 + flap));
          ctx.beginPath();
          ctx.moveTo(-2, side * 2);
          ctx.lineTo(-r * 1.15, side * r * 0.95);
          ctx.lineTo(-r * 0.65, side * r * 1.15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Armored carapace diamond hull
      ctx.fillStyle = flash ? '#FFFFFF' : '#261305';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(r * 0.25, -r * 0.62);
      ctx.lineTo(-r * 0.95, -r * 0.32);
      ctx.lineTo(-r * 1.1, 0);
      ctx.lineTo(-r * 0.95, r * 0.32);
      ctx.lineTo(r * 0.25, r * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny front pincers
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -r * 0.3);
      ctx.lineTo(r * 1.32, -r * 0.45);
      ctx.moveTo(r * 0.72, r * 0.3);
      ctx.lineTo(r * 1.32, r * 0.45);
      ctx.stroke();

      // Glowing ember eye
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(r * 0.22, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'tank') {
      // Heavy siege juggernaut with counter-rotating reinforced bastion plates
      const r = e.radius;

      // Outer 6 armored bumper lugs
      ctx.save();
      ctx.rotate(e.spin * 0.75);
      ctx.fillStyle = flash ? '#FFFFFF' : '#180B2C';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.8;
      drawPolygon(ctx, 6, r * 1.02);
      ctx.fill();
      ctx.stroke();

      if (!flash) {
        ctx.fillStyle = mainColor;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.save();
          ctx.rotate(a);
          roundRect(ctx, r * 0.72, -4, r * 0.32, 8, 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();

      // Inner counter-rotating armored core chassis
      ctx.save();
      ctx.rotate(-e.spin * 1.25);
      ctx.fillStyle = flash ? '#FFFFFF' : '#2C1252';
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1.9;
      drawPolygon(ctx, 6, r * 0.62);
      ctx.fill();
      ctx.stroke();

      // Cross reactor vents
      if (!flash) {
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26);
          ctx.lineTo(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Pulsing core turbine
      const pulse = 1 + 0.14 * Math.sin(t * 7 + e.id);
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24 * pulse, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'shooter') {
      // Menacing sniper turret drone with twin rail-cannon barrels & charging muzzle
      ctx.rotate(e.angle);
      const r = e.radius;
      const isCharging = e.telegraphTimer > 0;

      // Articulated side stabilizer wing-fins
      ctx.fillStyle = flash ? '#FFFFFF' : '#10210A';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.0;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(r * 0.15, side * r * 0.55);
        ctx.lineTo(-r * 0.55, side * r * 1.18);
        ctx.lineTo(-r * 0.95, side * r * 0.88);
        ctx.lineTo(-r * 0.45, side * r * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing capacitor pod
        if (!flash) {
          ctx.fillStyle = isCharging ? '#FEF08A' : mainColor;
          ctx.beginPath();
          ctx.arc(-r * 0.45, side * r * 0.82, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Main armored angular turret chassis
      ctx.fillStyle = flash ? '#FFFFFF' : '#0E1C0A';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -r * 0.45);
      ctx.lineTo(r * 0.9, 0);
      ctx.lineTo(r * 0.72, r * 0.45);
      ctx.lineTo(-r * 0.35, r * 0.72);
      ctx.lineTo(-r * 0.88, r * 0.36);
      ctx.lineTo(-r * 0.88, -r * 0.36);
      ctx.lineTo(-r * 0.35, -r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Twin rail-cannon barrels
      ctx.fillStyle = flash ? '#FFFFFF' : '#1E3A13';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 1.6;
      for (const side of [-1, 1]) {
        roundRect(ctx, r * 0.25, side * 5.8 - 2.2, r * 0.98, 4.4, 1.2);
        ctx.fill();
        ctx.stroke();
      }

      // Glowing targeting aperture core
      ctx.fillStyle = isCharging ? '#FEF08A' : coreColor;
      ctx.beginPath();
      ctx.arc(-r * 0.06, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();

      if (!flash) {
        ctx.strokeStyle = isCharging ? '#FB7185' : mainColor;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(-r * 0.06, 0, r * 0.46, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.stroke();
      }

      // Charging energy sphere at muzzle while telegraphing shot
      if (isCharging && !flash) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const chargeProg = Math.min(1, 1 - e.telegraphTimer / 0.65);
        const orbR = 3.5 + chargeProg * 6.5;
        ctx.fillStyle = 'rgba(163, 230, 53, 0.55)';
        ctx.beginPath();
        ctx.arc(r * 1.26, 0, orbR * 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath();
        ctx.arc(r * 1.26, 0, orbR * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (e.kind === 'dasher') {
      // Sleek electric indigo/magenta spear-lunge drone
      const ang = e.dashActiveTimer > 0 || e.telegraphTimer > 0
        ? Math.atan2(e.dashDirY, e.dashDirX)
        : e.angle;
      ctx.rotate(ang);
      const r = e.radius;

      // Warp trail flare while dashing
      if (e.dashActiveTimer > 0 && !flash) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(232, 121, 249, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, -r * 0.45);
        ctx.lineTo(-r * 2.8, 0);
        ctx.lineTo(-r * 0.6, r * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = flash ? '#FFFFFF' : '#1E0A33';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 1.45, 0);
      ctx.lineTo(-r * 0.15, -r * 0.72);
      ctx.lineTo(-r * 0.95, -r * 0.35);
      ctx.lineTo(-r * 0.55, 0);
      ctx.lineTo(-r * 0.95, r * 0.35);
      ctx.lineTo(-r * 0.15, r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.moveTo(r * 0.85, 0);
      ctx.lineTo(0, -r * 0.25);
      ctx.lineTo(-r * 0.3, 0);
      ctx.lineTo(0, r * 0.25);
      ctx.closePath();
      ctx.fill();
    } else if (e.kind === 'splitter') {
      // Glowing teal twin-core quantum prism robot
      const r = e.radius;
      ctx.rotate(e.spin * 0.9);
      ctx.fillStyle = flash ? '#FFFFFF' : '#082426';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.2;
      drawPolygon(ctx, 4, r * 1.05);
      ctx.fill();
      ctx.stroke();

      // Linking filament & dual spinning sub-cores
      const sep = r * 0.42 + Math.sin(t * 7 + e.id) * 1.5;
      if (!flash) {
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-sep, 0);
        ctx.lineTo(sep, 0);
        ctx.stroke();
      }
      ctx.fillStyle = coreColor;
      for (const sx of [-sep, sep]) {
        ctx.beginPath();
        ctx.arc(sx, 0, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (e.kind === 'shielder') {
      // Heavy steel-blue bastion sentinel with curved directional front energy shield
      const r = e.radius;
      ctx.save();
      ctx.rotate(e.spin * 0.35);
      ctx.fillStyle = flash ? '#FFFFFF' : '#0E1F38';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.8;
      drawPolygon(ctx, 6, r * 0.92);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Curved directional front Aegis shield arc
      if (!flash) {
        ctx.save();
        ctx.rotate(e.shieldAngle);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#93C5FD';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.24, -0.88, 0.88);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.24, -0.78, 0.78);
        ctx.stroke();
        ctx.restore();
      }
    } else if (e.kind === 'bomber') {
      // Fiery spiky solar mine orb pulsing faster as fuse nears explosion
      const r = e.radius;
      const fuseFlash = e.armFuseTimer > 0 && Math.floor(t * 22) % 2 === 0;
      ctx.rotate(e.spin * 0.7);
      ctx.fillStyle = flash || fuseFlash ? '#FFFFFF' : '#2E0F09';
      ctx.strokeStyle = fuseFlash ? '#FEF08A' : mainColor;
      ctx.lineWidth = 2.2;

      // 8 radial spikes
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i * Math.PI) / spikes;
        const rad = i % 2 === 0 ? r * 1.18 : r * 0.68;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const pulse = 1 + 0.18 * Math.sin(t * (e.armFuseTimer > 0 ? 28 : 9) + e.id);
      ctx.fillStyle = fuseFlash ? '#FFFFFF' : coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34 * pulse, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'sniper') {
      // Sleek elongated crimson railgun marksman drone
      ctx.rotate(e.angle);
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#2D0A14';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 1.52, 0);
      ctx.lineTo(r * 0.25, -r * 0.52);
      ctx.lineTo(-r * 0.95, -r * 0.98);
      ctx.lineTo(-r * 0.58, 0);
      ctx.lineTo(-r * 0.95, r * 0.98);
      ctx.lineTo(r * 0.25, r * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Stabilizer glow vents on swept wings
      if (!flash) {
        ctx.strokeStyle = '#FDA4AF';
        ctx.lineWidth = 1.6;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.15, s * r * 0.45);
          ctx.lineTo(-r * 0.72, s * r * 0.78);
          ctx.stroke();
        }
      }

      // Split electromagnetic railgun barrel
      ctx.fillStyle = flash ? '#FFFFFF' : '#0F172A';
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1.6;
      ctx.fillRect(2, -4, r * 1.6, 2.8);
      ctx.fillRect(2, 1.2, r * 1.6, 2.8);
      ctx.strokeRect(2, -4, r * 1.6, 2.8);
      ctx.strokeRect(2, 1.2, r * 1.6, 2.8);

      // Glowing laser sight orb when charging
      ctx.fillStyle = e.telegraphTimer > 0 ? '#FEF08A' : mainColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      if (e.telegraphTimer > 0 && !flash) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r * 1.66, 0, 4.5 + Math.sin(t * 36) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (e.kind === 'mortar') {
      // Heavy amber 4-legged spider artillery mech
      const r = e.radius;
      ctx.save();
      ctx.rotate(e.angle);
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 4;
      for (const a of [0.7, -0.7, 2.4, -2.4]) {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4);
        ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
        ctx.stroke();
      }
      ctx.fillStyle = flash ? '#FFFFFF' : '#2C1B06';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.6;
      drawPolygon(ctx, 8, r * 0.92);
      ctx.fill();
      ctx.stroke();

      // Rotating mortar drum core
      ctx.fillStyle = flash ? '#FFFFFF' : '#451A03';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24 * (1 + 0.14 * Math.sin(t * 7 + e.id)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'twin') {
      // Upgraded sky-blue twin-gunner interceptor with armored nacelles & glowing plasma vents
      ctx.rotate(e.angle);
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#08233A';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(r * 0.35, -r * 1.02);
      ctx.lineTo(-r * 0.95, -r * 0.78);
      ctx.lineTo(-r * 0.52, 0);
      ctx.lineTo(-r * 0.95, r * 0.78);
      ctx.lineTo(r * 0.35, r * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Twin armored outboard cannons with glowing muzzles
      ctx.fillStyle = flash ? '#FFFFFF' : '#0C4A6E';
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 1.5;
      for (const s of [-1, 1]) {
        ctx.fillRect(0, s * r * 0.75 - 3.2, r * 1.1, 6.4);
        ctx.strokeRect(0, s * r * 0.75 - 3.2, r * 1.1, 6.4);
        if (!flash) {
          ctx.fillStyle = '#E0F2FE';
          ctx.beginPath();
          ctx.arc(r * 1.1, s * r * 0.75, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0C4A6E';
        }
      }

      // Cockpit visor ridge
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.moveTo(r * 0.55, 0);
      ctx.lineTo(0, -r * 0.28);
      ctx.lineTo(-r * 0.32, 0);
      ctx.lineTo(0, r * 0.28);
      ctx.closePath();
      ctx.fill();
    } else if (e.kind === 'laserdrone') {
      // Floating violet prism octahedron with 4 emitter orbs
      const r = e.radius;
      ctx.rotate(e.spin);
      ctx.fillStyle = flash ? '#FFFFFF' : '#250D3D';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.2;
      drawPolygon(ctx, 4, r * 1.02);
      ctx.fill();
      ctx.stroke();

      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.fillStyle = e.telegraphTimer > 0 ? '#FFFFFF' : '#D8B4FE';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02, e.telegraphTimer > 0 ? 5.2 : 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'medic') {
      // Emerald support drone with glowing cross beacon
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#052E22';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.2;
      drawPolygon(ctx, 6, r * 0.96);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#FFFFFF' : '#6EE7B7';
      ctx.fillRect(-r * 0.52, -r * 0.18, r * 1.04, r * 0.36);
      ctx.fillRect(-r * 0.18, -r * 0.52, r * 0.36, r * 1.04);
    } else if (e.kind === 'vortex') {
      // Swirling violet gravity singularity drone
      const r = e.radius;
      if (!flash) {
        ctx.save();
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.22)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([8, 8]);
        ctx.rotate(-t * 1.8);
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.rotate(e.spin);
      ctx.fillStyle = flash ? '#FFFFFF' : '#1E103D';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.4;
      for (let k = 0; k < 3; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(r * 0.35, 0, r * 0.52, -0.8, 1.4);
        ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'phantom') {
      // Sleek cyan blink assassin with twin crescent fins
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.globalAlpha = flash ? 1 : 0.78 + Math.sin(t * 12 + e.id) * 0.2;
      ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(r * 1.32, 0);
      ctx.lineTo(-r * 0.45, -r * 1.05);
      ctx.lineTo(-r * 0.2, -r * 0.28);
      ctx.lineTo(-r * 0.95, 0);
      ctx.lineTo(-r * 0.2, r * 0.28);
      ctx.lineTo(-r * 0.45, r * 1.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(r * 0.2, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (e.kind === 'juggernaut') {
      // Upgraded siege dreadnought tank with layered octagonal hull, triple heavy flak barrels & dual arc shields
      const r = e.radius;
      ctx.save();
      ctx.rotate(e.angle);

      // Reinforced flank armor pauldrons
      ctx.fillStyle = flash ? '#FFFFFF' : '#7C2D12';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.5;
      for (const s of [-1, 1]) {
        roundRect(ctx, -r * 0.6, s * r * 0.78 - 7, r * 1.12, 14, 4);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = flash ? '#FFFFFF' : '#3B1406';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 3.4;
      drawPolygon(ctx, 8, r * 0.98);
      ctx.fill();
      ctx.stroke();

      // Inner turret ring
      if (!flash) {
        ctx.strokeStyle = '#FB923C';
        ctx.lineWidth = 2;
        drawPolygon(ctx, 8, r * 0.66);
        ctx.stroke();
      }

      ctx.fillStyle = flash ? '#FFFFFF' : '#FDBA74';
      for (const oy of [-10, 0, 10]) {
        ctx.fillRect(r * 0.2, oy - 3, r * 0.92, 6);
        if (!flash) {
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(r * 1.04, oy - 2, 4, 4);
          ctx.fillStyle = '#FDBA74';
        }
      }
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36 + Math.sin(t * 8 + e.id) * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Thick double-layered frontal Aegis energy shield
      ctx.save();
      ctx.rotate(e.shieldAngle);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, -0.98, 0.98);
      ctx.stroke();
      if (!flash) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, r + 6, -0.84, 0.84);
        ctx.stroke();
      }
      ctx.restore();
    } else if (e.kind === 'flamer') {
      // Twin-nozzle orange pyromancer drone with glowing amber heat tank
      const r = e.radius;
      ctx.save();
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#3B1105';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.85, -r * 0.62);
      ctx.lineTo(-r * 0.72, -r * 0.92);
      ctx.lineTo(-r * 1.05, 0);
      ctx.lineTo(-r * 0.72, r * 0.92);
      ctx.lineTo(r * 0.85, r * 0.62);
      ctx.lineTo(r * 0.45, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Twin flamethrower nozzles
      ctx.fillStyle = flash ? '#FFFFFF' : '#FB923C';
      ctx.fillRect(r * 0.35, -r * 0.56, r * 0.72, 5.5);
      ctx.fillRect(r * 0.35, r * 0.56 - 5.5, r * 0.72, 5.5);

      // Flickering ember pilot tips
      const flicker = 0.75 + 0.35 * Math.sin(t * 28 + e.id);
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(r * 1.12, -r * 0.56 + 2.75, 3.2 * flicker, 0, Math.PI * 2);
      ctx.arc(r * 1.12, r * 0.56 - 2.75, 3.2 * flicker, 0, Math.PI * 2);
      ctx.fill();

      // Pressurized magma tank core
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(-r * 0.12, 0, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'magnetron') {
      // Magenta/violet U-ring coil emitter with crackling homing core
      const r = e.radius;
      ctx.save();
      ctx.rotate(e.angle);

      // Horseshoe magnetic prongs
      ctx.fillStyle = flash ? '#FFFFFF' : '#260836';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, Math.PI * 0.36, Math.PI * 1.64);
      ctx.lineTo(r * 0.98, -r * 0.62);
      ctx.lineTo(r * 0.98, -r * 0.3);
      ctx.lineTo(r * 0.12, -r * 0.42);
      ctx.arc(0, 0, r * 0.46, -Math.PI * 0.36, Math.PI * 0.36, true);
      ctx.lineTo(r * 0.98, r * 0.3);
      ctx.lineTo(r * 0.98, r * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pulsing magnetic polarity tips
      ctx.fillStyle = flash ? '#FFFFFF' : '#E879F9';
      ctx.beginPath();
      ctx.arc(r * 0.98, -r * 0.46, 3.6, 0, Math.PI * 2);
      ctx.arc(r * 0.98, r * 0.46, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Electric plasma arc between prongs
      if (!flash) {
        const j = Math.sin(t * 22 + e.id) * 4;
        ctx.strokeStyle = '#F0ABFC';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r * 0.92, -r * 0.36);
        ctx.quadraticCurveTo(r * 0.65 + j, 0, r * 0.92, r * 0.36);
        ctx.stroke();
      }

      // Inner levitating orb
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(r * 0.12, 0, r * 0.28 + Math.sin(t * 10 + e.id) * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'artillery') {
      // Heavy teal 4-barrel cross-turret crawler
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 0.55 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#062629';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.6;
      drawPolygon(ctx, 8, r * 0.88);
      ctx.fill();
      ctx.stroke();

      // Four cross '+' laser barrels
      ctx.fillStyle = flash ? '#FFFFFF' : '#5EEAD4';
      ctx.strokeStyle = '#0F766E';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.fillRect(r * 0.25, -3.5, r * 0.88, 7);
        ctx.strokeRect(r * 0.25, -3.5, r * 0.88, 7);
        ctx.fillStyle = '#CCFBF1';
        ctx.beginPath();
        ctx.arc(r * 1.13, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flash ? '#FFFFFF' : '#5EEAD4';
        ctx.restore();
      }

      // Central armored cupola
      ctx.fillStyle = flash ? '#FFFFFF' : '#115E59';
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'cryomancer') {
      // Icy cyan 6-point glacier snowflake caster
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 0.9 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -3.5);
        ctx.lineTo(r * 1.15, 0);
        ctx.lineTo(0, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = flash ? '#FFFFFF' : '#0E7490';
      ctx.strokeStyle = '#A5F3FC';
      ctx.lineWidth = 1.8;
      drawPolygon(ctx, 6, r * 0.56);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'voidwalker') {
      // Indigo crescent-ring teleporter with rotating void diamond
      const r = e.radius;
      ctx.save();
      ctx.rotate(e.angle);

      // Swept astral crescent wings
      ctx.strokeStyle = mainColor;
      ctx.fillStyle = flash ? '#FFFFFF' : '#1E1B4B';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.02, -Math.PI * 0.72, Math.PI * 0.72);
      ctx.quadraticCurveTo(-r * 0.35, 0, Math.cos(-Math.PI * 0.72) * r * 1.02, Math.sin(-Math.PI * 0.72) * r * 1.02);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner spinning void diamond
      ctx.save();
      ctx.rotate(t * 2.8 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#312E81';
      ctx.strokeStyle = '#C7D2FE';
      ctx.lineWidth = 1.8;
      drawPolygon(ctx, 4, r * 0.52);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'pulsar') {
      // Golden 8-ray solar star emitter with spinning corona spikes
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 1.3 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#451A03';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i * Math.PI) / spikes;
        const rad = i % 2 === 0 ? r * 1.12 : r * 0.62;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28 + Math.sin(t * 12 + e.id) * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (e.kind === 'railgunner') {
      // Heavy emerald twin-barrel rail-cannon sniper tank
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#022C22';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.6;
      drawPolygon(ctx, 6, r * 0.96);
      ctx.fill();
      ctx.stroke();

      // Twin magnetic rails pointing forward
      ctx.fillStyle = flash ? '#FFFFFF' : '#065F46';
      ctx.strokeStyle = '#6EE7B7';
      ctx.lineWidth = 1.6;
      roundRect(ctx, 0, -r * 0.44, r * 1.38, r * 0.26, 2);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, 0, r * 0.18, r * 1.38, r * 0.26, 2);
      ctx.fill();
      ctx.stroke();

      // Central charging capacitor
      ctx.fillStyle = e.telegraphTimer > 0 ? '#FEF08A' : coreColor;
      ctx.beginPath();
      ctx.arc(r * 0.12, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'tempest') {
      // Electric sky-blue storm core with orbiting arc nodes
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#082F49';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.rotate(-t * 3.1 + e.id);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const nx = Math.cos(a) * r * 1.05;
        const ny = Math.sin(a) * r * 1.05;
        ctx.strokeStyle = '#7DD3FC';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.arc(nx, ny, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.32 + Math.sin(t * 14 + e.id) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'plasmawitch') {
      // Magenta hex-caster with orbiting diamond runes & glowing eye core
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 1.9 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#500724';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.4;
      drawPolygon(ctx, 6, r * 0.88);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.moveTo(r * 1.24, 0);
        ctx.lineTo(r * 0.92, -r * 0.22);
        ctx.lineTo(r * 0.72, 0);
        ctx.lineTo(r * 0.92, r * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'necromancer') {
      // Dark violet hooded skull-hex with orbiting soul orbs
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#1E1B4B';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.5;
      drawPolygon(ctx, 5, r * 0.94);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.rotate(t * 2.5 + e.id);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        ctx.fillStyle = '#4ADE80';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = flash ? '#FFFFFF' : '#4ADE80';
      ctx.beginPath();
      ctx.arc(-r * 0.24, -r * 0.12, 3, 0, Math.PI * 2);
      ctx.arc(r * 0.24, -r * 0.12, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.28, r * 0.26);
      ctx.lineTo(r * 0.28, r * 0.26);
      ctx.stroke();
    } else if (e.kind === 'solarflare') {
      // Blazing sun star with rotating corona rays
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 2.1 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#7C2D12';
      ctx.strokeStyle = '#FB923C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const rad = i % 2 === 0 ? r * 1.24 : r * 0.72;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = flash ? '#FFFFFF' : '#FDE047';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42 + Math.sin(t * 12 + e.id) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'frostbite') {
      // Sharp crystalline snowflake hexagon with icy core
      const r = e.radius;
      ctx.save();
      ctx.rotate(-t * 1.1 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#082F49';
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2.2;
      drawPolygon(ctx, 6, r * 0.85);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.strokeStyle = '#E0F2FE';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45);
        ctx.lineTo(Math.cos(a) * r * 1.22, Math.sin(a) * r * 1.22);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'gravityorb') {
      // Black hole sphere ringed by violet accretion arcs
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 2.8 + e.id);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = '#F0ABFC';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.12, r * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = flash ? '#FFFFFF' : '#090214';
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F5D0FE';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'voltstriker') {
      // Electric diamond chassis with crackling twin prongs
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 1.2, 0);
      ctx.lineTo(0, -r * 0.78);
      ctx.lineTo(-r * 0.95, 0);
      ctx.lineTo(0, r * 0.78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.22);
      ctx.lineTo(r * 0.1, 0);
      ctx.lineTo(-r * 0.08, r * 0.18);
      ctx.lineTo(r * 0.52, -r * 0.02);
      ctx.stroke();
    } else if (e.kind === 'acidspitter') {
      // Toxic lime bio-turret with pulsing venom pods & glowing fangs
      const r = e.radius;
      ctx.fillStyle = flash ? '#FFFFFF' : '#1A2E05';
      ctx.strokeStyle = '#84CC16';
      ctx.lineWidth = 2.6;
      drawPolygon(ctx, 7, r * 0.94);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#ECFCCB';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.58, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#A3E635';
      for (let i = 0; i < 3; i++) {
        const a = t * 2.2 + (i * Math.PI * 2) / 3 + e.id;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ECFCCB';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'miragearcher') {
      // Rose-gold floating bow-drone with glowing drawn energy string & arrow tip
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#4C0519';
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-r * 0.2, 0, r * 0.98, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.lineTo(-r * 0.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Drawn laser bowstring + arrow head
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(r * 0.1, -r * 0.9);
      ctx.lineTo(-r * 0.45, 0);
      ctx.lineTo(r * 0.1, r * 0.9);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(r * 1.25, 0);
      ctx.lineTo(r * 0.45, -4);
      ctx.lineTo(r * 0.45, 4);
      ctx.closePath();
      ctx.fill();
    } else if (e.kind === 'starweaver') {
      // Indigo-cyan 4-point celestial star prism with counter-rotating ring
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 2 + e.id);
      ctx.fillStyle = flash ? '#FFFFFF' : '#1E1B4B';
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 1.24 : r * 0.48;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#818CF8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, t * -2.2, t * -2.2 + Math.PI * 1.35);
      ctx.stroke();

      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'chronoarcher') {
      // Cyan temporal crossbow drone with twin curved clockwork limbs & glowing arrow core
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#082F49';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(r * 0.1, -r * 0.95);
      ctx.lineTo(-r * 0.85, -r * 0.55);
      ctx.lineTo(-r * 0.35, 0);
      ctx.lineTo(-r * 0.85, r * 0.55);
      ctx.lineTo(r * 0.1, r * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.85);
      ctx.lineTo(-r * 0.55, 0);
      ctx.lineTo(r * 0.2, r * 0.85);
      ctx.stroke();
      ctx.fillStyle = '#7DD3FC';
      ctx.beginPath();
      ctx.moveTo(r * 1.32, 0);
      ctx.lineTo(r * 0.52, -3.5);
      ctx.lineTo(r * 0.52, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'pyroknight') {
      // Armored solar knight with spiked pauldrons & burning lance crest
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#431407';
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 2.8;
      drawPolygon(ctx, 8, r * 0.96);
      ctx.fill();
      ctx.stroke();
      // Flaming forward shield arc
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(r * 0.18, 0, r * 1.05, -0.85, 0.85);
      ctx.stroke();
      // Inner molten core diamond
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.moveTo(r * 0.72, 0);
      ctx.lineTo(0, -r * 0.44);
      ctx.lineTo(-r * 0.5, 0);
      ctx.lineTo(0, r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'voidoracle') {
      // Floating mystic void eye with rotating rune ring & pulsing iris
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 1.8 + e.id);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#2E1065';
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 1.18, 0);
      ctx.quadraticCurveTo(0, -r * 1.05, -r * 1.12, 0);
      ctx.quadraticCurveTo(0, r * 1.05, r * 1.18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E879F9';
      ctx.beginPath();
      ctx.arc(r * 0.14, 0, r * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.ellipse(r * 0.2, 0, r * 0.12, r * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'crystalviper') {
      // Serpentine teal twin-fanged prism hunter with shimmering tail fin
      const r = e.radius;
      ctx.rotate(e.angle);
      const sway = Math.sin(t * 12 + e.id) * 0.16;
      ctx.fillStyle = flash ? '#FFFFFF' : '#042F2E';
      ctx.strokeStyle = '#2DD4BF';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(r * 1.32, -r * 0.18);
      ctx.lineTo(r * 0.65, -r * 0.55);
      ctx.lineTo(-r * 0.55, -r * 0.72);
      ctx.lineTo(-r * 1.25, sway * r);
      ctx.lineTo(-r * 0.55, r * 0.72);
      ctx.lineTo(r * 0.65, r * 0.55);
      ctx.lineTo(r * 1.32, r * 0.18);
      ctx.lineTo(r * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#CCFBF1';
      ctx.beginPath();
      ctx.arc(r * 0.25, -r * 0.2, 2.3, 0, Math.PI * 2);
      ctx.arc(r * 0.25, r * 0.2, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'ionwarden') {
      // Golden hexagonal dynamo sentinel with 3 spinning arc coils
      const r = e.radius;
      ctx.save();
      ctx.rotate(-t * 2.2 + e.id);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.0;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.12, a, a + 0.9);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = flash ? '#FFFFFF' : '#422006';
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.8;
      drawPolygon(ctx, 6, r * 0.94);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      drawPolygon(ctx, 3, r * 0.52);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'photonlancer') {
      // Sleek cyan-white lance craft with twin swept energy rails
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#082F49';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 1.25, 0);
      ctx.lineTo(-r * 0.7, -r * 0.85);
      ctx.lineTo(-r * 0.35, 0);
      ctx.lineTo(-r * 0.7, r * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.moveTo(r * 0.75, 0);
      ctx.lineTo(-r * 0.1, -r * 0.28);
      ctx.lineTo(-r * 0.1, r * 0.28);
      ctx.closePath();
      ctx.fill();
    } else if (e.kind === 'venomhydra') {
      // Emerald-lime tri-fang bio-mech with pulsing venom core
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#052E16';
      ctx.strokeStyle = '#4ADE80';
      ctx.lineWidth = 2.7;
      for (const fy of [-r * 0.58, 0, r * 0.58]) {
        ctx.beginPath();
        ctx.moveTo(r * 1.05, fy * 0.6);
        ctx.lineTo(-r * 0.55, fy - r * 0.28);
        ctx.lineTo(-r * 0.55, fy + r * 0.28);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#BBF7D0';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'quakebeetle') {
      // Heavy amber armored octagon beetle with glowing seismic plates
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#451A03';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 3.2;
      drawPolygon(ctx, 8, r * 0.96);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.rect(-r * 0.45, -r * 0.55, r * 0.9, r * 0.28);
      ctx.rect(-r * 0.45, r * 0.27, r * 0.9, r * 0.28);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(r * 0.12, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'astralwisp') {
      // Floating violet-gold celestial wisp with counter-rotating orbits
      const r = e.radius;
      ctx.save();
      ctx.rotate(t * 2.8 + e.id);
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = flash ? '#FFFFFF' : '#3B0764';
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.5;
      drawPolygon(ctx, 4, r * 0.88);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'obsidianfang') {
      // Razor crimson-obsidian predator with swept blade fins
      const r = e.radius;
      ctx.rotate(e.angle);
      ctx.fillStyle = flash ? '#FFFFFF' : '#1F0510';
      ctx.strokeStyle = '#E11D48';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(r * 1.18, 0);
      ctx.lineTo(r * 0.1, -r * 0.95);
      ctx.lineTo(-r * 0.92, -r * 0.45);
      ctx.lineTo(-r * 0.42, 0);
      ctx.lineTo(-r * 0.92, r * 0.45);
      ctx.lineTo(r * 0.1, r * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDA4AF';
      drawPolygon(ctx, 3, r * 0.38);
      ctx.fill();
    } else if (e.kind === 'miniboss') {
      drawMiniBossModel(ctx, e, t, flash);
    } else if (e.kind === 'boss') {
      drawBossModel(ctx, e, t, flash);
    }

    ctx.restore();

    // Solar Flame Burn glowing embers
    if ((e.burnTimer ?? 0) > 0) {
      ctx.save();
      ctx.fillStyle = Math.sin(t * 24 + e.id) > 0 ? '#F97316' : '#FDE047';
      for (let b = 0; b < 3; b++) {
        const ba = t * 5 + b * 2.1 + e.id;
        ctx.beginPath();
        ctx.arc(
          e.x + Math.cos(ba) * (e.radius * 0.72),
          e.y + Math.sin(ba) * (e.radius * 0.72) - 4,
          3.2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.restore();
    }

    // Active Energy Shield Barrier Dome (Attacking enemies, Mini-Bosses & Main Bosses!)
    if (e.maxShield > 0 && e.shield > 0) {
      const shRatio = e.shield / e.maxShield;
      const shFlash = (e.shieldHitFlash ?? 0) > 0;
      const isBoss = e.kind === 'boss';
      const isMini = e.kind === 'miniboss';
      const pad = isBoss ? 18 : isMini ? 12 : 7;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(t * (isBoss ? 0.55 : isMini ? -0.9 : 0.7) + e.id);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = shFlash
        ? 'rgba(224, 242, 254, 0.95)'
        : isBoss
          ? `rgba(56, 189, 248, ${0.42 + shRatio * 0.45})`
          : isMini
            ? `rgba(125, 211, 252, ${0.38 + shRatio * 0.42})`
            : `rgba(56, 189, 248, ${0.28 + shRatio * 0.38})`;
      ctx.fillStyle = shFlash
        ? 'rgba(186, 230, 253, 0.24)'
        : isBoss
          ? 'rgba(14, 165, 233, 0.10)'
          : 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = isBoss ? 3.8 : isMini ? 2.8 : 1.9;
      drawPolygon(ctx, isBoss ? 8 : 6, e.radius + pad);
      ctx.fill();
      ctx.stroke();
      if (isBoss || isMini) {
        ctx.rotate(-t * 1.4);
        ctx.strokeStyle = shFlash
          ? 'rgba(255, 255, 255, 0.9)'
          : 'rgba(147, 197, 253, 0.42)';
        ctx.lineWidth = isBoss ? 2.2 : 1.7;
        drawPolygon(ctx, 6, e.radius + pad * 0.65);
        ctx.stroke();
      } else {
        // Sweeping highlight arc on regular attacking enemy shield domes
        ctx.strokeStyle = shFlash ? '#FFFFFF' : 'rgba(186, 230, 253, 0.72)';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(0, 0, e.radius + pad + 1.5, -0.5, 0.55);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Elite golden crown chevron above champion enemies
    if (e.elite && e.kind !== 'boss') {
      ctx.save();
      ctx.translate(e.x, e.y - e.radius - (e.maxShield > 0 ? 24 : 18));
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-8, 4);
      ctx.lineTo(-9, -4);
      ctx.lineTo(-3, 0);
      ctx.lineTo(0, -6);
      ctx.lineTo(3, 0);
      ctx.lineTo(9, -4);
      ctx.lineTo(8, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Cryogenic Frost Crystal overlay when slowed
    if (e.slowTimer > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.78)';
      ctx.fillStyle = 'rgba(103, 232, 249, 0.14)';
      ctx.lineWidth = 1.6;
      ctx.translate(e.x, e.y);
      drawPolygon(ctx, 6, e.radius + 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Compact Shield + HP bar above shielded/heavy/special/elite non-boss enemies
    if (
      e.kind !== 'boss' &&
      e.kind !== 'miniboss' &&
      (e.hp < e.maxHp || e.shield > 0) &&
      (e.maxShield > 0 ||
        e.elite ||
        e.kind === 'tank' ||
        e.kind === 'shooter' ||
        e.kind === 'sniper' ||
        e.kind === 'mortar' ||
        e.kind === 'twin' ||
        e.kind === 'laserdrone' ||
        e.kind === 'medic' ||
        e.kind === 'vortex' ||
        e.kind === 'phantom' ||
        e.kind === 'juggernaut' ||
        e.kind === 'flamer' ||
        e.kind === 'magnetron' ||
        e.kind === 'artillery' ||
        e.kind === 'cryomancer' ||
        e.kind === 'voidwalker' ||
        e.kind === 'pulsar' ||
        e.kind === 'railgunner' ||
        e.kind === 'tempest' ||
        e.kind === 'plasmawitch' ||
        e.kind === 'necromancer' ||
        e.kind === 'solarflare' ||
        e.kind === 'frostbite' ||
        e.kind === 'gravityorb' ||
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
        e.kind === 'obsidianfang' ||
        e.kind === 'shielder' ||
        e.kind === 'splitter')
    ) {
      const bw = e.radius * 1.95;
      const bx = e.x - bw * 0.5;
      const by = e.y - e.radius - 13;
      const ratio = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = 'rgba(10, 18, 34, 0.88)';
      ctx.fillRect(bx, by, bw, 4.5);
      ctx.fillStyle = e.elite ? '#FACC15' : e.color;
      ctx.fillRect(bx, by, bw * ratio, 4.5);
      if (e.maxShield > 0 && e.shield > 0) {
        const sRatio = Math.max(0, Math.min(1, e.shield / e.maxShield));
        ctx.fillStyle = 'rgba(6, 18, 36, 0.9)';
        ctx.fillRect(bx, by - 4.5, bw, 3.6);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(bx, by - 4.5, bw * sRatio, 3.6);
      }
    }

    // Stun spark indicator
    if (e.stunTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 5, t * 9, t * 9 + Math.PI * 0.8);
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawBossModel(ctx: CanvasRenderingContext2D, e: EnemyEntity, t: number, flash: boolean): void {
  const r = e.radius;
  const primary = flash ? '#FFFFFF' : e.color;
  const accent = flash ? '#FFFFFF' : e.coreColor;
  const arch = e.bossArchetype ?? 'omega';

  // 1. Menacing aura halo ring
  if (!flash) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = hexWithAlpha(e.color, 0.25 + 0.12 * Math.sin(t * 5));
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (arch === 'vortex') {
    // 2. LEVIATÃ DO VAZIO: Tri-Wing Void Reaper with twin accretion rings & plasma wing tips
    ctx.save();
    ctx.rotate(t * 0.9);
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.fillStyle = flash ? '#FFFFFF' : '#1E0B3B';
      ctx.strokeStyle = primary;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.32, -16);
      ctx.quadraticCurveTo(r * 1.32, -r * 0.58, r * 1.2, r * 0.68);
      ctx.quadraticCurveTo(r * 0.72, 0, r * 0.32, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing wing-tip singularity orbs
      if (!flash) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(r * 1.15, r * 0.58, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();

    if (!flash) {
      ctx.save();
      ctx.rotate(-t * 1.8);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.save();
      ctx.rotate(t * 2.4);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = flash ? '#FFFFFF' : '#090214';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (arch === 'titan') {
    // 3. COLOSSO TERMÔNICO: Heavy Hexagonal Fortress with triple rail cannons & glowing furnace core
    ctx.save();
    ctx.rotate(e.angle);
    ctx.fillStyle = flash ? '#FFFFFF' : '#2C1206';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 4.2;
    drawPolygon(ctx, 6, r * 1.04);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.strokeStyle = '#FB923C';
      ctx.lineWidth = 2.2;
      drawPolygon(ctx, 6, r * 0.72);
      ctx.stroke();
    }

    // Twin heavy shoulder rail cannons with energy rails
    for (const side of [-1, 1]) {
      ctx.fillStyle = flash ? '#FFFFFF' : '#431407';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.fillRect(-r * 0.32, side * r * 0.72 - 13, r * 1.54, 26);
      ctx.strokeRect(-r * 0.32, side * r * 0.72 - 13, r * 1.54, 26);
      if (!flash) {
        ctx.fillStyle = primary;
        ctx.fillRect(r * 0.1, side * r * 0.72 - 4, r * 1.06, 8);
      }
    }
    // Heavy frontal siege prow
    ctx.fillStyle = flash ? '#FFFFFF' : primary;
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 1.24, 0);
    ctx.lineTo(r * 0.78, -r * 0.44);
    ctx.lineTo(r * 0.78, r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34 + Math.sin(t * 7) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'hypercore') {
    // 4. HIPER-NÚCLEO: 8-Petal Blazing Solar Star with orbiting solar flare rings
    ctx.save();
    ctx.rotate(t * 0.65);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 8);
      ctx.fillStyle = flash ? '#FFFFFF' : i % 2 === 0 ? '#422006' : '#713F12';
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -12);
      ctx.lineTo(r * 1.38, 0);
      ctx.lineTo(r * 0.45, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * 1.1);
    ctx.fillStyle = flash ? '#FFFFFF' : '#1C1917';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    drawPolygon(ctx, 12, r * 0.78);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (arch === 'prism') {
    // 5. COLOSSO PRISMA: Crystalline Diamond Leviathan with orbiting mirror shards
    ctx.save();
    ctx.rotate(t * 0.8);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
      ctx.strokeStyle = i % 2 === 0 ? primary : accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r * 0.7, 0);
      ctx.lineTo(r * 1.05, -20);
      ctx.lineTo(r * 1.38, 0);
      ctx.lineTo(r * 1.05, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * 0.55);
    ctx.fillStyle = flash ? '#FFFFFF' : '#0B172A';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.5;
    drawPolygon(ctx, 4, r * 0.96);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    drawPolygon(ctx, 4, r * 0.62);
    ctx.stroke();
    ctx.restore();
  } else if (arch === 'nebula') {
    // 6. NEBULA ABISSAL: Cosmic magenta/cyan star-ring with counter-rotating astral arms & orbiting moons
    ctx.save();
    ctx.rotate(t * 0.65);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const mx = Math.cos(a) * r * 1.24;
      const my = Math.sin(a) * r * 1.24;
      ctx.fillStyle = flash ? '#FFFFFF' : i % 2 === 0 ? primary : accent;
      ctx.beginPath();
      ctx.arc(mx, my, 8.5 + Math.sin(t * 6 + i) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = hexWithAlpha(accent, 0.55);
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Counter-rotating sweeping nebula vortex arms
    ctx.save();
    ctx.rotate(-t * 1.1);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.fillStyle = flash ? '#FFFFFF' : '#3B0764';
      ctx.strokeStyle = i % 2 === 0 ? primary : accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r * 0.25, -14);
      ctx.quadraticCurveTo(r * 0.85, -36, r * 1.08, 12);
      ctx.quadraticCurveTo(r * 0.68, 22, r * 0.25, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.fillStyle = flash ? '#FFFFFF' : '#1E0836';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34 + Math.sin(t * 8) * 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === 'chronos') {
    // 7. CRONOS MECÂNICO: Giant gold & teal clockwork gear dreadnought with spinning clock hands
    ctx.save();
    ctx.rotate(t * 0.42);
    const teeth = 12;
    ctx.fillStyle = flash ? '#FFFFFF' : '#451A03';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i * Math.PI) / teeth;
      const rad = i % 2 === 0 ? r * 1.18 : r * 0.94;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Inner dial face
    ctx.fillStyle = flash ? '#FFFFFF' : '#0F172A';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 12 clock hour tick marks
    if (!flash) {
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.63, Math.sin(a) * r * 0.63);
        ctx.lineTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74);
        ctx.stroke();
      }
    }

    // Hour & Minute laser clock hands
    ctx.save();
    ctx.rotate(t * 0.45);
    ctx.fillStyle = flash ? '#FFFFFF' : '#F59E0B';
    ctx.fillRect(-5, -r * 0.48, 10, r * 0.52);
    ctx.restore();

    ctx.save();
    ctx.rotate(t * 1.85);
    ctx.fillStyle = flash ? '#FFFFFF' : '#2DD4BF';
    ctx.fillRect(-3.5, -r * 0.68, 7, r * 0.72);
    ctx.restore();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === 'eclipse') {
    // 8. ECLIPSE PRIMORDIAL: Total solar eclipse ring with molten amber flares & obsidian core
    ctx.save();
    ctx.rotate(t * 0.48);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      const rad = i % 2 === 0 ? r * 1.3 : r * 0.98;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = flash ? '#FFFFFF' : 'rgba(245, 158, 11, 0.22)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = flash ? '#FFFFFF' : '#09090B';
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner crescent eclipse rim
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, -Math.PI * 0.6, Math.PI * 0.6);
    ctx.stroke();
  } else if (arch === 'leviathan') {
    // 9. LEVIATÃ CÓSMICO: Armored teal sea-serpent citadel with rotating hydro fins
    ctx.save();
    ctx.rotate(-t * 0.35);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillStyle = flash ? '#FFFFFF' : '#042F2E';
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -12);
      ctx.lineTo(r * 1.32, 0);
      ctx.lineTo(r * 0.72, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.fillStyle = flash ? '#FFFFFF' : '#134E4A';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.8;
    drawPolygon(ctx, 10, r * 0.9);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#5EEAD4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.56, t * 1.2, t * 1.2 + Math.PI * 1.4);
    ctx.stroke();
  } else if (arch === 'seraph') {
    // 10. SERAFIM DO CAOS: Six-winged rose-gold celestial destroyer with dual halo rings
    ctx.save();
    ctx.rotate(t * 0.32);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.fillStyle = flash ? '#FFFFFF' : 'rgba(251, 113, 133, 0.32)';
      ctx.strokeStyle = '#FFF1F2';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.35, 0);
      ctx.lineTo(r * 1.02, -r * 0.34);
      ctx.lineTo(r * 1.4, 0);
      ctx.lineTo(r * 1.02, r * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = flash ? '#FFFFFF' : '#4C0519';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    drawPolygon(ctx, 6, r * 0.68);
    ctx.fill();
    ctx.stroke();
  } else if (arch === 'cyberking') {
    // 11. IMPERADOR QUÂNTICO: Lime & cyan digital crown fortress with counter-spinning circuit rings
    ctx.save();
    ctx.rotate(t * 0.5);
    ctx.fillStyle = flash ? '#FFFFFF' : '#1A2E05';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.8;
    drawPolygon(ctx, 8, r * 1.04);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * 0.8);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.strokeRect(-r * 0.66, -r * 0.66, r * 1.32, r * 1.32);
    ctx.restore();

    // Glowing crown spikes on top
    ctx.save();
    ctx.rotate(e.angle + Math.PI * 0.5);
    ctx.fillStyle = flash ? '#FFFFFF' : '#A3E635';
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.5);
    ctx.lineTo(-r * 0.32, -r * 1.15);
    ctx.lineTo(0, -r * 0.82);
    ctx.lineTo(r * 0.32, -r * 1.15);
    ctx.lineTo(r * 0.45, -r * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (arch === 'apocalypse') {
    // 12. DEVASTADOR ÔMEGA: Burning magma-orange obliteration citadel with spinning blade ring
    ctx.save();
    ctx.rotate(t * 0.95);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillStyle = flash ? '#FFFFFF' : '#7C2D12';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.82, -11);
      ctx.lineTo(r * 1.38, -4);
      ctx.lineTo(r * 1.16, 15);
      ctx.lineTo(r * 0.82, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.fillStyle = flash ? '#FFFFFF' : '#431407';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 4.4;
    drawPolygon(ctx, 12, r * 0.92);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55 + Math.sin(t * 10) * 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (arch === 'valkyrie') {
    // 13. VALQUÍRIA ASTRAL: Radiant sky-cyan & white feathered wing citadel with halo crest
    ctx.save();
    ctx.rotate(t * 0.36);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2);
      ctx.fillStyle = flash ? '#FFFFFF' : 'rgba(56, 189, 248, 0.35)';
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(r * 0.25, 0);
      ctx.lineTo(r * 0.96, -r * 0.42);
      ctx.lineTo(r * 1.44, 0);
      ctx.lineTo(r * 0.96, r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.fillStyle = flash ? '#FFFFFF' : '#0C4A6E';
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 4;
    drawPolygon(ctx, 8, r * 0.8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
    ctx.stroke();
  } else if (arch === 'obsidianlord') {
    // 14. LORDE DE OBSIDIANA: Jagged violet-crimson crystal sovereign with dual orbit shards
    ctx.save();
    ctx.rotate(-t * 0.55);
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E1B4B';
    ctx.strokeStyle = '#9333EA';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r * 1.32 : r * 0.82;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = flash ? '#FFFFFF' : '#4C0519';
    ctx.strokeStyle = '#F43F5E';
    ctx.lineWidth = 3.2;
    drawPolygon(ctx, 6, r * 0.64);
    ctx.fill();
    ctx.stroke();
  } else if (arch === 'supernova') {
    // 15. SUPERNOVA REX: Blazing golden-rose star core with twin spinning corona rings
    ctx.save();
    ctx.rotate(t * 0.85);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.38, r * 0.6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.32, r * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = flash ? '#FFFFFF' : '#78350F';
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (arch === 'celestial') {
    // 16. IMPERADOR CELESTIAL: Radiant golden-white sun mandala with 8 spear rays
    ctx.save();
    ctx.rotate(t * 0.42);
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.fillStyle = flash ? '#FFFFFF' : 'rgba(253, 224, 71, 0.32)';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.55, -r * 0.14);
      ctx.lineTo(r * 1.48, 0);
      ctx.lineTo(r * 0.55, r * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#713F12';
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 4.2;
    drawPolygon(ctx, 8, r * 0.82);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === 'voidtitan') {
    // 17. TITÃ DO VAZIO: Swirling abyssal violet hexagon with dual black-hole rings
    ctx.save();
    ctx.rotate(-t * 0.65);
    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.42, r * 0.62, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7C3AED';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.38, r * 0.6, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#0F0728';
    ctx.strokeStyle = '#A855F7';
    ctx.lineWidth = 4.4;
    drawPolygon(ctx, 6, r * 0.86);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E879F9';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === 'infernox') {
    // 18. INFERNOX SUPREMO: Blazing volcanic crimson star with molten armor plates
    ctx.save();
    ctx.rotate(t * 0.5);
    ctx.fillStyle = flash ? '#FFFFFF' : '#450A0A';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const rad = i % 2 === 0 ? r * 1.38 : r * 0.78;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === 'glacialrex') {
    // 19. GLACIAL REX: Crystalline cyan snowflake fortress with gleaming prism facets
    ctx.save();
    ctx.rotate(t * 0.3);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.fillStyle = flash ? '#FFFFFF' : 'rgba(34, 211, 238, 0.35)';
      ctx.strokeStyle = '#ECFEFF';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(r * 0.35, 0);
      ctx.lineTo(r * 0.9, -r * 0.28);
      ctx.lineTo(r * 1.44, 0);
      ctx.lineTo(r * 0.9, r * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 4;
    drawPolygon(ctx, 6, r * 0.72);
    ctx.fill();
    ctx.stroke();
  } else if (arch === 'omegacrown') {
    // 20. COROA ÔMEGA: Prismatic magenta-cyan sovereign crown with orbiting jewel nodes
    ctx.save();
    ctx.rotate(-t * 0.48);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.24, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = i % 2 === 0 ? '#F472B6' : '#38BDF8';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 1.24, Math.sin(a) * r * 1.24, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#500724';
    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 4.2;
    drawPolygon(ctx, 10, r * 0.88);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    drawPolygon(ctx, 5, r * 0.42);
    ctx.fill();
  } else if (arch === 'solarempress') {
    ctx.save(); ctx.rotate(t * 0.52);
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 4);
      ctx.fillStyle = flash ? '#FFFFFF' : '#FB923C';
      ctx.beginPath(); ctx.moveTo(r * 0.72, -10); ctx.lineTo(r * 1.32, 0); ctx.lineTo(r * 0.72, 10); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#431407'; ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 4.2;
    drawPolygon(ctx, 8, r * 0.78); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  } else if (arch === 'abyssleviathan') {
    ctx.save(); ctx.rotate(-t * 0.42);
    ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 3.6;
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; ctx.beginPath(); ctx.arc(0, 0, r * 1.18, a, a + 0.9); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#172554'; ctx.strokeStyle = '#3B82F6'; ctx.lineWidth = 4.4;
    drawPolygon(ctx, 7, r * 0.88); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#22D3EE'; drawPolygon(ctx, 3, r * 0.42); ctx.fill();
  } else if (arch === 'stormtitan') {
    ctx.save(); ctx.rotate(t * 0.9);
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.4;
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; ctx.beginPath(); ctx.arc(0, 0, r * 1.26, a, a + 0.45); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#422006'; ctx.strokeStyle = '#EAB308'; ctx.lineWidth = 4.5;
    drawPolygon(ctx, 6, r * 0.9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; drawPolygon(ctx, 4, r * 0.4); ctx.fill();
  } else if (arch === 'crimsonshogun') {
    ctx.save(); ctx.rotate(-t * 0.72);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 2);
      ctx.fillStyle = flash ? '#FFFFFF' : '#DC2626';
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(r * 1.38, 0); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#450A0A'; ctx.strokeStyle = '#FECACA'; ctx.lineWidth = 4.0;
    drawPolygon(ctx, 8, r * 0.74); ctx.fill(); ctx.stroke();
  } else if (arch === 'crystalseraph') {
    ctx.save(); ctx.rotate(t * 0.55);
    ctx.fillStyle = flash ? '#FFFFFF' : 'rgba(103, 232, 249, 0.25)'; ctx.strokeStyle = '#67E8F9'; ctx.lineWidth = 3.0;
    for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate((i * Math.PI) / 3); drawPolygon(ctx, 4, r * 0.56); ctx.translate(r * 0.58, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#164E63'; ctx.strokeStyle = '#F5D0FE'; ctx.lineWidth = 4.0;
    drawPolygon(ctx, 6, r * 0.72); ctx.fill(); ctx.stroke();
  } else if (arch === 'ironoverlord') {
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E293B'; ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 5.2;
    drawPolygon(ctx, 8, r * 0.98); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#F97316'; ctx.lineWidth = 3.6;
    drawPolygon(ctx, 4, r * 0.65); ctx.stroke();
    ctx.fillStyle = '#F97316'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (arch === 'nebulawitch') {
    ctx.save(); ctx.rotate(t * 0.8);
    ctx.strokeStyle = '#A78BFA'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.32, r * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.32, r * 0.52, Math.PI / 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#4A044E'; ctx.strokeStyle = '#D946EF'; ctx.lineWidth = 4.2;
    drawPolygon(ctx, 6, r * 0.78); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E9D5FF'; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();
  } else if (arch === 'frostmonarch') {
    ctx.save(); ctx.rotate(-t * 0.5);
    ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 3.2;
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#0C4A6E'; ctx.strokeStyle = '#0EA5E9'; ctx.lineWidth = 4.2;
    drawPolygon(ctx, 6, r * 0.82); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; drawPolygon(ctx, 3, r * 0.42); ctx.fill();
  } else if (arch === 'chaosgod') {
    ctx.save(); ctx.rotate(t * 1.1);
    for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; ctx.fillStyle = i % 2 === 0 ? '#F43F5E' : '#A855F7'; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18, 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#2E1065'; ctx.strokeStyle = '#F43F5E'; ctx.lineWidth = 4.5;
    drawPolygon(ctx, 5, r * 0.9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#A855F7'; drawPolygon(ctx, 5, r * 0.45); ctx.fill();
  } else if (arch === 'eternitycore') {
    ctx.save(); ctx.rotate(t * 0.65);
    ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(0, 0, r * 1.3, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(-t * 1.3); ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 3.2; drawPolygon(ctx, 8, r * 1.08); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = flash ? '#FFFFFF' : '#422006'; ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 4.4;
    drawPolygon(ctx, 12, r * 0.8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
  } else {
    // 1. SENTINELA ÔMEGA (classic armored dreadnought)
    ctx.save();
    ctx.rotate(t * 0.55);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 6);
      ctx.fillStyle = flash ? '#FFFFFF' : '#260818';
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 1.08, -14);
      ctx.lineTo(r * 1.26, -9);
      ctx.lineTo(r * 1.26, 9);
      ctx.lineTo(r * 1.08, 14);
      ctx.lineTo(r * 1.02, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-t * 0.38);
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E0819';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 4;
    drawPolygon(ctx, 8, r * 0.94);
    ctx.fill();
    ctx.stroke();

    if (!flash) {
      ctx.fillStyle = '#330C28';
      ctx.strokeStyle = hexWithAlpha(primary, 0.65);
      ctx.lineWidth = 2;
      drawPolygon(ctx, 8, r * 0.7);
      ctx.fill();
      ctx.stroke();
    }

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const px = Math.cos(a) * r * 0.84;
      const py = Math.sin(a) * r * 0.84;
      ctx.fillStyle = flash ? '#FFFFFF' : '#0F172A';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(px, py, 5.2 + Math.sin(t * 9 + i) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(e.angle);
    ctx.fillStyle = flash ? '#FFFFFF' : '#140512';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.8;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(r * 0.18, side * r * 0.36);
      ctx.lineTo(r * 0.92, side * r * 0.5);
      ctx.lineTo(r * 1.08, side * r * 0.28);
      ctx.lineTo(r * 0.62, side * r * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Central blazing iris core shared cleanly with per-archetype color
  ctx.save();
  ctx.rotate(e.angle);
  ctx.fillStyle = flash ? '#FFFFFF' : '#0F172A';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.2;
  drawPolygon(ctx, 6, r * 0.42);
  ctx.fill();
  ctx.stroke();

  const pulse = 1 + 0.16 * Math.sin(t * (9 + (e.bossPhase ?? 1) * 3));
  ctx.fillStyle = flash ? '#FFFFFF' : accent;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.27 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(r * 0.05, 0, r * 0.12 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Golden hexagonal phase-transition armor dome when shielded!
  if ((e.bossShieldTimer ?? 0) > 0 && !flash) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.rotate(t * 1.8);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
    ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
    ctx.lineWidth = 4;
    drawPolygon(ctx, 6, r * 1.42);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawEscortDrones(ctx: CanvasRenderingContext2D, player: PlayerState, t: number): void {
  const lv = player.upgrades.drone;
  if (lv <= 0) return;
  const count = lv >= 5 ? 4 : lv >= 4 ? 3 : lv >= 2 ? 2 : 1;
  const orbitR = 48;

  ctx.save();
  for (let i = 0; i < count; i++) {
    const a = player.droneAngle + (i * Math.PI * 2) / count;
    const dx = player.x + Math.cos(a) * orbitR;
    const dy = player.y + Math.sin(a) * orbitR + Math.sin(t * 6 + i) * 2.5;

    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(player.aimAngle);

    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    ctx.fillStyle = '#082038';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -8);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(1, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawTurrets(ctx: CanvasRenderingContext2D, turrets: TurretEntity[], t: number): void {
  if (turrets.length === 0) return;
  ctx.save();
  for (const tr of turrets) {
    const ratio = Math.max(0, tr.life / tr.maxLife);
    ctx.save();
    ctx.translate(tr.x, tr.y);

    // Life duration arc ring
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.3)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#A78BFA';
    ctx.beginPath();
    ctx.arc(0, 0, 22, -Math.PI * 0.5, -Math.PI * 0.5 + ratio * Math.PI * 2);
    ctx.stroke();

    // Base tripod hexagon
    ctx.fillStyle = '#1E1138';
    ctx.strokeStyle = '#C4B5FD';
    ctx.lineWidth = 2;
    drawPolygon(ctx, 6, 13);
    ctx.fill();
    ctx.stroke();

    // Rotating cannon head
    ctx.rotate(tr.angle);
    ctx.fillStyle = '#EDE9FE';
    if (tr.burst >= 2) {
      ctx.fillRect(4, -5, 14, 3.2);
      ctx.fillRect(4, 1.8, 14, 3.2);
    } else {
      ctx.fillRect(4, -2.2, 14, 4.4);
    }
    ctx.fillStyle = '#A78BFA';
    ctx.beginPath();
    ctx.arc(0, 0, 6 + Math.sin(t * 10) * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawLightningPillars(ctx: CanvasRenderingContext2D, pillars: LightningPillar[], t: number): void {
  if (pillars.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const pl of pillars) {
    const alpha = Math.max(0, pl.life / pl.maxLife);
    const w = pl.radius * 0.65 * (0.4 + 0.6 * alpha);

    // Towering sky-to-ground bolt shaft
    const grad = ctx.createLinearGradient(pl.x - w, pl.y, pl.x + w, pl.y);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0)');
    grad.addColorStop(0.5, `rgba(253, 224, 71, ${alpha * 0.68})`);
    grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(pl.x - w, pl.y - 680, w * 2, 680);

    // Blazing white inner beam core
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.92})`;
    ctx.fillRect(pl.x - Math.max(2, w * 0.2), pl.y - 680, Math.max(4, w * 0.4), 680);

    // Scorched target blast circle
    ctx.strokeStyle = `rgba(254, 240, 138, ${alpha})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(pl.x, pl.y, pl.radius * (1.05 - alpha * 0.15), pl.radius * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Jagged inner spark flickers
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(pl.x + Math.sin(t * 70 + pl.x) * 14, pl.y - 320);
    ctx.lineTo(pl.x - Math.cos(t * 60 + pl.y) * 18, pl.y - 160);
    ctx.lineTo(pl.x + Math.sin(t * 80) * 10, pl.y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBlades(ctx: CanvasRenderingContext2D, blades: BladeEntity[], t: number): void {
  if (blades.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const b of blades) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.spin + t * 2);

    // Outer luminous ring
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Twin razor curved energy scythes
    ctx.fillStyle = '#2DD4BF';
    ctx.strokeStyle = '#CCFBF1';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.quadraticCurveTo(b.radius * 0.85, -b.radius * 0.9, b.radius * 1.15, 0);
      ctx.quadraticCurveTo(b.radius * 0.45, -b.radius * 0.12, 0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawMissiles(ctx: CanvasRenderingContext2D, missiles: MissileEntity[], t: number): void {
  if (missiles.length === 0) return;
  ctx.save();
  for (const m of missiles) {
    // Exhaust trail ribbon
    if (m.trail.length > 1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 1; i < m.trail.length; i++) {
        const alpha = (i / m.trail.length) * 0.55;
        ctx.strokeStyle = `rgba(251, 146, 60, ${alpha})`;
        ctx.lineWidth = 1.5 + (i / m.trail.length) * 4.5;
        ctx.beginPath();
        ctx.moveTo(m.trail[i - 1].x, m.trail[i - 1].y);
        ctx.lineTo(m.trail[i].x, m.trail[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Missile body
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-8, 0, 3.5 + Math.sin(t * 40) * 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#F97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-2, -4.5);
    ctx.lineTo(-8, -3.5);
    ctx.lineTo(-8, 3.5);
    ctx.lineTo(-2, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FED7AA';
    ctx.beginPath();
    ctx.arc(3, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawBullets(
  ctx: CanvasRenderingContext2D,
  bullets: BulletEntity[],
  camX: number,
  camY: number,
  halfW: number,
  halfH: number
): void {
  if (bullets.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const b of bullets) {
    if (b.x < camX - halfW - 40 || b.x > camX + halfW + 40 || b.y < camY - halfH - 40 || b.y > camY + halfH + 40) {
      continue;
    }

    if (b.fromEnemy) {
      // High-visibility enemy plasma orb (red/lime warning)
      ctx.fillStyle = hexWithAlpha(b.color, 0.35);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.48, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.isPrismShard) {
      // Ricocheting crystalline cyan/magenta prism shard
      const ang = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.fillStyle = hexWithAlpha('#E879F9', 0.38);
      ctx.beginPath();
      ctx.moveTo(b.radius * 2.5, 0);
      ctx.lineTo(0, -b.radius * 1.45);
      ctx.lineTo(-b.radius * 1.9, 0);
      ctx.lineTo(0, b.radius * 1.45);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(b.radius * 1.8, 0);
      ctx.lineTo(0, -b.radius * 0.9);
      ctx.lineTo(-b.radius * 1.2, 0);
      ctx.lineTo(0, b.radius * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // Sleek luminous player bolt with motion trail
      const dx = b.x - b.prevX;
      const dy = b.y - b.prevY;
      ctx.strokeStyle = hexWithAlpha(b.color, 0.45);
      ctx.lineWidth = b.radius * 2.2;
      ctx.beginPath();
      ctx.moveTo(b.prevX - dx * 0.9, b.prevY - dy * 0.9);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = b.radius * 1.0;
      ctx.beginPath();
      ctx.moveTo(b.prevX, b.prevY);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawLasers(ctx: CanvasRenderingContext2D, lasers: LaserBeam[], t: number): void {
  if (lasers.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const l of lasers) {
    const ratio = Math.max(0, l.life / l.maxLife);
    const flicker = 0.85 + 0.3 * Math.sin(t * 90 + l.angle * 5);

    // Outer magenta-gold plasma bloom
    ctx.strokeStyle = `rgba(232, 121, 249, ${ratio * 0.55})`;
    ctx.lineWidth = l.width * 2.4 * flicker;
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo(l.x2, l.y2);
    ctx.stroke();

    // Mid cyan-gold laser
    ctx.strokeStyle = hexWithAlpha(l.color, ratio * 0.9);
    ctx.lineWidth = l.width * 1.15 * flicker;
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo(l.x2, l.y2);
    ctx.stroke();

    // Razor white core
    ctx.strokeStyle = `rgba(255, 255, 255, ${ratio})`;
    ctx.lineWidth = Math.max(2, l.width * 0.42);
    ctx.beginPath();
    ctx.moveTo(l.x1, l.y1);
    ctx.lineTo(l.x2, l.y2);
    ctx.stroke();

    // Emitter flare
    ctx.fillStyle = `rgba(254, 240, 138, ${ratio * 0.9})`;
    ctx.beginPath();
    ctx.arc(l.x1, l.y1, l.width * 0.95 * flicker, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawChainArcs(ctx: CanvasRenderingContext2D, chains: ChainArc[]): void {
  if (chains.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const c of chains) {
    if (c.points.length < 2) continue;
    const alpha = Math.max(0, c.life / c.maxLife);

    ctx.strokeStyle = hexWithAlpha(c.color, alpha * 0.55);
    ctx.lineWidth = c.width * 2.4;
    ctx.beginPath();
    ctx.moveTo(c.points[0].x, c.points[0].y);
    for (let i = 1; i < c.points.length; i++) {
      ctx.lineTo(c.points[i].x, c.points[i].y);
    }
    ctx.stroke();

    ctx.strokeStyle = `rgba(240, 249, 255, ${alpha})`;
    ctx.lineWidth = Math.max(1.2, c.width * 0.7);
    ctx.beginPath();
    ctx.moveTo(c.points[0].x, c.points[0].y);
    for (let i = 1; i < c.points.length; i++) {
      ctx.lineTo(c.points[i].x, c.points[i].y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  if (particles.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of particles) {
    const ratio = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = hexWithAlpha(p.color, ratio);
    const sz = p.size * (0.4 + 0.6 * ratio);
    if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'square') {
      ctx.fillRect(p.x - sz, p.y - sz, sz * 2, sz * 2);
    } else if (p.shape === 'spark') {
      ctx.strokeStyle = hexWithAlpha(p.color, ratio);
      ctx.lineWidth = Math.max(1.2, sz * 0.55);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]): void {
  if (texts.length === 0) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const ft of texts) {
    const ratio = Math.max(0, ft.life / ft.maxLife);
    const pop = ratio > 0.8 ? 1 + (ratio - 0.8) * 1.4 : 1;
    ctx.globalAlpha = Math.min(1, ratio * 1.6);
    ctx.font = `700 ${Math.round(ft.size * pop)}px "Cascadia Mono", Consolas, ui-monospace, monospace`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(5, 10, 19, 0.88)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.restore();
}

function drawScreenVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  hitVignette: number,
  evolved: boolean,
  t: number,
  waveAccent: string
): void {
  const outerR = Math.hypot(width, height) * 0.62;
  const g = ctx.createRadialGradient(width * 0.5, height * 0.5, outerR * 0.45, width * 0.5, height * 0.5, outerR);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(2, 6, 14, 0.6)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient rim glow tinted by active wave ability
  const waveRim = ctx.createRadialGradient(width * 0.5, height * 0.5, outerR * 0.62, width * 0.5, height * 0.5, outerR);
  waveRim.addColorStop(0, 'rgba(0,0,0,0)');
  waveRim.addColorStop(1, hexWithAlpha(waveAccent, 0.065));
  ctx.fillStyle = waveRim;
  ctx.fillRect(0, 0, width, height);

  if (evolved) {
    const pulse = 0.04 + 0.025 * Math.sin(t * 4);
    const eg = ctx.createRadialGradient(width * 0.5, height * 0.5, outerR * 0.55, width * 0.5, height * 0.5, outerR);
    eg.addColorStop(0, 'rgba(0,0,0,0)');
    eg.addColorStop(1, `rgba(250, 204, 21, ${pulse})`);
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, width, height);
  }

  if (hitVignette > 0.01) {
    const hg = ctx.createRadialGradient(width * 0.5, height * 0.5, outerR * 0.42, width * 0.5, height * 0.5, outerR);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(1, `rgba(244, 63, 94, ${hitVignette * 0.52})`);
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, width, height);
  }
}

function drawOffscreenIndicators(ctx: CanvasRenderingContext2D, s: RenderContextState): void {
  const halfW = s.width * 0.5;
  const halfH = s.height * 0.5;
  const margin = 38;

  const targets: { x: number; y: number; color: string; label: string }[] = [];
  for (const e of s.enemies) {
    if (e.kind === 'boss') {
      targets.push({ x: e.x, y: e.y, color: '#F43F5E', label: 'CHEFE' });
    } else if (e.kind === 'miniboss') {
      targets.push({ x: e.x, y: e.y, color: e.color, label: 'MINI' });
    }
  }
  for (const p of s.pickups) {
    if (p.kind === 'chest') {
      targets.push({ x: p.x, y: p.y, color: '#FACC15', label: 'BAÚ' });
    }
  }

  for (const tgt of targets) {
    const sx = tgt.x - s.camX + halfW;
    const sy = tgt.y - s.camY + halfH;
    if (sx > 24 && sx < s.width - 24 && sy > 24 && sy < s.height - 24) continue;

    const angle = Math.atan2(tgt.y - s.camY, tgt.x - s.camX);
    const ix = Math.max(margin, Math.min(s.width - margin, halfW + Math.cos(angle) * (halfW - margin)));
    const iy = Math.max(margin + 56, Math.min(s.height - margin, halfH + Math.sin(angle) * (halfH - margin - 20)));

    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(angle);
    ctx.fillStyle = tgt.color;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-9, -9);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-9, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.font = '700 10px "Bahnschrift", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = tgt.color;
    ctx.fillText(tgt.label, ix, iy + 20);
    ctx.restore();
  }
}

function drawJoystick(ctx: CanvasRenderingContext2D, j: JoystickState): void {
  const maxR = 52;
  ctx.save();
  // Outer base ring
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(j.originX, j.originY, maxR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner direction guide line
  const kx = j.originX + j.dx * maxR;
  const ky = j.originY + j.dy * maxR;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(j.originX, j.originY);
  ctx.lineTo(kx, ky);
  ctx.stroke();

  // Thumb knob
  ctx.fillStyle = 'rgba(34, 211, 238, 0.85)';
  ctx.beginPath();
  ctx.arc(kx, ky, 20, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ECFEFF';
  ctx.beginPath();
  ctx.arc(kx, ky, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPolygon(ctx: CanvasRenderingContext2D, sides: number, radius: number): void {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = (i * Math.PI * 2) / sides;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function hexWithAlpha(hex: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

function drawBlackHoles(
  ctx: CanvasRenderingContext2D,
  blackHoles: BlackHoleEntity[],
  t: number
): void {
  if (blackHoles.length === 0) return;
  ctx.save();
  for (const bh of blackHoles) {
    const ratio = Math.max(0, bh.life / Math.max(0.01, bh.maxLife));
    const r = bh.radius * (0.7 + 0.3 * Math.min(1, ratio * 3));
    const grad = ctx.createRadialGradient(bh.x, bh.y, 6, bh.x, bh.y, r);
    grad.addColorStop(0, 'rgba(3, 2, 12, 0.96)');
    grad.addColorStop(0.28, 'rgba(88, 28, 135, 0.72)');
    grad.addColorStop(0.68, 'rgba(168, 85, 247, 0.24)');
    grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bh.x, bh.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(bh.x, bh.y);
    ctx.rotate(t * 4.5);
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(16, r * 0.42), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  ctx.restore();
}

function drawHealTethers(ctx: CanvasRenderingContext2D, tethers: HealTether[]): void {
  if (tethers.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const ht of tethers) {
    const a = Math.max(0, ht.life / Math.max(0.01, ht.maxLife));
    ctx.strokeStyle = `rgba(52, 211, 153, ${a.toFixed(2)})`;
    ctx.lineWidth = 4 * a;
    ctx.beginPath();
    ctx.moveTo(ht.x1, ht.y1);
    ctx.lineTo(ht.x2, ht.y2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(209, 250, 229, ${a.toFixed(2)})`;
    ctx.lineWidth = 1.6 * a;
    ctx.stroke();
  }
  ctx.restore();
}

function drawLootCrates(ctx: CanvasRenderingContext2D, crates: LootCrate[], t: number): void {
  if (crates.length === 0) return;
  ctx.save();
  for (const c of crates) {
    const bob = Math.sin(t * 4 + c.bobPhase) * 3;
    const flash = c.hitFlash > 0;
    ctx.save();
    ctx.translate(c.x, c.y + bob);

    ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
    ctx.beginPath();
    ctx.arc(0, 0, c.radius * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = flash ? '#FFFFFF' : '#422006';
    ctx.strokeStyle = flash ? '#FFFFFF' : '#FACC15';
    ctx.lineWidth = 2.6;
    roundRect(ctx, -c.radius, -c.radius, c.radius * 2, c.radius * 2, 6);
    ctx.fill();
    ctx.stroke();

    // Diagonal golden cross straps
    if (!flash) {
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-c.radius + 5, -c.radius + 5);
      ctx.lineTo(c.radius - 5, c.radius - 5);
      ctx.moveTo(c.radius - 5, -c.radius + 5);
      ctx.lineTo(-c.radius + 5, c.radius - 5);
      ctx.stroke();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (c.hp < c.maxHp) {
      const bw = 34;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(-bw * 0.5, -c.radius - 10, bw, 4);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-bw * 0.5, -c.radius - 10, bw * Math.max(0, c.hp / c.maxHp), 4);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawSawBlades(ctx: CanvasRenderingContext2D, player: PlayerState, t: number): void {
  const lv = player.upgrades.saw;
  if (lv <= 0) return;
  const count = lv >= 5 ? 4 : lv >= 3 ? 3 : lv >= 2 ? 2 : 1;
  const orbitR = 104 + lv * 6;
  const sawR = 14 + lv * 1.5;

  ctx.save();
  // Subtle orbit ring guide
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(player.x, player.y, orbitR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < count; i++) {
    const a = player.sawAngle + (i * Math.PI * 2) / count;
    const sx = player.x + Math.cos(a) * orbitR;
    const sy = player.y + Math.sin(a) * orbitR;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(t * 14 * (i % 2 === 0 ? 1 : -1));

    ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, sawR * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Jagged buzzsaw teeth
    ctx.fillStyle = '#4C0519';
    ctx.strokeStyle = lv >= 5 ? '#FACC15' : '#FB7185';
    ctx.lineWidth = 2;
    const teeth = 8;
    ctx.beginPath();
    for (let k = 0; k < teeth * 2; k++) {
      const ta = (k * Math.PI) / teeth;
      const rad = k % 2 === 0 ? sawR * 1.12 : sawR * 0.65;
      const px = Math.cos(ta) * rad;
      const py = Math.sin(ta) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFE4E6';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawMiniBossModel(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  t: number,
  flash: boolean
): void {
  const r = e.radius;
  const primary = flash ? '#FFFFFF' : e.color;
  const accent = flash ? '#FFFFFF' : e.coreColor;
  const arch = e.miniBossArchetype ?? 'executor';

  // Pulsing mini-boss warning aura halo
  if (!flash) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = hexWithAlpha(e.color, 0.28 + 0.14 * Math.sin(t * 7));
    ctx.lineWidth = 4.5;
    ctx.setLineDash([12, 8]);
    ctx.rotate(t * 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (arch === 'executor') {
    // Crimson X-blade assassin with sweeping dual scythe wings
    ctx.save();
    ctx.rotate(e.angle);

    // Swept scythe blades
    ctx.fillStyle = flash ? '#FFFFFF' : '#450A0A';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.8;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(r * 0.15, side * r * 0.28);
      ctx.quadraticCurveTo(r * 0.95, side * r * 0.85, r * 1.32, side * r * 0.35);
      ctx.quadraticCurveTo(r * 0.65, side * r * 1.22, -r * 0.68, side * r * 0.95);
      ctx.lineTo(-r * 0.25, side * r * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Razor central fuselage
    ctx.fillStyle = flash ? '#FFFFFF' : '#7F1D1D';
    ctx.beginPath();
    ctx.moveTo(r * 1.18, 0);
    ctx.lineTo(-r * 0.25, -r * 0.56);
    ctx.lineTo(-r * 0.95, 0);
    ctx.lineTo(-r * 0.25, r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Burning crimson visor core
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(r * 0.62, 0);
    ctx.lineTo(0, -r * 0.24);
    ctx.lineTo(-r * 0.24, 0);
    ctx.lineTo(0, r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (arch === 'tesla') {
    // Cyan spinning tri-coil electric turret with glowing arc halo
    ctx.save();
    ctx.rotate(t * 2.1);

    // Outer crackling electric arcs between the 3 coils
    if (!flash) {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        const a1 = (i * Math.PI * 2) / 3;
        const a2 = ((i + 1) * Math.PI * 2) / 3;
        const x1 = Math.cos(a1) * r * 0.98;
        const y1 = Math.sin(a1) * r * 0.98;
        const x2 = Math.cos(a2) * r * 0.98;
        const y2 = Math.sin(a2) * r * 0.98;
        const mx = (x1 + x2) * 0.5 + Math.cos((a1 + a2) * 0.5) * Math.sin(t * 26 + i * 2) * 8;
        const my = (y1 + y2) * 0.5 + Math.sin((a1 + a2) * 0.5) * Math.sin(t * 26 + i * 2) * 8;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(mx, my, x2, y2);
        ctx.stroke();
      }
    }

    // 3 heavy Tesla coil arms
    ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3);
      ctx.fillRect(0, -7, r * 0.95, 14);
      ctx.strokeRect(0, -7, r * 0.95, 14);
      ctx.fillStyle = flash ? '#FFFFFF' : '#A5F3FC';
      ctx.beginPath();
      ctx.arc(r * 0.98, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
      ctx.restore();
    }

    // Armored hexagonal hub + white-cyan plasma core
    ctx.fillStyle = flash ? '#FFFFFF' : '#0E7490';
    drawPolygon(ctx, 6, r * 0.56);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'colossus') {
    // Massive amber octagonal hammer juggernaut with heavy shoulder rams
    ctx.save();
    ctx.rotate(e.angle);

    // Dual reinforced shoulder battering rams
    ctx.fillStyle = flash ? '#FFFFFF' : '#78350F';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    for (const side of [-1, 1]) {
      roundRect(ctx, -r * 0.45, side * r * 0.62 - 9, r * 1.15, 18, 4);
      ctx.fill();
      ctx.stroke();

      // Glowing amber hazard stripes
      if (!flash) {
        ctx.fillStyle = '#FCD34D';
        ctx.fillRect(r * 0.48, side * r * 0.62 - 6, 8, 12);
        ctx.fillStyle = '#78350F';
      }
    }

    // Main octagonal siege hull
    ctx.fillStyle = flash ? '#FFFFFF' : '#451A03';
    drawPolygon(ctx, 8, r * 0.92);
    ctx.fill();
    ctx.stroke();

    // Inner seismic anvil ring
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2.2;
    drawPolygon(ctx, 8, r * 0.56);
    ctx.stroke();

    // Glowing furnace core
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32 + Math.sin(t * 9) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'mirage') {
    // Mirage: emerald floating diamond prism surrounded by orbiting decoy shards
    ctx.save();
    // Orbiting decoy shards
    for (let i = 0; i < 4; i++) {
      const a = t * 2.4 + (i * Math.PI) / 2;
      const sx = Math.cos(a) * r * 1.08;
      const sy = Math.sin(a) * r * 1.08;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a + Math.PI * 0.25);
      ctx.fillStyle = flash ? '#FFFFFF' : 'rgba(52, 211, 153, 0.35)';
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(0, -6);
      ctx.lineTo(-9, 0);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Outer rotating prism silhouette
    ctx.rotate(Math.sin(t * 1.5) * 0.25);
    ctx.fillStyle = flash ? '#FFFFFF' : '#022C22';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.98);
    ctx.lineTo(r * 0.78, 0);
    ctx.lineTo(0, r * 0.98);
    ctx.lineTo(-r * 0.78, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner faceted emerald crystal
    ctx.strokeStyle = '#A7F3D0';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.56);
    ctx.lineTo(r * 0.44, 0);
    ctx.lineTo(0, r * 0.56);
    ctx.lineTo(-r * 0.44, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'inferno') {
    // Inferno Herald: blazing flame octagon with rotating ember horns
    ctx.save();
    ctx.rotate(t * 1.4);
    ctx.fillStyle = flash ? '#FFFFFF' : '#7C2D12';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r * 1.24 : r * 0.76;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'frostlord') {
    // Glacial Monarch: six-pointed frost citadel star
    ctx.save();
    ctx.rotate(-t * 0.9);
    ctx.fillStyle = flash ? '#FFFFFF' : '#082F49';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    drawPolygon(ctx, 6, r * 0.92);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4);
      ctx.lineTo(Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28);
      ctx.stroke();
    }
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'phantomking') {
    // Abyss Spectre: ethereal violet crescent shroud with triple ghostly eyes
    ctx.save();
    ctx.rotate(e.angle);
    ctx.fillStyle = flash ? '#FFFFFF' : '#2E1065';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    drawPolygon(ctx, 5, r * 0.98);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    for (const dy of [-0.34, 0, 0.34]) {
      ctx.beginPath();
      ctx.arc(r * 0.25, dy * r, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (arch === 'juggernautx') {
    // Armored Titan: heavy golden bastion hex with double shield plates
    ctx.save();
    ctx.rotate(t * 0.55);
    ctx.fillStyle = flash ? '#FFFFFF' : '#451A03';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 4;
    drawPolygon(ctx, 6, r * 1.06);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    drawPolygon(ctx, 6, r * 0.66);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'vortexmini') {
    // Gravitational Orb (vortexmini): swirling magenta singularity with twin orbits
    ctx.save();
    ctx.rotate(t * 2.2);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.28, r * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.18, r * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E0829';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'crimsonduke') {
    // Crimson Duke: vampiric scarlet diamond blade chassis with twin crescent wings
    ctx.save();
    ctx.rotate(e.angle);
    ctx.fillStyle = flash ? '#FFFFFF' : '#4C0519';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(r * 1.28, 0);
    ctx.lineTo(0, -r * 0.94);
    ctx.lineTo(-r * 0.85, -r * 0.42);
    ctx.lineTo(-r * 0.48, 0);
    ctx.lineTo(-r * 0.85, r * 0.42);
    ctx.lineTo(0, r * 0.94);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(r * 0.18, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'stormwarden') {
    // Storm Warden: emerald-cyan lightning hexagon with crackling outer arcs
    ctx.save();
    ctx.rotate(t * 1.5);
    ctx.fillStyle = flash ? '#FFFFFF' : '#022C22';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.4;
    drawPolygon(ctx, 6, r * 0.98);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.25, a, a + 0.9);
      ctx.stroke();
    }
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'solarexec') {
    // Solar Executor: radiant amber 8-point executioner disc
    ctx.save();
    ctx.rotate(t * 1.3);
    ctx.fillStyle = flash ? '#FFFFFF' : '#451A03';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r * 1.26 : r * 0.76;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'abysswarden') {
    // Abyss Warden: indigo void guardian with twin orbiting eye rings
    ctx.save();
    ctx.rotate(-t * 1.1);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.3, r * 0.56, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E1B4B';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.4;
    drawPolygon(ctx, 6, r * 0.9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E0E7FF';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'neonsamura') {
    // Neon Samurai: sharp magenta twin-katana diamond visor
    ctx.save();
    ctx.rotate(e.angle);
    ctx.fillStyle = flash ? '#FFFFFF' : '#500724';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(r * 1.36, 0);
    ctx.lineTo(r * 0.2, -r * 1.05);
    ctx.lineTo(-r * 0.9, -r * 0.35);
    ctx.lineTo(-r * 0.5, 0);
    ctx.lineTo(-r * 0.9, r * 0.35);
    ctx.lineTo(r * 0.2, r * 1.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(-r * 0.1, -r * 0.18, r * 0.72, r * 0.36);
    ctx.restore();
  } else if (arch === 'cryoarchon') {
    // Cryo Archon: gleaming ice-cyan 6-spike prism crown
    ctx.save();
    ctx.rotate(t * 0.9);
    ctx.fillStyle = flash ? '#FFFFFF' : '#083344';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.2;
    drawPolygon(ctx, 6, r * 1.05);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    drawPolygon(ctx, 3, r * 0.68);
    ctx.stroke();
    ctx.restore();
  } else if (arch === 'thunderlord') {
    // Thunder Lord: electric yellow dynamo with 4 crackling arcs
    ctx.save();
    ctx.rotate(t * 1.9);
    ctx.fillStyle = flash ? '#FFFFFF' : '#422006';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.4;
    drawPolygon(ctx, 8, r * 0.96);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.24, a, a + 0.65);
      ctx.stroke();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (arch === 'bloodreaper') {
    ctx.save(); ctx.rotate(t * 1.5);
    ctx.fillStyle = flash ? '#FFFFFF' : '#4C0519'; ctx.strokeStyle = primary; ctx.lineWidth = 3.5;
    drawPolygon(ctx, 4, r * 1.04); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 2.6;
    for (let i = 0; i < 2; i++) { const a = i * Math.PI; ctx.beginPath(); ctx.arc(0, 0, r * 1.24, a - 0.5, a + 0.5); ctx.stroke(); }
    ctx.restore();
  } else if (arch === 'starforge') {
    ctx.save(); ctx.rotate(-t * 0.9);
    ctx.fillStyle = flash ? '#FFFFFF' : '#451A03'; ctx.strokeStyle = primary; ctx.lineWidth = 3.6;
    drawPolygon(ctx, 6, r * 0.96); ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent; drawPolygon(ctx, 3, r * 0.48); ctx.fill();
    ctx.restore();
  } else if (arch === 'voidmatriarch') {
    ctx.save(); ctx.rotate(t * 1.1);
    ctx.fillStyle = flash ? '#FFFFFF' : '#3B0764'; ctx.strokeStyle = primary; ctx.lineWidth = 3.6;
    drawPolygon(ctx, 7, r * 0.96); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.26, r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  } else if (arch === 'ironbehemoth') {
    ctx.fillStyle = flash ? '#FFFFFF' : '#1E293B'; ctx.strokeStyle = primary; ctx.lineWidth = 4.2;
    drawPolygon(ctx, 8, r * 1.02); ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  } else if (arch === 'plasmaphoenix') {
    ctx.save(); ctx.rotate(t * 1.3);
    ctx.fillStyle = flash ? '#FFFFFF' : '#500724'; ctx.strokeStyle = primary; ctx.lineWidth = 3.4;
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate((i * Math.PI * 2) / 3); ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(r * 1.24, 0); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (arch === 'frostvalkyrie') {
    ctx.save(); ctx.rotate(-t * 1.0);
    ctx.fillStyle = flash ? '#FFFFFF' : '#082F49'; ctx.strokeStyle = primary; ctx.lineWidth = 3.4;
    drawPolygon(ctx, 6, r * 0.94); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 2.4; drawPolygon(ctx, 3, r * 1.15); ctx.stroke();
    ctx.restore();
  } else if (arch === 'stormshaman') {
    ctx.save(); ctx.rotate(t * 1.7);
    ctx.fillStyle = flash ? '#FFFFFF' : '#134E4A'; ctx.strokeStyle = primary; ctx.lineWidth = 3.4;
    drawPolygon(ctx, 5, r * 0.96); ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (arch === 'prismqueen') {
    ctx.save(); ctx.rotate(-t * 1.15);
    ctx.fillStyle = flash ? '#FFFFFF' : '#4A044E'; ctx.strokeStyle = primary; ctx.lineWidth = 3.5;
    drawPolygon(ctx, 8, r * 0.92); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 2.5; drawPolygon(ctx, 4, r * 1.16); ctx.stroke();
    ctx.restore();
  } else if (arch === 'cyberphantom') {
    ctx.save(); ctx.rotate(t * 2.1);
    ctx.fillStyle = flash ? '#FFFFFF' : '#1A2E05'; ctx.strokeStyle = primary; ctx.lineWidth = 3.4;
    drawPolygon(ctx, 3, r * 1.08); ctx.fill(); ctx.stroke();
    ctx.fillStyle = accent; drawPolygon(ctx, 3, r * 0.45); ctx.fill();
    ctx.restore();
  } else if (arch === 'chaosjester') {
    ctx.save(); ctx.rotate(t * 2.4);
    ctx.fillStyle = flash ? '#FFFFFF' : '#31102E'; ctx.strokeStyle = primary; ctx.lineWidth = 3.2;
    drawPolygon(ctx, 5, r * 0.98); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; ctx.fillStyle = i % 2 === 0 ? primary : accent; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  } else {
    // Astral Knight: golden-blue paladin star-shield with glowing lance cross
    ctx.save();
    ctx.rotate(-t * 0.8);
    ctx.fillStyle = flash ? '#FFFFFF' : '#172554';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3.6;
    drawPolygon(ctx, 8, r * 1.02);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, 0);
    ctx.lineTo(r * 0.72, 0);
    ctx.moveTo(0, -r * 0.72);
    ctx.lineTo(0, r * 0.72);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHazardWells(
  ctx: CanvasRenderingContext2D,
  wells: EnemyHazardWell[],
  t: number
): void {
  if (wells.length === 0) return;
  ctx.save();
  for (const w of wells) {
    const fade = Math.min(1, w.life * 2.5, (w.maxLife - w.life) * 4 + 0.25);
    ctx.save();
    ctx.translate(w.x, w.y);

    if (w.kind === 'gravity') {
      // Swirling violet gravity vortex
      const grad = ctx.createRadialGradient(0, 0, w.radius * 0.08, 0, 0, w.radius);
      grad.addColorStop(0, `rgba(192, 132, 252, ${0.55 * fade})`);
      grad.addColorStop(0.55, `rgba(107, 33, 168, ${0.26 * fade})`);
      grad.addColorStop(1, 'rgba(59, 7, 100, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, w.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hexWithAlpha(w.color, 0.65 * fade);
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        const startA = -t * 3.8 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, w.radius * (0.35 + i * 0.26), startA, startA + Math.PI * 1.15);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(15, 3, 28, ${0.95 * fade})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(8, w.radius * 0.16), 0, Math.PI * 2);
      ctx.fill();
    } else if (w.kind === 'tesla') {
      // Crackling cyan electric hazard coil
      const pulse = 0.85 + 0.15 * Math.sin(t * 20 + w.id);
      ctx.fillStyle = `rgba(34, 211, 238, ${0.14 * fade})`;
      ctx.beginPath();
      ctx.arc(0, 0, w.radius * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(103, 232, 249, ${0.8 * fade})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const segs = 16;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const jitter = i % 2 === 0 ? 5 : -5;
        const rad = w.radius + Math.sin(t * 32 + i * 3 + w.id) * jitter;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      // Center coil node
      ctx.fillStyle = `rgba(8, 51, 68, ${0.95 * fade})`;
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Prism beacon: rotating cyan/magenta diamond emitting 4-way cross laser warning
      ctx.rotate(t * 1.4 + w.id);
      ctx.fillStyle = `rgba(232, 121, 249, ${0.14 * fade})`;
      ctx.beginPath();
      ctx.arc(0, 0, w.radius * 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(56, 189, 248, ${0.55 * fade})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(-w.radius, 0);
      ctx.lineTo(w.radius, 0);
      ctx.moveTo(0, -w.radius);
      ctx.lineTo(0, w.radius);
      ctx.stroke();
      ctx.setLineDash([]);

      // Crystal diamond beacon core
      ctx.fillStyle = `rgba(30, 10, 48, ${0.95 * fade})`;
      ctx.strokeStyle = Math.sin(t * 14 + w.id) > 0 ? '#38BDF8' : '#E879F9';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(13, 0);
      ctx.lineTo(0, 16);
      ctx.lineTo(-13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
  ctx.restore();
}

function drawMeteors(
  ctx: CanvasRenderingContext2D,
  meteors: MeteorStrike[],
  t: number
): void {
  if (meteors.length === 0) return;
  ctx.save();
  for (const m of meteors) {
    const progress = Math.max(0, Math.min(1, 1 - m.timer / Math.max(0.01, m.duration)));
    const ringAlpha = 0.25 + progress * 0.65;

    // Ground impact target ring
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.fillStyle = hexWithAlpha(m.color, (m.fromEnemy ? 0.16 : 0.12) * (0.5 + progress * 0.8));
    ctx.beginPath();
    ctx.arc(0, 0, m.targetRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = hexWithAlpha(m.color, ringAlpha);
    ctx.lineWidth = m.fromEnemy ? 2.6 : 2;
    ctx.setLineDash(m.fromEnemy ? [8, 6] : []);
    ctx.beginPath();
    ctx.arc(0, 0, m.targetRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Growing inner fill showing time until impact
    ctx.strokeStyle = m.fromEnemy ? '#FEF08A' : '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, m.targetRadius * progress, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Falling glowing comet streak descending diagonally from the sky
    const remaining = 1 - progress;
    const skyX = m.x + remaining * 165;
    const skyY = m.y - remaining * 320;
    const orbR = 11 + progress * 7;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const trailGrad = ctx.createLinearGradient(skyX, skyY, skyX + 58, skyY - 112);
    trailGrad.addColorStop(0, hexWithAlpha(m.color, 0.92));
    trailGrad.addColorStop(0.5, hexWithAlpha('#FDE047', 0.45));
    trailGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = trailGrad;
    ctx.lineWidth = orbR * 1.45;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(skyX, skyY);
    ctx.lineTo(skyX + 58, skyY - 112);
    ctx.stroke();

    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(skyX, skyY, orbR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = Math.sin(t * 40 + m.id) > 0 ? '#FEF08A' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(skyX, skyY, orbR * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
