/* ============================================================
   G1460 - ISOTOPE BIMETALLIC | Cyclotron Thermal Simulation
   ============================================================ */

(function () {
  'use strict';

  const GAME_ID = 'G1460';
  const W = 960;
  const H = 580;
  const CX = W / 2;
  const CY = H / 2;
  const ARENA_R = 250;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const audio = new window.GameHub.GameAudio();

  // HUD elements
  const hudLevel = document.getElementById('hudLevel');
  const hudTemp = document.getElementById('hudTemp');
  const batAFill = document.getElementById('batAFill');
  const batBFill = document.getElementById('batBFill');
  const hudObjectives = document.getElementById('hudObjectives');
  const hudTimer = document.getElementById('hudTimer');
  const hudScore = document.getElementById('hudScore');

  // Overlays
  const menuOverlay = document.getElementById('menuOverlay');
  const instrOverlay = document.getElementById('instrOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const endOverlay = document.getElementById('endOverlay');
  const endTitle = document.getElementById('endTitle');
  const endMessage = document.getElementById('endMessage');
  const endScore = document.getElementById('endScore');
  const endBest = document.getElementById('endBest');
  const nextLevelBtn = document.getElementById('nextLevelBtn');

  window.GameHub.bindSoundButton(document.getElementById('soundBtn'), audio);

  const LEVELS = [
    {
      time: 90,
      obstacles: 1,
      rotSpeed: 0.45,
      latches: [
        { angle: -Math.PI / 2, r: 170, minT: 70, maxT: 85, startT: 35 },
        { angle: Math.PI / 2, r: 170, minT: 20, maxT: 35, startT: 65 }
      ],
      sources: [
        { angle: 0, r: 130, type: 'heat', rate: 34 },
        { angle: Math.PI, r: 130, type: 'cool', rate: 34 }
      ]
    },
    {
      time: 95,
      obstacles: 2,
      rotSpeed: 0.65,
      latches: [
        { angle: -Math.PI * 0.75, r: 185, minT: 80, maxT: 95, startT: 40 },
        { angle: Math.PI * 0.25, r: 185, minT: 15, maxT: 30, startT: 70 },
        { angle: -Math.PI * 0.15, r: 110, minT: 45, maxT: 60, startT: 20 }
      ],
      sources: [
        { angle: Math.PI * 0.75, r: 145, type: 'heat', rate: 38 },
        { angle: -Math.PI * 0.4, r: 195, type: 'cool', rate: 38 }
      ]
    },
    {
      time: 100,
      obstacles: 3,
      rotSpeed: 0.85,
      latches: [
        { angle: 0, r: 200, minT: 85, maxT: 98, startT: 30 },
        { angle: (Math.PI * 2) / 3, r: 200, minT: 10, maxT: 25, startT: 75 },
        { angle: (Math.PI * 4) / 3, r: 200, minT: 50, maxT: 62, startT: 25 }
      ],
      sources: [
        { angle: Math.PI / 3, r: 110, type: 'heat', rate: 40 },
        { angle: -Math.PI / 3, r: 110, type: 'cool', rate: 40 }
      ]
    },
    {
      time: 105,
      obstacles: 4,
      rotSpeed: 1.05,
      latches: [
        { angle: -Math.PI / 2, r: 210, minT: 88, maxT: 99, startT: 25 },
        { angle: 0, r: 140, minT: 12, maxT: 24, startT: 80 },
        { angle: Math.PI / 2, r: 210, minT: 52, maxT: 63, startT: 20 },
        { angle: Math.PI, r: 140, minT: 72, maxT: 84, startT: 35 }
      ],
      sources: [
        { angle: Math.PI * 0.75, r: 175, type: 'heat', rate: 42 },
        { angle: -Math.PI * 0.25, r: 175, type: 'cool', rate: 42 }
      ]
    },
    {
      time: 115,
      obstacles: 5,
      rotSpeed: 1.25,
      latches: [
        { angle: -Math.PI * 0.8, r: 210, minT: 90, maxT: 100, startT: 20 },
        { angle: -Math.PI * 0.2, r: 210, minT: 10, maxT: 20, startT: 85 },
        { angle: Math.PI * 0.4, r: 210, minT: 58, maxT: 68, startT: 15 },
        { angle: Math.PI * 0.9, r: 120, minT: 32, maxT: 42, startT: 78 }
      ],
      sources: [
        { angle: 0, r: 95, type: 'heat', rate: 45 },
        { angle: Math.PI, r: 95, type: 'cool', rate: 45 }
      ]
    }
  ];

  const state = {
    mode: 'menu', // menu, playing, paused, gameover, victory
    levelIdx: 0,
    score: 0,
    timeLeft: 90,
    rig: {
      x: CX,
      y: CY,
      vx: 0,
      vy: 0,
      radius: 15,
      temp: 50,
      batA: 100,
      batB: 100,
      dashing: false,
      dashTimer: 0,
      invuln: 0
    },
    latches: [],
    sources: [],
    obstacles: [],
    trails: [],
    particles: [],
    trailSpawnAcc: 0,
    ringAngle: 0,
    keys: {}
  };

  function polarToXY(angle, r) {
    return { x: CX + Math.cos(angle) * r, y: CY + Math.sin(angle) * r };
  }

  function loadLevel(idx, keepScore = false) {
    state.levelIdx = idx;
    if (!keepScore) state.score = 0;
    window.GameHub.GameStorage.recordPlayed(GAME_ID);
    window.GameHub.GameStorage.setProgress(GAME_ID, idx + 1, LEVELS.length);
    const cfg = LEVELS[idx];
    state.timeLeft = cfg.time;
    state.rig.x = CX;
    state.rig.y = CY;
    state.rig.vx = 0;
    state.rig.vy = 0;
    state.rig.temp = 50;
    state.rig.batA = 100;
    state.rig.batB = 100;
    state.rig.dashing = false;
    state.rig.dashTimer = 0;
    state.rig.invuln = 1.0;
    state.trails = [];
    state.particles = [];
    state.ringAngle = 0;

    state.latches = cfg.latches.map((l, i) => {
      const pos = polarToXY(l.angle, l.r);
      return {
        id: i + 1,
        x: pos.x,
        y: pos.y,
        minT: l.minT,
        maxT: l.maxT,
        temp: l.startT,
        tripped: false,
        unlocked: i === 0, // Sequential ring activation
        pulse: 0
      };
    });

    state.sources = cfg.sources.map(s => {
      const pos = polarToXY(s.angle, s.r);
      return { x: pos.x, y: pos.y, type: s.type, rate: s.rate, radius: 24 };
    });

    state.obstacles = Array.from({ length: cfg.obstacles }, (_, i) => ({
      angle: (i * Math.PI * 2) / cfg.obstacles,
      r: 85 + (i % 2) * 75,
      speed: cfg.rotSpeed * (i % 2 === 0 ? 1 : -1.15),
      radius: 16
    }));

    updateHUD();
  }

  function spawnParticles(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.5 + Math.random() * 0.4,
        maxLife: 0.9,
        color,
        r: 2 + Math.random() * 3
      });
    }
  }

  function interactWithLatch() {
    if (state.mode !== 'playing') return;
    const rig = state.rig;
    for (let i = 0; i < state.latches.length; i++) {
      const l = state.latches[i];
      if (!l.unlocked || l.tripped) continue;
      const d = Math.hypot(rig.x - l.x, rig.y - l.y);
      if (d < 52) {
        // Blend strip temperature toward rig temperature
        l.temp += (rig.temp - l.temp) * 0.55;
        l.pulse = 1;
        audio.click();
        spawnParticles(l.x, l.y, '#38bdf8', 10);

        if (l.temp >= l.minT && l.temp <= l.maxT) {
          l.tripped = true;
          state.score += 250 + Math.round(state.timeLeft * 2);
          audio.success();
          spawnParticles(l.x, l.y, '#10b981', 26);

          // Unlock next latch
          if (i + 1 < state.latches.length) {
            state.latches[i + 1].unlocked = true;
          } else {
            // All latches tripped -> Level Complete!
            completeLevel();
          }
        }
        updateHUD();
        break;
      }
    }
  }

  function triggerDash() {
    if (state.mode !== 'playing') return;
    const rig = state.rig;
    if (rig.dashing) return;
    const totalBat = rig.batA + rig.batB;
    if (totalBat < 28) {
      audio.alert();
      return;
    }

    // Drain Battery A first, then Battery B
    let cost = 34;
    if (rig.batA >= cost) {
      rig.batA -= cost;
    } else {
      const rem = cost - rig.batA;
      rig.batA = 0;
      rig.batB = Math.max(0, rig.batB - rem);
    }

    rig.dashing = true;
    rig.dashTimer = 0.24;
    audio.dash();
    spawnParticles(rig.x, rig.y, '#00f0ff', 14);
  }

  function completeLevel() {
    state.score += Math.round(state.timeLeft * 5);
    const isFinal = state.levelIdx >= LEVELS.length - 1;
    window.GameHub.GameStorage.setHighScore(GAME_ID, state.score);
    audio.victory();

    if (isFinal) {
      state.mode = 'victory';
      endTitle.textContent = 'ALL CYCLOTRON RINGS STABILIZED';
      endMessage.textContent = 'Outstanding thermal engineering! All 5 containment levels cleared.';
      nextLevelBtn.style.display = 'none';
    } else {
      state.mode = 'victory';
      endTitle.textContent = `LEVEL ${state.levelIdx + 1} COMPLETE`;
      endMessage.textContent = 'Circuit latches tripped within exact bimetallic tolerances.';
      nextLevelBtn.style.display = 'inline-flex';
    }

    endScore.textContent = state.score;
    endBest.textContent = window.GameHub.GameStorage.getHighScore(GAME_ID);
    endOverlay.classList.remove('hidden');
  }

  function triggerGameOver(reason) {
    state.mode = 'gameover';
    window.GameHub.GameStorage.setHighScore(GAME_ID, state.score);
    audio.fail();
    endTitle.textContent = 'CONTAINMENT FAILURE';
    endMessage.textContent = reason;
    nextLevelBtn.style.display = 'none';
    endScore.textContent = state.score;
    endBest.textContent = window.GameHub.GameStorage.getHighScore(GAME_ID);
    endOverlay.classList.remove('hidden');
  }

  function updateHUD() {
    const tripped = state.latches.filter(l => l.tripped).length;
    hudLevel.textContent = `${state.levelIdx + 1} / ${LEVELS.length}`;
    hudTemp.textContent = `${Math.round(state.rig.temp)}°C`;
    batAFill.style.width = `${Math.max(0, Math.min(100, state.rig.batA))}%`;
    batBFill.style.width = `${Math.max(0, Math.min(100, state.rig.batB))}%`;
    hudObjectives.textContent = `${tripped} / ${state.latches.length}`;
    hudTimer.textContent = window.GameHub.formatTime(state.timeLeft);
    hudScore.textContent = state.score;
  }

  function update(dt) {
    if (state.mode !== 'playing') return;

    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      triggerGameOver('Containment timer expired before all latches were tripped.');
      return;
    }

    state.ringAngle += dt * 0.25;
    const rig = state.rig;
    if (rig.invuln > 0) rig.invuln -= dt;

    // Movement input
    let ix = 0;
    let iy = 0;
    if (state.keys['ArrowLeft'] || state.keys['KeyA']) ix -= 1;
    if (state.keys['ArrowRight'] || state.keys['KeyD']) ix += 1;
    if (state.keys['ArrowUp'] || state.keys['KeyW']) iy -= 1;
    if (state.keys['ArrowDown'] || state.keys['KeyS']) iy += 1;

    const mag = Math.hypot(ix, iy);
    if (mag > 0) {
      ix /= mag;
      iy /= mag;
    }

    if (rig.dashing) {
      rig.dashTimer -= dt;
      if (rig.dashTimer <= 0) rig.dashing = false;

      // Leave decaying particle trail obstacle
      state.trailSpawnAcc += dt;
      if (state.trailSpawnAcc >= 0.045) {
        state.trailSpawnAcc = 0;
        state.trails.push({
          x: rig.x,
          y: rig.y,
          life: 4.5,
          maxLife: 4.5,
          arming: 0.45, // brief grace period so player doesn't hit own fresh trail
          r: 12
        });
      }
    } else {
      // Recharge dual batteries gradually
      if (rig.batB < 100) {
        rig.batB = Math.min(100, rig.batB + dt * 16);
      } else if (rig.batA < 100) {
        rig.batA = Math.min(100, rig.batA + dt * 18);
      }
    }

    const speed = rig.dashing ? 470 : 210;
    rig.x += ix * speed * dt;
    rig.y += iy * speed * dt;

    // Keep inside circular cyclotron arena
    const dx = rig.x - CX;
    const dy = rig.y - CY;
    const dist = Math.hypot(dx, dy);
    if (dist > ARENA_R - rig.radius) {
      const k = (ARENA_R - rig.radius) / dist;
      rig.x = CX + dx * k;
      rig.y = CY + dy * k;
    }

    // Thermal sources (Heat / Cryo)
    state.sources.forEach(s => {
      const d = Math.hypot(rig.x - s.x, rig.y - s.y);
      if (d < s.radius + rig.radius + 8) {
        if (s.type === 'heat') {
          rig.temp = Math.min(105, rig.temp + s.rate * dt);
        } else {
          rig.temp = Math.max(5, rig.temp - s.rate * dt);
        }
      }
    });

    // Update decaying particle trails
    for (let i = state.trails.length - 1; i >= 0; i--) {
      const t = state.trails[i];
      t.life -= dt;
      if (t.arming > 0) t.arming -= dt;
      if (t.life <= 0) {
        state.trails.splice(i, 1);
        continue;
      }
      if (t.arming <= 0 && rig.invuln <= 0 && !rig.dashing) {
        const d = Math.hypot(rig.x - t.x, rig.y - t.y);
        if (d < rig.radius + t.r - 3) {
          // Push rig back & drain slight time
          const nx = (rig.x - t.x) / (d || 1);
          const ny = (rig.y - t.y) / (d || 1);
          rig.x += nx * 24;
          rig.y += ny * 24;
          rig.invuln = 0.6;
          state.timeLeft = Math.max(0, state.timeLeft - 3);
          audio.alert();
          spawnParticles(rig.x, rig.y, '#f43f5e', 10);
        }
      }
    }

    // Update rotating cyclotron obstacles
    state.obstacles.forEach(obs => {
      obs.angle += obs.speed * dt;
      const pos = polarToXY(obs.angle, obs.r);
      obs.x = pos.x;
      obs.y = pos.y;
      if (rig.invuln <= 0 && !rig.dashing) {
        const d = Math.hypot(rig.x - obs.x, rig.y - obs.y);
        if (d < rig.radius + obs.radius) {
          rig.invuln = 0.9;
          state.timeLeft = Math.max(0, state.timeLeft - 6);
          audio.fail();
          spawnParticles(rig.x, rig.y, '#f59e0b', 16);
        }
      }
    });

    // Update latches pulse
    state.latches.forEach(l => {
      if (l.pulse > 0) l.pulse = Math.max(0, l.pulse - dt * 2.5);
    });

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    updateHUD();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Laboratory radial background
    const bgGrad = ctx.createRadialGradient(CX, CY, 30, CX, CY, 420);
    bgGrad.addColorStop(0, '#0f1c3a');
    bgGrad.addColorStop(0.65, '#080e20');
    bgGrad.addColorStop(1, '#040711');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Cyclotron containment rings
    [95, 170, ARENA_R].forEach((r, idx) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, r, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 2 ? 'rgba(0, 240, 255, 0.55)' : 'rgba(56, 189, 248, 0.2)';
      ctx.lineWidth = idx === 2 ? 3 : 1.5;
      if (idx < 2) ctx.setLineDash([12, 10]);
      ctx.stroke();
      ctx.restore();
    });

    // Rotating cyclotron tick marks
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(state.ringAngle);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (ARENA_R - 8), Math.sin(a) * (ARENA_R - 8));
      ctx.lineTo(Math.cos(a) * (ARENA_R + 6), Math.sin(a) * (ARENA_R + 6));
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // Draw thermal sources
    state.sources.forEach(s => {
      const isHeat = s.type === 'heat';
      ctx.save();
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = isHeat ? 'rgba(249, 115, 22, 0.22)' : 'rgba(56, 189, 248, 0.22)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isHeat ? '#fb923c' : '#38bdf8';
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isHeat ? 'HEAT +' : 'CRYO -', s.x, s.y);
      ctx.restore();
    });

    // Draw decaying particle trails
    state.trails.forEach(t => {
      const alpha = Math.max(0.15, t.life / t.maxLife);
      ctx.save();
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fillStyle = t.arming > 0
        ? `rgba(148, 163, 184, ${alpha * 0.35})`
        : `rgba(244, 63, 94, ${alpha * 0.65})`;
      ctx.fill();
      ctx.strokeStyle = t.arming > 0 ? 'rgba(255,255,255,0.3)' : `rgba(251, 113, 133, ${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    });

    // Draw bimetallic circuit latches
    state.latches.forEach(l => {
      ctx.save();
      const color = l.tripped ? '#10b981' : l.unlocked ? '#fbbf24' : '#475569';
      ctx.beginPath();
      ctx.arc(l.x, l.y, 24 + l.pulse * 6, 0, Math.PI * 2);
      ctx.fillStyle = l.tripped
        ? 'rgba(16, 185, 129, 0.25)'
        : l.unlocked
          ? 'rgba(245, 158, 11, 0.2)'
          : 'rgba(71, 85, 105, 0.2)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      const inLatchRange = l.unlocked && !l.tripped && Math.hypot(state.rig.x - l.x, state.rig.y - l.y) < 52;
      ctx.strokeStyle = inLatchRange ? '#00f0ff' : color;
      ctx.stroke();

      // Bimetallic strip visual (bends based on temperature)
      const bend = ((l.temp - 50) / 50) * 10;
      ctx.beginPath();
      ctx.moveTo(l.x - 14, l.y);
      ctx.quadraticCurveTo(l.x, l.y - bend, l.x + 14, l.y);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Labels
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`L${l.id}: ${Math.round(l.temp)}°C`, l.x, l.y - 32);
      ctx.fillStyle = l.tripped ? '#6ee7b7' : '#fcd34d';
      ctx.fillText(l.tripped ? 'TRIPPED' : l.unlocked ? `[${l.minT}-${l.maxT}°C]` : 'LOCKED', l.x, l.y + 36);
      if (l.unlocked && !l.tripped && Math.hypot(state.rig.x - l.x, state.rig.y - l.y) < 52) {
        ctx.fillStyle = '#00f0ff';
        ctx.fillText('[E] BEND STRIP', l.x, l.y + 50);
      }
      ctx.restore();
    });

    // Draw rotating containment obstacles
    state.obstacles.forEach(obs => {
      if (obs.x === undefined) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#f87171';
      ctx.stroke();
      ctx.restore();
    });

    // Draw player thermal rig
    const rig = state.rig;
    ctx.save();
    if (rig.invuln > 0 && Math.floor(rig.invuln * 15) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    const tempRatio = Math.min(1, Math.max(0, rig.temp / 100));
    const rCol = Math.round(56 + tempRatio * 195);
    const bCol = Math.round(248 - tempRatio * 180);
    const rigColor = `rgb(${rCol}, 170, ${bCol})`;

    ctx.shadowColor = rig.dashing ? '#00f0ff' : rigColor;
    ctx.shadowBlur = rig.dashing ? 22 : 12;
    ctx.beginPath();
    ctx.arc(rig.x, rig.y, rig.radius + 5, 0, Math.PI * 2);
    ctx.strokeStyle = rig.temp > 65 ? 'rgba(251, 146, 60, 0.5)' : rig.temp < 35 ? 'rgba(56, 189, 248, 0.5)' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rig.x, rig.y, rig.radius, 0, Math.PI * 2);
    ctx.fillStyle = rigColor;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#040711';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(rig.temp)}°`, rig.x, rig.y);
    ctx.restore();

    const nextLatch = state.latches.find(l => l.unlocked && !l.tripped);
    if (nextLatch) {
      const d = Math.hypot(nextLatch.x - rig.x, nextLatch.y - rig.y);
      if (d > 90) {
        const a = Math.atan2(nextLatch.y - rig.y, nextLatch.x - rig.x);
        ctx.save();
        ctx.beginPath();
        ctx.arc(rig.x + Math.cos(a) * 26, rig.y + Math.sin(a) * 26, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw particles
    state.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Input listeners
  window.addEventListener('keydown', e => {
    state.keys[e.code] = true;
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      e.preventDefault();
      triggerDash();
    } else if (e.code === 'KeyE') {
      interactWithLatch();
    } else if (e.code === 'KeyR' && (state.mode === 'playing' || state.mode === 'gameover')) {
      loadLevel(state.levelIdx, state.mode === 'playing');
      state.mode = 'playing';
      endOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
    }
  });

  window.addEventListener('keyup', e => {
    state.keys[e.code] = false;
  });

  // UI Button bindings
  document.getElementById('startBtn').addEventListener('click', () => {
    audio.click();
    menuOverlay.classList.add('hidden');
    window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadLevel(0, false);
    state.mode = 'playing';
  });

  document.getElementById('menuInstrBtn').addEventListener('click', () => {
    audio.click();
    instrOverlay.classList.remove('hidden');
  });

  document.getElementById('instructionsBtn').addEventListener('click', () => {
    audio.click();
    if (state.mode === 'playing') state.mode = 'paused';
    instrOverlay.classList.remove('hidden');
  });

  document.getElementById('closeInstrBtn').addEventListener('click', () => {
    audio.click();
    instrOverlay.classList.add('hidden');
    if (menuOverlay.classList.contains('hidden') && pauseOverlay.classList.contains('hidden') && endOverlay.classList.contains('hidden')) {
      state.mode = 'playing';
    }
  });

  document.getElementById('pauseBtn').addEventListener('click', () => {
    if (state.mode === 'playing') {
      audio.click();
      state.mode = 'paused';
      pauseOverlay.classList.remove('hidden');
    } else if (state.mode === 'paused') {
      audio.click();
      pauseOverlay.classList.add('hidden');
      state.mode = 'playing';
    }
  });

  document.getElementById('resumeBtn').addEventListener('click', () => {
    audio.click();
    pauseOverlay.classList.add('hidden');
    state.mode = 'playing';
  });

  document.getElementById('restartBtn').addEventListener('click', () => {
    audio.click();
    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    loadLevel(state.levelIdx, false);
    state.mode = 'playing';
  });

  document.getElementById('pauseRestartBtn').addEventListener('click', () => {
    audio.click();
    pauseOverlay.classList.add('hidden');
    loadLevel(state.levelIdx, false);
    state.mode = 'playing';
  });

  document.getElementById('pauseMenuBtn').addEventListener('click', () => {
    audio.click();
    pauseOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
    state.mode = 'menu';
  });

  nextLevelBtn.addEventListener('click', () => {
    audio.click();
    endOverlay.classList.add('hidden');
    loadLevel(state.levelIdx + 1, true);
    state.mode = 'playing';
  });

  document.getElementById('retryBtn').addEventListener('click', () => {
    audio.click();
    endOverlay.classList.add('hidden');
    window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadLevel(0, false);
    state.mode = 'playing';
  });

  const welcomeBestEl = document.getElementById('welcomeBestScore');
  if (welcomeBestEl) {
    welcomeBestEl.textContent = `Best: ${window.GameHub.GameStorage.getHighScore(GAME_ID)}`;
  }

  window.addEventListener('blur', () => {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      pauseOverlay.classList.remove('hidden');
    }
  });

  window.GameHub.initStandaloneShell({
    audio,
    onPlay: () => {
      audio.click();
      menuOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
      window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadLevel(0, false);
      state.mode = 'playing';
    },
    onReturnWelcome: () => {
      pauseOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
      state.mode = 'menu';
    }
  });

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadLevel(0, false);
  requestAnimationFrame(loop);
})();
