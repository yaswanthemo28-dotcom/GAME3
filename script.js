
    'use strict';

    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GRAVITY = 1420;
    const JUMP_SPEED = 520;
    const COYOTE = 0.1;
    const JUMP_BUFFER = 0.1;
    const MAX_LIVES = 3;
    const MAX_COLLISION_STEP = 4;
    const SAVE_KEY = 'wisp-moonlight-save-v1';

    // Each stage is a self-contained, screen-sized data document.
    const LEVELS = [
      {
        name: 'The First Bridge',
        lesson: 'BASIC LIGHT BRIDGES',
        instruction: 'Keep the beam on platforms to make them solid.',
        energyDrain: 1,
        palette: ['#0b1021', '#151c35', '#1a2035', '#11172a'],
        spawn: { x: 42, y: 468 },
        exit: { x: 900, y: 434, w: 42, h: 66 },
        stone: [
          { x: 0, y: 500, w: 960, h: 80 },
          { x: 690, y: 455, w: 78, h: 18 }
        ],
        ethereal: [
          { x: 180, y: 418, w: 118, h: 16 },
          { x: 365, y: 350, w: 112, h: 16 },
          { x: 565, y: 402, w: 130, h: 16 },
          { x: 770, y: 352, w: 96, h: 16 }
        ],
        shadows: [
          { kind: 'spikes', x: 440, y: 482, w: 66, h: 18 }
        ],
        mirrors: [],
        prisms: [],
        shards: [
          { x: 315, y: 382, mode: 'light' },
          { x: 500, y: 315, mode: 'light' },
          { x: 720, y: 458, mode: 'dark' }
        ],
        switches: [],
        wells: [{ x: 32, y: 484, w: 58, h: 16 }]
      },
      {
        name: 'Between the Stars',
        lesson: 'MID-AIR LIGHT SHIFTING',
        instruction: 'Light platforms before landing; aim while moving.',
        energyDrain: 1.08,
        palette: ['#120d20', '#241a38', '#30223e', '#1c152d'],
        spawn: { x: 42, y: 468 },
        exit: { x: 900, y: 434, w: 42, h: 66 },
        stone: [
          { x: 0, y: 500, w: 280, h: 80 },
          { x: 344, y: 500, w: 267, h: 80 },
          { x: 680, y: 500, w: 280, h: 80 },
          { x: 492, y: 420, w: 82, h: 16 }
        ],
        ethereal: [
          { x: 230, y: 414, w: 116, h: 16 },
          { x: 410, y: 350, w: 122, h: 16 },
          { x: 590, y: 405, w: 112, h: 16 },
          { x: 758, y: 350, w: 110, h: 16 },
          { x: 280, y: 330, w: 84, h: 14, moving: { minX: 270, maxX: 368, speed: 48, direction: 1 } }
        ],
        shadows: [
          { kind: 'spikes', x: 610, y: 482, w: 60, h: 18 }
        ],
        mirrors: [],
        prisms: [],
        shards: [
          { x: 360, y: 378, mode: 'light' },
          { x: 550, y: 300, mode: 'light' },
          { x: 708, y: 458, mode: 'dark' }
        ],
        switches: [],
        wells: [{ x: 22, y: 484, w: 58, h: 16 }, { x: 500, y: 484, w: 58, h: 16 }]
      },
      {
        name: 'The Unlit Keep',
        lesson: 'DISSOLVING SHADOW WALLS',
        instruction: 'Shine the beam on shadow barriers to clear them.',
        energyDrain: 1.16,
        palette: ['#07151f', '#102b38', '#173747', '#0d202d'],
        spawn: { x: 42, y: 468 },
        exit: { x: 900, y: 434, w: 42, h: 66 },
        stone: [
          { x: 0, y: 500, w: 960, h: 80 },
          { x: 180, y: 432, w: 84, h: 16 },
          { x: 468, y: 390, w: 92, h: 16 },
          { x: 715, y: 430, w: 86, h: 16 }
        ],
        ethereal: [
          { x: 265, y: 420, w: 112, h: 16 },
          { x: 390, y: 356, w: 112, h: 16 },
          { x: 570, y: 408, w: 112, h: 16 },
          { x: 790, y: 360, w: 98, h: 16 }
        ],
        shadows: [
          { kind: 'barrier', x: 322, y: 424, w: 26, h: 76 },
          { kind: 'spikes', x: 582, y: 482, w: 76, h: 18 },
          { kind: 'barrier', x: 690, y: 424, w: 28, h: 76 }
        ],
        mirrors: [],
        prisms: [],
        shards: [
          { x: 285, y: 380, mode: 'light' },
          { x: 605, y: 365, mode: 'dark' },
          { x: 820, y: 322, mode: 'light' }
        ],
        switches: [],
        wells: [{ x: 32, y: 484, w: 58, h: 16 }]
      },
      {
        name: 'The Silver Angle',
        lesson: 'MIRROR REFLECTIONS',
        instruction: 'Steer the beam into mirrors to reflect the light.',
        energyDrain: 1.24,
        palette: ['#1a0d1d', '#342038', '#48283c', '#21152c'],
        spawn: { x: 42, y: 468 },
        exit: { x: 900, y: 434, w: 42, h: 66 },
        stone: [
          { x: 0, y: 500, w: 960, h: 80 },
          { x: 152, y: 438, w: 86, h: 16 },
          { x: 342, y: 382, w: 92, h: 16 },
          { x: 564, y: 350, w: 92, h: 16 },
          { x: 600, y: 225, w: 125, h: 18 },
          { x: 850, y: 430, w: 30, h: 70, gate: true }
        ],
        ethereal: [
          { x: 250, y: 410, w: 112, h: 16 },
          { x: 445, y: 330, w: 136, h: 16 },
          { x: 660, y: 365, w: 112, h: 16 }
        ],
        shadows: [
          { kind: 'spikes', x: 470, y: 482, w: 68, h: 18 }
        ],
        mirrors: [
          { x: 354, y: 284, length: 60, angle: Math.PI / 4 }
        ],
        prisms: [],
        shards: [
          { x: 265, y: 370, mode: 'light' },
          { x: 500, y: 286, mode: 'light' },
          { x: 750, y: 330, mode: 'dark' }
        ],
        switches: [
          { x: 648, y: 258, w: 24, h: 28 }
        ],
        wells: [{ x: 32, y: 484, w: 58, h: 16 }, { x: 608, y: 484, w: 58, h: 16 }]
      },
      {
        name: 'The Last Moon',
        lesson: 'MIRRORS, PRISMS & SWITCHES',
        instruction: 'Use mirrors and prism splits to charge every switch.',
        energyDrain: 1.32,
        palette: ['#11182b', '#273653', '#38405c', '#172139'],
        spawn: { x: 42, y: 468 },
        exit: { x: 900, y: 434, w: 42, h: 66 },
        stone: [
          { x: 0, y: 500, w: 960, h: 80 },
          { x: 150, y: 436, w: 88, h: 16 },
          { x: 365, y: 390, w: 82, h: 16 },
          { x: 450, y: 220, w: 100, h: 18 },
          { x: 700, y: 315, w: 118, h: 18 },
          { x: 850, y: 430, w: 30, h: 70, gate: true }
        ],
        ethereal: [
          { x: 238, y: 405, w: 112, h: 16 },
          { x: 390, y: 340, w: 122, h: 16 },
          { x: 548, y: 390, w: 112, h: 16 },
          { x: 722, y: 365, w: 116, h: 16 },
          { x: 410, y: 430, w: 94, h: 16, moving: { minX: 385, maxX: 545, speed: 56, direction: 1 } }
        ],
        shadows: [
          { kind: 'barrier', x: 596, y: 426, w: 28, h: 74 },
          { kind: 'spikes', x: 750, y: 482, w: 70, h: 18 }
        ],
        mirrors: [
          { x: 298, y: 270, length: 58, angle: Math.PI / 4 }
        ],
        prisms: [
          { x: 660, y: 260, size: 22 }
        ],
        shards: [
          { x: 330, y: 300, mode: 'light' },
          { x: 640, y: 445, mode: 'dark' },
          { x: 808, y: 332, mode: 'light' }
        ],
        switches: [
          { x: 468, y: 254, w: 24, h: 28 },
          { x: 810, y: 396, w: 24, h: 28 }
        ],
        wells: [{ x: 32, y: 484, w: 58, h: 16 }, { x: 530, y: 484, w: 58, h: 16 }]
      }
    ];

    const PALETTES = LEVELS.map(level => level.palette);
    const state = {
      mode: 'title',
      levelIndex: 0,
      selectedLevel: 0,
      time: 0,
      runTime: 0,
      deaths: 0,
      lives: MAX_LIVES,
      energy: 100,
      beamAngle: 0,
      beamWidth: 0.2,
      moonX: W * 0.5,
      lastAimX: W * 0.5,
      lastAimY: H * 0.5,
      lastAngle: 0,
      lastFrame: 0,
      deltaTime: 0,
      fps: 0,
      fpsElapsed: 0,
      fpsFrames: 0,
      cameraShake: 0,
      shakeX: 0,
      shakeY: 0,
      deathTimer: 0,
      gateOpen: false,
      portalLit: false,
      dustTimer: 0,
      trailTimer: 0,
      muted: false
    };

    const player = {
      x: 42, y: 468, w: 24, h: 32, vx: 0, vy: 0,
      grounded: false, coyote: 0, jumpBuffer: 0,
      squash: 0, stretch: 0, idle: 0,
      ignoredEthereal: new Set()
    };
    const pointer = { x: W * 0.5, y: H * 0.5, inside: false, down: false };
    const keys = new Set();
    const touchInputs = {
      left: new Set(),
      right: new Set(),
      jump: new Set()
    };
    const touchControls = document.getElementById('touch-controls');
    const particles = [];
    const dust = [];
    const stars = [];
    const clouds = [];
    const ui = {};
    let activeLevel;
    let stone = [];
    let ethereal = [];
    let shadows = [];
    let mirrors = [];
    let prisms = [];
    let shards = [];
    let switches = [];
    let wells = [];
    let exitShrine;
    let beams = [];
    let progress = loadProgress();
    let staticCanvas;
    let staticContext;

    function clearHeldInputs() {
      keys.clear();
      touchInputs.left.clear();
      touchInputs.right.clear();
      touchInputs.jump.clear();
    }

    function rng(seed) {
      let value = seed >>> 0;
      return () => {
        value = (value * 1664525 + 1013904223) >>> 0;
        return value / 4294967296;
      };
    }

    const random = rng(3107);
    for (let i = 0; i < 145; i += 1) {
      stars.push({
        x: random() * W,
        y: 18 + random() * 360,
        r: 0.5 + random() * 1.15,
        phase: random() * Math.PI * 2,
        speed: 0.7 + random() * 2.4
      });
    }
    for (let i = 0; i < 11; i += 1) {
      clouds.push({
        x: i * 120 + random() * 65,
        y: 85 + random() * 190,
        scale: 0.6 + random() * 1.05,
        speed: 2 + random() * 5
      });
    }

    function defaultProgress() {
      return {
        bestTimes: Array(LEVELS.length).fill(null),
        bestShards: Array(LEVELS.length).fill(0)
      };
    }

    function loadProgress() {
      try {
        const saved = localStorage.getItem(SAVE_KEY);
        if (!saved) return defaultProgress();
        const value = JSON.parse(saved);
        if (!value || !Array.isArray(value.bestTimes) || !Array.isArray(value.bestShards)) {
          throw new Error('Saved progress has an invalid shape.');
        }
        return {
          bestTimes: LEVELS.map((_, i) =>
            Number.isFinite(value.bestTimes[i]) ? value.bestTimes[i] : null
          ),
          bestShards: LEVELS.map((_, i) =>
            Number.isFinite(value.bestShards[i]) ? clamp(value.bestShards[i], 0, 3) : 0
          )
        };
      } catch (error) {
        console.warn('Could not load Wisp & Moonlight progress:', error);
        return defaultProgress();
      }
    }

    function saveProgress() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
      } catch (error) {
        console.warn('Could not save Wisp & Moonlight progress:', error);
      }
    }

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    function overlaps(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x &&
        a.y < b.y + b.h && a.y + a.h > b.y;
    }

    function cloneItems(items, type) {
      return items.map((item, index) => ({
        ...item,
        id: `${type}-${index}`,
        type,
        alpha: type === 'shadow' ? 1 : 0.12,
        lit: false,
        solid: false,
        charge: 0,
        charged: false,
        sparkTimer: random() * 0.3,
        moving: item.moving ? { ...item.moving } : null,
        collected: false
      }));
    }

    function buildBackground(levelIndex) {
      if (!staticCanvas) {
        staticCanvas = document.createElement('canvas');
        staticCanvas.width = W;
        staticCanvas.height = H;
        staticContext = staticCanvas.getContext('2d');
      }
      const bg = staticContext;
      const palette = PALETTES[levelIndex];
      const gradient = bg.createLinearGradient(0, 0, 0, H);
      gradient.addColorStop(0, palette[0]);
      gradient.addColorStop(0.58, palette[1]);
      gradient.addColorStop(1, palette[2]);
      bg.fillStyle = gradient;
      bg.fillRect(0, 0, W, H);
      const haze = bg.createRadialGradient(W * 0.55, 300, 10, W * 0.55, 300, 440);
      haze.addColorStop(0, 'rgba(125, 147, 195, 0.14)');
      haze.addColorStop(1, 'rgba(70, 90, 137, 0)');
      bg.fillStyle = haze;
      bg.fillRect(0, 0, W, H);

      bg.fillStyle = palette[3];
      const silhouetteRandom = rng(400 + levelIndex * 131);
      for (let i = 0; i < 18; i += 1) {
        const x = i * 58 - 18 + silhouetteRandom() * 22;
        const width = 32 + silhouetteRandom() * 48;
        const height = 50 + silhouetteRandom() * 110;
        const base = 372 + silhouetteRandom() * 22;
        bg.beginPath();
        bg.moveTo(x, base);
        bg.lineTo(x + 4, base - height * 0.72);
        bg.lineTo(x + width * 0.24, base - height);
        bg.lineTo(x + width * 0.38, base - height * 0.75);
        bg.lineTo(x + width * 0.41, base);
        bg.lineTo(x + width, base);
        bg.closePath();
        bg.fill();
        bg.fillStyle = 'rgba(182, 199, 235, 0.14)';
        bg.fillRect(x + width * 0.25, base - height * 0.61, 3, 14);
        bg.fillStyle = palette[3];
      }
      const vignette = bg.createRadialGradient(W / 2, H / 2, 175, W / 2, H / 2, 620);
      vignette.addColorStop(0, 'rgba(3, 5, 12, 0)');
      vignette.addColorStop(1, 'rgba(3, 5, 12, 0.34)');
      bg.fillStyle = vignette;
      bg.fillRect(0, 0, W, H);
    }

    function loadLevel(index, resetDeaths = true) {
      state.levelIndex = clamp(index, 0, LEVELS.length - 1);
      state.selectedLevel = state.levelIndex;
      activeLevel = LEVELS[state.levelIndex];
      stone = activeLevel.stone.map(item => ({ ...item, type: 'stone' }));
      ethereal = cloneItems(activeLevel.ethereal, 'ethereal');
      shadows = cloneItems(activeLevel.shadows, 'shadow');
      mirrors = activeLevel.mirrors.map(item => ({ ...item, type: 'mirror', active: false }));
      prisms = activeLevel.prisms.map(item => ({ ...item, type: 'prism', active: false }));
      shards = activeLevel.shards.map(item => ({ ...item, type: 'shard', collected: false }));
      switches = activeLevel.switches.map(item => ({
        ...item, type: 'switch', charge: 0, charged: false
      }));
      wells = activeLevel.wells.map(item => ({ ...item, type: 'moonWell' }));
      exitShrine = { ...activeLevel.exit };
      player.x = activeLevel.spawn.x;
      player.y = activeLevel.spawn.y;
      player.vx = 0;
      player.vy = 0;
      player.grounded = false;
      player.coyote = 0;
      player.jumpBuffer = 0;
      player.ignoredEthereal.clear();
      state.mode = 'playing';
      state.time = 0;
      state.runTime = 0;
      state.deaths = resetDeaths ? 0 : state.deaths;
      state.lives = MAX_LIVES;
      state.energy = 100;
      state.beamWidth = 0.2;
      state.beamAngle = 0;
      state.moonX = pointer.x;
      state.lastAimX = pointer.x;
      state.lastAimY = pointer.y;
      state.lastAngle = 0;
      state.gateOpen = switches.length === 0;
      state.portalLit = false;
      state.cameraShake = 0;
      state.deathTimer = 0;
      keys.clear();
      beams = [];
      buildBackground(state.levelIndex);
    }

    function formatTime(seconds) {
      const tenths = Math.floor(seconds * 10);
      const minutes = Math.floor(tenths / 600);
      const secondsPart = Math.floor(tenths / 10) % 60;
      return `${String(minutes).padStart(2, '0')}:${String(secondsPart).padStart(2, '0')}.${tenths % 10}`;
    }

    const audio = {
      context: null,
      master: null,
      chimeTimer: 2,

      init() {
        if (this.context) {
          if (this.context.state === 'suspended') this.context.resume().catch(error =>
            console.warn('Audio could not resume:', error)
          );
          return;
        }
        const AudioContextType = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextType) return;
        try {
          const context = new AudioContextType();
          const master = context.createGain();
          master.gain.value = 0.12;
          master.connect(context.destination);
          this.context = context;
          this.master = master;

          const drone = context.createOscillator();
          const droneGain = context.createGain();
          drone.type = 'sine';
          drone.frequency.value = 58;
          droneGain.gain.value = 0.12;
          drone.connect(droneGain);
          droneGain.connect(master);
          drone.start();

          const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
          const channel = buffer.getChannelData(0);
          for (let i = 0; i < channel.length; i += 1) {
            channel[i] = (Math.random() * 2 - 1) * 0.28;
          }
          const wind = context.createBufferSource();
          const filter = context.createBiquadFilter();
          const windGain = context.createGain();
          wind.buffer = buffer;
          wind.loop = true;
          filter.type = 'lowpass';
          filter.frequency.value = 330;
          windGain.gain.value = 0.035;
          wind.connect(filter);
          filter.connect(windGain);
          windGain.connect(master);
          wind.start();
          this.chimeTimer = 1.8;
        } catch (error) {
          console.warn('Web Audio could not start:', error);
        }
      },

      tone(frequency, duration = 0.32, volume = 0.12, type = 'sine', delay = 0) {
        if (!this.context || state.muted) return;
        const context = this.context;
        const start = context.currentTime + delay;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, start);
        envelope.gain.setValueAtTime(0.0001, start);
        envelope.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0002), start + 0.025);
        envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(envelope);
        envelope.connect(this.master);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.03);
      },

      jump() { this.tone(470, 0.2, 0.09, 'triangle'); },
      solidify() { this.tone(760, 0.35, 0.07, 'sine'); this.tone(1140, 0.5, 0.025, 'sine', 0.05); },
      dissolve() { this.tone(92, 0.55, 0.1, 'triangle'); },
      pickup() {
        [660, 880, 1100].forEach((frequency, index) =>
          this.tone(frequency, 0.23, 0.08, 'sine', index * 0.075)
        );
      },
      complete() {
        [523, 659, 784, 1047].forEach((frequency, index) =>
          this.tone(frequency, 0.48, 0.09, 'sine', index * 0.12)
        );
      },
      update(dt) {
        if (!this.context || state.mode !== 'playing' || state.muted) return;
        this.chimeTimer -= dt;
        if (this.chimeTimer <= 0) {
          const notes = [392, 523, 659, 784, 988];
          this.tone(notes[Math.floor(Math.random() * notes.length)], 1.1, 0.035);
          this.chimeTimer = 3 + Math.random() * 4;
        }
      },
      toggleMute() {
        state.muted = !state.muted;
        if (this.master) this.master.gain.setTargetAtTime(
          state.muted ? 0 : 0.12,
          this.context.currentTime,
          0.04
        );
      }
    };

    function spawnBurst(x, y, count, color, speed = 120) {
      if (prefersReducedMotion) count = Math.min(count, 4);
      for (let i = 0; i < count; i += 1) {
        const angle = random() * Math.PI * 2;
        const velocity = 24 + random() * speed;
        particles.push({
          x, y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          life: 0.45 + random() * 0.65,
          maxLife: 1.1,
          size: 1 + random() * 3,
          color
        });
      }
    }

    function rayBoxDistance(origin, angle, maxDistance, box) {
      const dx = Math.sin(angle);
      const dy = Math.cos(angle);
      let near = 0;
      let far = maxDistance;
      for (const axis of ['x', 'y']) {
        const source = origin[axis];
        const direction = axis === 'x' ? dx : dy;
        const minimum = box[axis];
        const maximum = minimum + box[axis === 'x' ? 'w' : 'h'];
        if (Math.abs(direction) < 1e-8) {
          if (source < minimum || source > maximum) return null;
          continue;
        }
        let a = (minimum - source) / direction;
        let b = (maximum - source) / direction;
        if (a > b) [a, b] = [b, a];
        near = Math.max(near, a);
        far = Math.min(far, b);
        if (near > far) return null;
      }
      return near <= maxDistance ? near : null;
    }

    function occluders() {
      return stone.filter(block => !block.gate || !state.gateOpen);
    }

    // A fan of short rays gives both the visible beam and its stone-cast shadow edge.
    function makeBeam(origin, angle, halfAngle, length, kind = 'primary') {
      const blockers = occluders();
      const points = [origin];
      const rayCount = 48;
      for (let i = 0; i <= rayCount; i += 1) {
        const rayAngle = angle - halfAngle + 2 * halfAngle * i / rayCount;
        let distance = length;
        for (const block of blockers) {
          const hit = rayBoxDistance(origin, rayAngle, distance, block);
          if (hit !== null && hit > 0.5 && hit < distance) distance = hit;
        }
        points.push({
          x: origin.x + Math.sin(rayAngle) * distance,
          y: origin.y + Math.cos(rayAngle) * distance
        });
      }
      return { origin, angle, halfAngle, length, points, kind };
    }

    function pointInPolygon(point, polygon) {
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const a = polygon[i];
        const b = polygon[j];
        if ((a.y > point.y) !== (b.y > point.y) &&
            point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x) {
          inside = !inside;
        }
      }
      return inside;
    }

    function pointLit(point, beam) {
      return pointInPolygon(point, beam.points);
    }

    function segmentIntersection(a, b, c, d) {
      const cross = (p, q, r) =>
        (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
      const onSegment = (p, q, r) =>
        q.x >= Math.min(p.x, r.x) - 1e-8 && q.x <= Math.max(p.x, r.x) + 1e-8 &&
        q.y >= Math.min(p.y, r.y) - 1e-8 && q.y <= Math.max(p.y, r.y) + 1e-8;
      const ab1 = cross(a, b, c);
      const ab2 = cross(a, b, d);
      const cd1 = cross(c, d, a);
      const cd2 = cross(c, d, b);
      if (Math.abs(ab1) <= 1e-8 && onSegment(a, c, b)) return true;
      if (Math.abs(ab2) <= 1e-8 && onSegment(a, d, b)) return true;
      if (Math.abs(cd1) <= 1e-8 && onSegment(c, a, d)) return true;
      if (Math.abs(cd2) <= 1e-8 && onSegment(c, b, d)) return true;
      return ((ab1 > 0 && ab2 < 0) || (ab1 < 0 && ab2 > 0)) &&
        ((cd1 > 0 && cd2 < 0) || (cd1 < 0 && cd2 > 0));
    }

    function rectLit(rect, beam) {
      const corners = [
        { x: rect.x, y: rect.y },
        { x: rect.x + rect.w, y: rect.y },
        { x: rect.x + rect.w, y: rect.y + rect.h },
        { x: rect.x, y: rect.y + rect.h }
      ];
      if (corners.some(point => pointLit(point, beam))) return true;
      if (beam.points.some(point =>
        point.x >= rect.x && point.x <= rect.x + rect.w &&
        point.y >= rect.y && point.y <= rect.y + rect.h
      )) return true;
      for (let i = 0; i < beam.points.length; i += 1) {
        const a = beam.points[i];
        const b = beam.points[(i + 1) % beam.points.length];
        for (let j = 0; j < corners.length; j += 1) {
          if (segmentIntersection(a, b, corners[j], corners[(j + 1) % corners.length])) return true;
        }
      }
      return false;
    }

    function isLit(point) {
      return beams.some(beam => pointLit(point, beam));
    }

    function mirrorHit(mirror, beam) {
      const dx = Math.cos(mirror.angle) * mirror.length / 2;
      const dy = Math.sin(mirror.angle) * mirror.length / 2;
      for (let i = 0; i <= 8; i += 1) {
        const t = i / 8;
        if (pointLit({ x: mirror.x - dx + 2 * dx * t, y: mirror.y - dy + 2 * dy * t }, beam)) {
          return true;
        }
      }
      return false;
    }

    function reflectAngle(incoming, surfaceAngle) {
      const direction = { x: Math.sin(incoming), y: Math.cos(incoming) };
      const normal = { x: -Math.sin(surfaceAngle), y: Math.cos(surfaceAngle) };
      const dot = direction.x * normal.x + direction.y * normal.y;
      const reflected = {
        x: direction.x - 2 * dot * normal.x,
        y: direction.y - 2 * dot * normal.y
      };
      return Math.atan2(reflected.x, reflected.y);
    }

    function buildBeams() {
      if (state.energy <= 0 && Math.sin(state.time * 31) < 0.16) {
        mirrors.forEach(mirror => { mirror.active = false; });
        prisms.forEach(prism => { prism.active = false; });
        return [];
      }
      const ratio = state.energy / 100;
      const halfAngle = state.energy <= 0 ? 0.05 : state.beamWidth * (0.28 + ratio * 0.72);
      const primary = makeBeam(
        { x: state.moonX, y: 100 },
        state.beamAngle,
        halfAngle,
        state.energy <= 0 ? 650 : 940
      );
      const active = [primary];
      for (const mirror of mirrors) {
        mirror.active = mirrorHit(mirror, primary);
        if (!mirror.active) continue;
        const angle = reflectAngle(primary.angle, mirror.angle);
        active.push(makeBeam(
          { x: mirror.x + Math.sin(angle) * 5, y: mirror.y + Math.cos(angle) * 5 },
          angle,
          Math.min(0.1, halfAngle * 0.55),
          760,
          'reflected'
        ));
      }
      const incoming = [...active];
      for (const prism of prisms) {
        const hit = incoming.find(beam => pointLit({ x: prism.x, y: prism.y }, beam));
        prism.active = Boolean(hit);
        if (!hit) continue;
        for (const direction of [-1, 1]) {
          active.push(makeBeam(
            { x: prism.x, y: prism.y + 5 },
            hit.angle + direction * Math.PI / 6,
            Math.min(0.08, halfAngle * 0.48),
            720,
            'split'
          ));
        }
      }
      return active;
    }

    function playDeath() {
      if (state.mode !== 'playing') return;
      state.lives = Math.max(0, state.lives - 1);
      state.mode = state.lives === 0 ? 'lost' : 'dead';
      state.deathTimer = state.mode === 'dead' ? 0.7 : 0;
      state.deaths += 1;
      spawnBurst(player.x + player.w / 2, player.y + player.h / 2, 22, '#acdfff', 150);
      state.cameraShake = prefersReducedMotion ? 0 : 8;
      audio.tone(115, 0.38, 0.1, 'triangle');
    }

    function resetPlayerAfterDeath() {
      player.x = activeLevel.spawn.x;
      player.y = activeLevel.spawn.y;
      player.vx = 0;
      player.vy = 0;
      player.grounded = false;
      player.coyote = 0;
      player.jumpBuffer = 0;
      player.ignoredEthereal.clear();
      state.mode = 'playing';
      state.deathTimer = 0;
    }

    function restartLevel() {
      const oldDeaths = state.deaths;
      loadLevel(state.levelIndex, false);
      state.deaths = oldDeaths;
    }

    function completeLevel() {
      if (state.mode !== 'playing') return;
      state.mode = 'complete';
      spawnBurst(exitShrine.x + exitShrine.w / 2, exitShrine.y + 30, 42, '#d6e5ff', 190);
      audio.complete();
      const count = shards.filter(shard => shard.collected).length;
      const index = state.levelIndex;
      if (progress.bestTimes[index] === null || state.runTime < progress.bestTimes[index]) {
        progress.bestTimes[index] = state.runTime;
      }
      progress.bestShards[index] = Math.max(progress.bestShards[index], count);
      saveProgress();
    }

    function updateEnergy(dt) {
      const movement = Math.abs(pointer.x - state.lastAimX) +
        Math.abs(pointer.y - state.lastAimY) * 0.65;
      const angleDelta = Math.abs(state.beamAngle - state.lastAngle);
      const movingBeam = movement > 0.45 || angleDelta > 0.003;
      const widthCost = Math.max(0, state.beamWidth - 0.2) * 18;
      const difficulty = LEVELS[state.levelIndex].energyDrain;
      let change;
      if (movingBeam) {
        const rate = dt > 0 ? movement / dt : 0;
        change = -(2.8 + Math.min(7, rate * 0.012) + widthCost) * difficulty * dt;
      } else if (widthCost > 0) {
        change = -widthCost * difficulty * dt;
      } else {
        change = 1.8 * dt;
      }
      if (wells.some(well => overlaps(player, well))) change += 26 * dt;
      state.energy = clamp(state.energy + change, 0, 100);
      state.lastAimX = pointer.x;
      state.lastAimY = pointer.y;
      state.lastAngle = state.beamAngle;
    }

    function updatePlatforms(dt) {
      for (const platform of ethereal) {
        const lit = beams.some(beam => rectLit(platform, beam));
        if (lit && !platform.solid) {
          if (overlaps(player, platform)) player.ignoredEthereal.add(platform.id);
          audio.solidify();
        }
        platform.lit = lit;
        platform.solid = lit;
        platform.alpha = lerp(platform.alpha, lit ? 1 : 0.12, 1 - Math.exp(-dt * 5));
        if (lit && platform.moving) {
          const before = platform.x;
          platform.x += platform.moving.speed * platform.moving.direction * dt;
          if (platform.x <= platform.moving.minX || platform.x >= platform.moving.maxX) {
            platform.moving.direction *= -1;
            platform.x = clamp(platform.x, platform.moving.minX, platform.moving.maxX);
          }
          if (player.grounded && Math.abs(player.y + player.h - platform.y) < 2 &&
              player.x + player.w > before && player.x < before + platform.w) {
            player.x += platform.x - before;
          }
        }
        if (player.ignoredEthereal.has(platform.id) && !overlaps(player, platform)) {
          player.ignoredEthereal.delete(platform.id);
        }
        platform.sparkTimer -= dt;
        if (lit && platform.sparkTimer <= 0) {
          const edge = random() < 0.5 ? platform.x : platform.x + platform.w;
          spawnBurst(edge, platform.y + random() * platform.h, 1, '#d8edff', 26);
          platform.sparkTimer = 0.2 + random() * 0.4;
        }
      }

      for (const hazard of shadows) {
        const lit = beams.some(beam => rectLit(hazard, beam));
        if (lit && !hazard.lit) {
          spawnBurst(hazard.x + hazard.w / 2, hazard.y + hazard.h / 2, 16, '#b9dcff', 110);
          audio.dissolve();
        }
        hazard.lit = lit;
        hazard.solid = !lit;
        hazard.alpha = lerp(hazard.alpha, lit ? 0.14 : 1, 1 - Math.exp(-dt * 5));
      }
    }

    function nearbySolids() {
      const margin = 52;
      const closeToPlayer = object =>
        object.x + object.w >= player.x - margin &&
        object.x <= player.x + player.w + margin;
      return [
        ...stone.filter(block => (!block.gate || !state.gateOpen) && closeToPlayer(block)),
        ...ethereal.filter(platform =>
          platform.solid && !player.ignoredEthereal.has(platform.id) && closeToPlayer(platform)
        ),
        ...shadows.filter(hazard => hazard.solid && closeToPlayer(hazard))
      ];
    }

    function touchesDarkHazard(box) {
      if (shadows.some(hazard => hazard.solid && overlaps(box, hazard))) {
        playDeath();
        return true;
      }
      return false;
    }

    function updatePlayer(dt) {
      if (state.mode !== 'playing') return;
      const left = keys.has('ArrowLeft') || keys.has('KeyA') || touchInputs.left.size > 0;
      const right = keys.has('ArrowRight') || keys.has('KeyD') || touchInputs.right.size > 0;
      const direction = Number(right) - Number(left);
      if (direction) {
        player.vx += direction * (player.grounded ? 1850 : 1450) * dt;
      } else {
        const friction = (player.grounded ? 2200 : 560) * dt;
        player.vx = Math.abs(player.vx) < friction ? 0 : player.vx - Math.sign(player.vx) * friction;
      }
      player.vx = clamp(player.vx, -235, 235);
      if (!player.grounded) player.coyote = Math.max(0, player.coyote - dt);
      player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
      if (player.jumpBuffer > 0 && (player.grounded || player.coyote > 0)) {
        player.vy = -JUMP_SPEED;
        player.grounded = false;
        player.coyote = 0;
        player.jumpBuffer = 0;
        player.stretch = 1;
        audio.jump();
      }
      const jumpDown = keys.has('Space') || keys.has('KeyW') || keys.has('ArrowUp') ||
        touchInputs.jump.size > 0;
      player.vy += GRAVITY * (jumpDown && player.vy < 0 ? 0.58 : 1) * dt;
      const solids = nearbySolids();

      const horizontalMovement = player.vx * dt;
      const horizontalSteps = Math.max(1, Math.ceil(Math.abs(horizontalMovement) / MAX_COLLISION_STEP));
      for (let i = 0; i < horizontalSteps; i += 1) {
        player.x = clamp(player.x + horizontalMovement / horizontalSteps, 0, W - player.w);
        if (touchesDarkHazard(player)) return;
        for (const block of solids) {
          if (!overlaps(player, block)) continue;
          player.x = player.vx > 0 ? block.x - player.w : block.x + block.w;
          player.vx = 0;
          break;
        }
        collectShards();
      }

      const previousVelocity = player.vy;
      player.grounded = false;
      const verticalMovement = player.vy * dt;
      const verticalSteps = Math.max(1, Math.ceil(Math.abs(verticalMovement) / MAX_COLLISION_STEP));
      for (let i = 0; i < verticalSteps; i += 1) {
        player.y += verticalMovement / verticalSteps;
        if (touchesDarkHazard(player)) return;
        let collided = false;
        for (const block of solids) {
          if (!overlaps(player, block)) continue;
          if (player.vy > 0) {
            player.y = block.y - player.h;
            player.grounded = true;
            player.vy = 0;
            player.coyote = COYOTE;
            if (previousVelocity > 285) {
              player.squash = clamp(previousVelocity / 760, 0.22, 0.46);
              if (!prefersReducedMotion) {
                state.cameraShake = Math.max(state.cameraShake, clamp(previousVelocity / 105, 2, 6));
              }
            }
          } else if (player.vy < 0) {
            player.y = block.y + block.h;
            player.vy = 0;
          }
          collided = true;
          break;
        }
        collectShards();
        if (collided) break;
      }
      if (player.grounded) player.coyote = COYOTE;
      if (player.y > H + 100) playDeath();

      state.trailTimer -= dt;
      if (Math.abs(player.vx) > 65 && state.trailTimer <= 0) {
        spawnBurst(player.x + player.w / 2, player.y + player.h * 0.7, 1, '#8eeaff', 18);
        state.trailTimer = 0.055;
      }
    }

    function collectShards() {
      for (const shard of shards) {
        if (shard.collected || !overlaps(player, { ...shard, w: 18, h: 22 })) continue;
        const center = { x: shard.x + 9, y: shard.y + 11 };
        const illuminated = isLit(center);
        if ((shard.mode === 'light' && illuminated) || (shard.mode === 'dark' && !illuminated)) {
          shard.collected = true;
          spawnBurst(center.x, center.y, 15, shard.mode === 'dark' ? '#c1a8ff' : '#ffe5a0', 105);
          audio.pickup();
        }
      }
    }

    function updateInteractions(dt) {
      if (state.mode !== 'playing') return;
      collectShards();

      for (const crystalSwitch of switches) {
        if (crystalSwitch.charged) continue;
        const center = {
          x: crystalSwitch.x + crystalSwitch.w / 2,
          y: crystalSwitch.y + crystalSwitch.h / 2
        };
        if (isLit(center)) {
          crystalSwitch.charge = Math.min(1.5, crystalSwitch.charge + dt);
          if (crystalSwitch.charge >= 1.5) {
            crystalSwitch.charged = true;
            spawnBurst(center.x, center.y, 18, '#bce6ff', 120);
            audio.solidify();
          }
        } else {
          crystalSwitch.charge = 0;
        }
      }
      state.gateOpen = switches.every(crystalSwitch => crystalSwitch.charged);

      const target = { x: exitShrine.x + exitShrine.w / 2, y: exitShrine.y + 31 };
      if (state.gateOpen && Math.abs(player.x + player.w / 2 - target.x) < 92 &&
          beams.some(beam => beam.kind === 'primary' && pointLit(target, beam))) {
        state.portalLit = true;
      }
      if (state.portalLit && overlaps(player, exitShrine)) completeLevel();
    }

    function updateDust(dt) {
      state.dustTimer -= dt;
      if (state.dustTimer <= 0) {
        dust.push({
          x: random() * W,
          y: 110 + random() * (H - 150),
          vx: (random() - 0.5) * 8,
          vy: -4 - random() * 8,
          life: 1.3 + random() * 1.5,
          phase: random() * Math.PI * 2
        });
        state.dustTimer = 0.075;
      }
      for (let i = dust.length - 1; i >= 0; i -= 1) {
        const mote = dust[i];
        mote.life -= dt;
        mote.x += mote.vx * dt;
        mote.y += mote.vy * dt;
        if (mote.life <= 0) dust.splice(i, 1);
      }
    }

    function update(dt) {
      state.deltaTime = dt;
      state.time += dt;
      state.fpsElapsed += dt;
      state.fpsFrames += 1;
      if (state.fpsElapsed >= 0.25) {
        state.fps = Math.round(state.fpsFrames / state.fpsElapsed);
        state.fpsElapsed = 0;
        state.fpsFrames = 0;
      }

      if (state.mode === 'dead') {
        state.deathTimer -= dt;
        if (state.deathTimer <= 0) resetPlayerAfterDeath();
      }
      if (state.mode === 'playing') {
        state.runTime += dt;
        const q = keys.has('KeyQ') ? 1 : 0;
        const e = keys.has('KeyE') ? 1 : 0;
        const mouseAim = pointer.inside
          ? ((pointer.y - H * 0.5) / (H * 0.5)) * 0.58
          : 0;
        const aimDirection = Number(keys.has('KeyL')) - Number(keys.has('KeyJ'));
        const targetAngle = clamp(mouseAim + (e - q) * 0.68, -0.68, 0.68);
        state.beamAngle = lerp(state.beamAngle, targetAngle, 1 - Math.exp(-dt * 5));
        if (aimDirection) {
          state.moonX = clamp(state.moonX + aimDirection * 300 * dt, 0, W);
        } else if (pointer.inside) {
          state.moonX = lerp(state.moonX, pointer.x, 1 - Math.exp(-dt * 8));
        }
        updateEnergy(dt);
        beams = buildBeams();
        updatePlatforms(dt);
        updatePlayer(dt);
        updateInteractions(dt);
        updateDust(dt);
      } else if (state.mode === 'title') {
        state.moonX = lerp(state.moonX, pointer.x, 1 - Math.exp(-dt * 3));
      }

      state.cameraShake = Math.max(0, state.cameraShake - dt * 18);
      state.shakeX = state.cameraShake ? (random() * 2 - 1) * state.cameraShake : 0;
      state.shakeY = state.cameraShake ? (random() * 2 - 1) * state.cameraShake * 0.6 : 0;
      player.squash = Math.max(0, player.squash - dt * 2.8);
      player.stretch = Math.max(0, player.stretch - dt * 3.2);
      player.idle += dt * (player.grounded ? 2.7 : 5);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const particle = particles[i];
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 90 * dt;
        particle.vx *= Math.exp(-1.3 * dt);
        if (particle.life <= 0) particles.splice(i, 1);
      }
      audio.update(dt);
    }

    function drawBackground() {
      ctx.drawImage(staticCanvas, 0, 0);
      for (const star of stars) {
        const alpha = 0.2 + (Math.sin(state.time * star.speed + star.phase) + 1) * 0.24;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#dce8ff';
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
        if (star.r > 1.25) {
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillRect(star.x - 3, star.y - 0.5, 6, 1);
          ctx.fillRect(star.x - 0.5, star.y - 3, 1, 6);
        }
      }
      ctx.globalAlpha = 1;
      for (const cloud of clouds) {
        const x = (cloud.x + state.time * cloud.speed) % (W + 160) - 80;
        ctx.save();
        ctx.translate(x, cloud.y);
        ctx.scale(cloud.scale, cloud.scale * 0.5);
        ctx.fillStyle = 'rgba(132, 145, 180, 0.055)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 54, 15, 0, 0, Math.PI * 2);
        ctx.ellipse(36, -7, 43, 14, 0, 0, Math.PI * 2);
        ctx.ellipse(-32, -5, 36, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawMoon() {
      const x = state.moonX + state.shakeX;
      const y = 100 + state.shakeY + Math.sin(state.time * 0.8) * 2;
      const aura = ctx.createRadialGradient(x, y, 4, x, y, 57);
      aura.addColorStop(0, 'rgba(218, 231, 255, 0.24)');
      aura.addColorStop(0.4, 'rgba(157, 189, 255, 0.1)');
      aura.addColorStop(1, 'rgba(157, 189, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y, 57, 0, Math.PI * 2);
      ctx.fill();
      const moon = ctx.createRadialGradient(x - 8, y - 10, 2, x, y, 25);
      moon.addColorStop(0, '#fff');
      moon.addColorStop(0.56, '#e3ebff');
      moon.addColorStop(1, '#aabbe1');
      ctx.fillStyle = moon;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(139, 158, 200, 0.26)';
      ctx.beginPath();
      ctx.arc(x - 7, y + 3, 3.5, 0, Math.PI * 2);
      ctx.arc(x + 6, y - 6, 2.3, 0, Math.PI * 2);
      ctx.arc(x + 8, y + 7, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawBeams() {
      for (const beam of beams) {
        const center = beam.points[Math.floor(beam.points.length / 2)];
        const gradient = ctx.createLinearGradient(beam.origin.x, beam.origin.y, center.x, center.y);
        const tint = beam.kind === 'split' ? '190, 213, 255' : '194, 220, 255';
        gradient.addColorStop(0, `rgba(${tint}, 0.22)`);
        gradient.addColorStop(0.42, `rgba(${tint}, 0.11)`);
        gradient.addColorStop(1, `rgba(${tint}, 0.012)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(beam.points[0].x, beam.points[0].y);
        for (let i = 1; i < beam.points.length; i += 1) ctx.lineTo(beam.points[i].x, beam.points[i].y);
        ctx.closePath();
        ctx.fill();
      }
    }

    function drawStone(block) {
      ctx.fillStyle = '#252c41';
      ctx.fillRect(block.x, block.y, block.w, block.h);
      ctx.fillStyle = '#414b67';
      ctx.fillRect(block.x, block.y, block.w, Math.min(5, block.h));
      ctx.fillStyle = 'rgba(8, 12, 24, 0.28)';
      ctx.fillRect(block.x, block.y + 8, block.w, Math.max(0, block.h - 8));
      if (block.gate) {
        ctx.strokeStyle = state.gateOpen ? 'rgba(210, 233, 255, 0.28)' : 'rgba(207, 183, 226, 0.7)';
        ctx.lineWidth = 2;
        ctx.strokeRect(block.x + 5, block.y + 5, block.w - 10, block.h - 10);
        for (let y = block.y + 12; y < block.y + block.h - 8; y += 14) {
          ctx.fillStyle = state.gateOpen ? 'rgba(200, 229, 255, 0.18)' : '#cbb4db';
          ctx.fillRect(block.x + block.w / 2 - 2, y, 4, 5);
        }
      }
    }

    function drawEthereal(platform) {
      ctx.save();
      ctx.globalAlpha = platform.alpha;
      if (platform.solid) {
        ctx.shadowColor = '#b7d8ff';
        ctx.shadowBlur = 14;
        ctx.fillStyle = 'rgba(181, 211, 250, 0.82)';
        ctx.fillRect(platform.x, platform.y, platform.w, platform.h);
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(239, 247, 255, 0.9)';
        ctx.fillRect(platform.x, platform.y, platform.w, 3);
      } else {
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = '#a9c8f4';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(platform.x + 0.5, platform.y + 0.5, platform.w - 1, platform.h - 1);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    function drawShadow(hazard) {
      ctx.save();
      ctx.globalAlpha = hazard.alpha;
      if (hazard.kind === 'barrier') {
        ctx.fillStyle = '#38273e';
        ctx.shadowColor = '#da8bbd';
        ctx.shadowBlur = hazard.lit ? 1 : 10;
        ctx.fillRect(hazard.x, hazard.y, hazard.w, hazard.h);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(232, 183, 222, 0.65)';
        ctx.strokeRect(hazard.x + 4, hazard.y + 4, hazard.w - 8, hazard.h - 8);
      } else {
        const count = Math.max(2, Math.floor(hazard.w / 16));
        ctx.beginPath();
        ctx.moveTo(hazard.x, hazard.y + hazard.h);
        for (let i = 0; i < count; i += 1) {
          const step = hazard.w / count;
          ctx.lineTo(hazard.x + step * (i + 0.5), hazard.y + (i % 2 ? 3 : 0));
          ctx.lineTo(hazard.x + step * (i + 1), hazard.y + hazard.h);
        }
        ctx.closePath();
        ctx.fillStyle = '#49283e';
        ctx.shadowColor = '#e181ae';
        ctx.shadowBlur = hazard.lit ? 1 : 10;
        ctx.fill();
      }
      ctx.restore();
    }

    function drawMirror(mirror) {
      const dx = Math.cos(mirror.angle) * mirror.length / 2;
      const dy = Math.sin(mirror.angle) * mirror.length / 2;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = mirror.active ? '#effbff' : '#8190aa';
      ctx.lineWidth = 7;
      ctx.shadowColor = '#b7eaff';
      ctx.shadowBlur = mirror.active ? 18 : 5;
      ctx.beginPath();
      ctx.moveTo(mirror.x - dx, mirror.y - dy);
      ctx.lineTo(mirror.x + dx, mirror.y + dy);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#e8f4ff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    function drawPrism(prism) {
      ctx.save();
      ctx.translate(prism.x, prism.y);
      ctx.shadowColor = '#c6e7ff';
      ctx.shadowBlur = prism.active ? 18 : 7;
      ctx.fillStyle = prism.active ? 'rgba(199, 240, 255, 0.94)' : 'rgba(166, 148, 213, 0.74)';
      ctx.beginPath();
      ctx.moveTo(0, -prism.size);
      ctx.lineTo(prism.size * 0.72, 0);
      ctx.lineTo(0, prism.size);
      ctx.lineTo(-prism.size * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(239, 249, 255, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    function drawShard(shard) {
      if (shard.collected) return;
      const color = shard.mode === 'dark' ? '#c1a8ff' : '#ffe5a0';
      const x = shard.x + 9;
      const y = shard.y + 11 + Math.sin(state.time * 2.6 + shard.x) * 3;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fillRect(-6, -6, 12, 12);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff';
      ctx.fillRect(-2, -5, 3, 5);
      ctx.restore();
    }

    function drawSwitch(crystalSwitch) {
      const x = crystalSwitch.x + crystalSwitch.w / 2;
      const y = crystalSwitch.y + crystalSwitch.h / 2;
      const ratio = crystalSwitch.charged ? 1 : crystalSwitch.charge / 1.5;
      ctx.save();
      ctx.shadowColor = '#bce6ff';
      ctx.shadowBlur = crystalSwitch.charged ? 16 : 6 + ratio * 8;
      ctx.fillStyle = crystalSwitch.charged ? '#c9ecff' : '#7181a4';
      ctx.beginPath();
      ctx.moveTo(x, crystalSwitch.y);
      ctx.lineTo(crystalSwitch.x + crystalSwitch.w, y);
      ctx.lineTo(x, crystalSwitch.y + crystalSwitch.h);
      ctx.lineTo(crystalSwitch.x, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 245, 255, 0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.strokeStyle = '#d5ebff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, crystalSwitch.y - 7, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.restore();
    }

    function drawWell(well) {
      ctx.save();
      ctx.shadowColor = '#8edfff';
      ctx.shadowBlur = 12;
      ctx.fillStyle = 'rgba(97, 171, 211, 0.38)';
      ctx.fillRect(well.x, well.y, well.w, well.h);
      ctx.fillStyle = 'rgba(207, 240, 255, 0.86)';
      ctx.fillRect(well.x + 6, well.y + 3, well.w - 12, 2);
      ctx.restore();
    }

    function drawExit() {
      const pulse = 0.5 + Math.sin(state.time * 2.2) * 0.5;
      ctx.save();
      ctx.translate(exitShrine.x + exitShrine.w / 2, exitShrine.y + exitShrine.h / 2);
      ctx.strokeStyle = state.portalLit ? '#dff7ff' : '#8791aa';
      ctx.shadowColor = state.portalLit ? '#c3eeff' : '#8b94ae';
      ctx.shadowBlur = state.portalLit ? 20 + pulse * 12 : 7;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 31, 0, Math.PI, Math.PI * 2);
      ctx.lineTo(17, 31);
      ctx.lineTo(-17, 31);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = state.portalLit ? `rgba(161, 216, 255, ${0.1 + pulse * 0.15})` : 'rgba(127, 139, 166, 0.035)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 13, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawPlayer() {
      const bob = player.grounded ? Math.sin(player.idle) * 1.4 : 0;
      const scaleX = 1 + player.squash * 0.48 - player.stretch * 0.1;
      const scaleY = 1 - player.squash * 0.36 + player.stretch * 0.24;
      ctx.save();
      ctx.translate(player.x + player.w / 2, player.y + player.h / 2 + bob);
      ctx.scale(scaleX, scaleY);
      ctx.shadowColor = '#9eeaff';
      ctx.shadowBlur = 20;
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 25);
      glow.addColorStop(0, 'rgba(194, 250, 255, 0.9)');
      glow.addColorStop(0.45, 'rgba(102, 213, 255, 0.55)');
      glow.addColorStop(1, 'rgba(76, 158, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 1, 21, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      const body = ctx.createLinearGradient(-7, -15, 8, 16);
      body.addColorStop(0, '#f4ffff');
      body.addColorStop(0.42, '#baf7ff');
      body.addColorStop(1, '#6dcbff');
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(10, -12, 12, 1, 7, 10);
      ctx.quadraticCurveTo(4, 14, 8, 17);
      ctx.quadraticCurveTo(1, 15, -3, 19);
      ctx.quadraticCurveTo(-3, 14, -8, 12);
      ctx.bezierCurveTo(-13, 1, -9, -11, 0, -16);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(47, 105, 155, 0.82)';
      ctx.beginPath();
      ctx.ellipse(-3.5, -2, 1.2, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(3.5, -2, 1.2, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawParticles() {
      for (const particle of particles) {
        ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = particle.size > 2 ? 8 : 3;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }

    function drawDust() {
      for (const mote of dust) {
        if (!isLit({ x: mote.x, y: mote.y })) continue;
        ctx.globalAlpha = Math.min(0.48, mote.life * 0.32) *
          (0.5 + Math.sin(state.time * 4 + mote.phase) * 0.5);
        ctx.fillStyle = '#d9efff';
        ctx.beginPath();
        ctx.arc(mote.x, mote.y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawHud() {
      ctx.save();
      ctx.fillStyle = 'rgba(7, 11, 23, 0.78)';
      ctx.fillRect(12, 10, 936, 60);
      ctx.strokeStyle = 'rgba(178, 199, 238, 0.2)';
      ctx.strokeRect(12.5, 10.5, 935, 59);
      ctx.strokeStyle = 'rgba(178, 199, 238, 0.13)';
      for (const x of [142, 344, 602, 756]) {
        ctx.beginPath();
        ctx.moveTo(x, 19);
        ctx.lineTo(x, 61);
        ctx.stroke();
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#8591ae';
      ctx.font = '9px Consolas, monospace';
      ctx.fillText('LEVEL', 25, 29);
      ctx.fillStyle = '#e5ebff';
      ctx.font = '15px Consolas, monospace';
      ctx.fillText(`${String(state.levelIndex + 1).padStart(2, '0')} / 05`, 25, 52);

      ctx.fillStyle = '#8591ae';
      ctx.font = '9px Consolas, monospace';
      ctx.fillText('STARLIGHT SHARDS', 160, 29);
      shards.forEach((shard, i) => {
        ctx.save();
        ctx.translate(176 + i * 27, 48);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = shard.collected
          ? (shard.mode === 'dark' ? '#c1a8ff' : '#ffe5a0')
          : 'rgba(151, 163, 190, 0.2)';
        ctx.strokeStyle = shard.collected ? '#f5f2ff' : 'rgba(175, 188, 219, 0.6)';
        ctx.lineWidth = 1;
        ctx.fillRect(-4, -4, 8, 8);
        ctx.strokeRect(-4, -4, 8, 8);
        ctx.restore();
      });
      ctx.fillStyle = '#c9d3ec';
      ctx.font = '10px Consolas, monospace';
      ctx.fillText(`${shards.filter(shard => shard.collected).length} / 03`, 255, 52);

      const endAngle = -Math.PI / 2 + Math.PI * 2 * state.energy / 100;
      ctx.strokeStyle = 'rgba(141, 160, 199, 0.24)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(380, 40, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = state.energy < 20 ? '#f0a2be' : '#b9e6ff';
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(380, 40, 17, -Math.PI / 2, endAngle);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#e8f4ff';
      ctx.font = '9px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(Math.round(state.energy)), 380, 43);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#8591ae';
      ctx.font = '9px Consolas, monospace';
      ctx.fillText('LUNAR ENERGY', 408, 32);
      ctx.fillStyle = '#c9d3ec';
      ctx.font = '10px Consolas, monospace';
      ctx.fillText(`FOCUS ${Math.round((state.beamWidth - 0.12) / 0.2 * 100)}%`, 408, 50);
      ctx.fillStyle = '#8591ae';
      ctx.font = '8px Consolas, monospace';
      ctx.fillText(`BEAM DRAIN x${LEVELS[state.levelIndex].energyDrain.toFixed(2)}`, 408, 65);

      ctx.fillStyle = '#8591ae';
      ctx.font = '9px Consolas, monospace';
      ctx.fillText('LIVES', 620, 29);
      ctx.fillStyle = '#e5ebff';
      ctx.font = '15px Consolas, monospace';
      ctx.fillText(`${state.lives} / ${MAX_LIVES}`, 620, 52);
      ctx.fillStyle = '#8591ae';
      ctx.font = '9px Consolas, monospace';
      ctx.fillText('SPEEDRUN', 774, 29);
      ctx.fillStyle = '#e5ebff';
      ctx.font = '15px Consolas, monospace';
      ctx.fillText(formatTime(state.runTime), 774, 52);

      ctx.fillStyle = 'rgba(194, 207, 236, 0.62)';
      ctx.font = '9px Consolas, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`FPS ${String(state.fps).padStart(2, '0')}`, 16, H - 12);
      ctx.textAlign = 'right';
      ctx.fillText('HOLD LIGHT STILL TO RECHARGE | MOON WELLS REFILL', W - 16, H - 12);
      ctx.restore();
    }

    function drawLevelHints() {
      if (state.mode !== 'playing') return;
      ctx.save();
      ctx.globalAlpha = state.runTime < 8 ? 0.9 : 0.62;
      ctx.fillStyle = '#d0d9f0';
      ctx.font = '9px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(LEVELS[state.levelIndex].instruction, W / 2, 465);
      if (state.levelIndex === 0 && state.runTime < 8) {
        ctx.fillText('[A/D] MOVE   [SPACE] JUMP   [MOUSE] AIM', W / 2, 484);
      }
      ctx.restore();
    }

    function drawReticle() {
      if (!pointer.inside) return;
      const hover = [...mirrors, ...switches].some(object => {
        const x = object.x + (object.w || 0) / 2;
        const y = object.y + (object.h || 0) / 2;
        return Math.hypot(pointer.x - x, pointer.y - y) < 30;
      });
      const pulse = 5 + Math.sin(state.time * 4) * 1.2 + (hover ? 3 : 0);
      ctx.save();
      ctx.strokeStyle = hover ? '#ffe4aa' : 'rgba(222, 238, 255, 0.86)';
      ctx.shadowColor = hover ? '#ffe4aa' : '#b7eaff';
      ctx.shadowBlur = hover ? 13 : 6;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, pulse, 0, Math.PI * 2);
      ctx.moveTo(pointer.x - 12, pointer.y);
      ctx.lineTo(pointer.x - 6, pointer.y);
      ctx.moveTo(pointer.x + 6, pointer.y);
      ctx.lineTo(pointer.x + 12, pointer.y);
      ctx.moveTo(pointer.x, pointer.y - 12);
      ctx.lineTo(pointer.x, pointer.y - 6);
      ctx.moveTo(pointer.x, pointer.y + 6);
      ctx.lineTo(pointer.x, pointer.y + 12);
      ctx.stroke();
      ctx.restore();
    }

    function drawWorld() {
      drawBackground();
      ctx.save();
      ctx.translate(state.shakeX, state.shakeY);
      drawBeams();
      drawDust();
      for (const shard of shards) drawShard(shard);
      for (const block of stone) drawStone(block);
      for (const platform of ethereal) drawEthereal(platform);
      for (const hazard of shadows) drawShadow(hazard);
      for (const well of wells) drawWell(well);
      for (const crystalSwitch of switches) drawSwitch(crystalSwitch);
      for (const mirror of mirrors) drawMirror(mirror);
      for (const prism of prisms) drawPrism(prism);
      drawExit();
      drawParticles();
      if (state.mode !== 'dead' || Math.floor(state.time * 14) % 2 === 0) drawPlayer();
      ctx.restore();
      drawMoon();
      drawHud();
      drawLevelHints();
    }

    function button(label, rect, selected = false) {
      const hover = pointer.x >= rect.x && pointer.x <= rect.x + rect.w &&
        pointer.y >= rect.y && pointer.y <= rect.y + rect.h;
      ctx.fillStyle = hover || selected ? 'rgba(176, 204, 255, 0.2)' : 'rgba(26, 34, 57, 0.84)';
      ctx.strokeStyle = hover || selected ? 'rgba(207, 227, 255, 0.8)' : 'rgba(151, 168, 220, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#eef3ff';
      ctx.font = '600 13px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2);
      ctx.textBaseline = 'alphabetic';
      return hover;
    }

    function drawTitle() {
      drawBackground();
      drawMoon();
      ctx.fillStyle = 'rgba(6, 9, 20, 0.48)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#dfe9ff';
      ctx.font = '700 43px "Segoe UI", Arial, sans-serif';
      ctx.fillText('WISP & MOONLIGHT', W / 2, 140);
      ctx.fillStyle = '#9aa9cc';
      ctx.font = '12px Consolas, monospace';
      ctx.fillText('FIVE CHAPTERS BENEATH A WATCHFUL MOON', W / 2, 168);
      ui.play = { x: 380, y: 205, w: 200, h: 48 };
      button('PLAY', ui.play, true);
      ctx.fillStyle = '#8591ae';
      ctx.font = '10px Consolas, monospace';
      ctx.fillText('CHOOSE A CHAPTER', W / 2, 292);
      const cardWidth = 132;
      const gap = 12;
      const startX = (W - (cardWidth * 5 + gap * 4)) / 2;
      ui.levelCards = [];
      for (let i = 0; i < LEVELS.length; i += 1) {
        const rect = { x: startX + i * (cardWidth + gap), y: 307, w: cardWidth, h: 126 };
        ui.levelCards.push(rect);
        const hover = pointer.x >= rect.x && pointer.x <= rect.x + rect.w &&
          pointer.y >= rect.y && pointer.y <= rect.y + rect.h;
        ctx.fillStyle = i === state.selectedLevel || hover
          ? 'rgba(135, 161, 220, 0.18)' : 'rgba(14, 20, 38, 0.82)';
        ctx.strokeStyle = i === state.selectedLevel || hover
          ? 'rgba(203, 222, 255, 0.7)' : 'rgba(151, 168, 220, 0.22)';
        ctx.beginPath();
        ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dbe6ff';
        ctx.font = '600 12px Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`0${i + 1}`, rect.x + 12, rect.y + 24);
        ctx.fillStyle = '#bac8e3';
        ctx.font = '10px Consolas, monospace';
        ctx.fillText(LEVELS[i].name, rect.x + 12, rect.y + 48, rect.w - 22);
        ctx.fillStyle = '#7f8ba8';
        ctx.font = '9px Consolas, monospace';
        ctx.fillText(`BEAM x${LEVELS[i].energyDrain.toFixed(2)}`, rect.x + 12, rect.y + 67);
        ctx.fillText(progress.bestTimes[i] === null ? 'BEST --:--.-' : `BEST ${formatTime(progress.bestTimes[i])}`,
          rect.x + 12, rect.y + 82, rect.w - 22);
        ctx.fillText(`SHARDS ${progress.bestShards[i]} / 3`, rect.x + 12, rect.y + 104);
      }
      ctx.fillStyle = 'rgba(194, 207, 236, 0.65)';
      ctx.font = '10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CLICK PLAY OR PRESS ENTER  |  A/D MOVE  |  SPACE JUMP  |  MOUSE AIM', W / 2, 468);
      ctx.textAlign = 'left';
      drawReticle();
    }

    function drawOverlay(title, subtitle) {
      ctx.fillStyle = 'rgba(5, 8, 18, 0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(12, 18, 35, 0.96)';
      ctx.strokeStyle = 'rgba(170, 192, 235, 0.36)';
      ctx.beginPath();
      ctx.roundRect(235, 120, 490, 300, 12);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e7efff';
      ctx.font = '700 27px "Segoe UI", Arial, sans-serif';
      ctx.fillText(title, W / 2, 175);
      ctx.fillStyle = '#a4b1ce';
      ctx.font = '12px Consolas, monospace';
      ctx.fillText(subtitle, W / 2, 204);
      ctx.textAlign = 'left';
    }

    function drawPause() {
      drawWorld();
      drawOverlay('PAUSED', LEVELS[state.levelIndex].name.toUpperCase());
      ui.resume = { x: 278, y: 267, w: 180, h: 48 };
      ui.pauseRestart = { x: 502, y: 267, w: 180, h: 48 };
      button('RESUME', ui.resume, true);
      button('RESTART', ui.pauseRestart);
      ctx.fillStyle = '#8f9bb5';
      ctx.font = '10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ESC TO RESUME', W / 2, 358);
      ctx.textAlign = 'left';
      drawReticle();
    }

    function drawComplete() {
      drawWorld();
      const finalLevel = state.levelIndex === LEVELS.length - 1;
      drawOverlay(finalLevel ? 'THE NIGHT OPENS' : 'CHAPTER COMPLETE',
        LEVELS[state.levelIndex].name.toUpperCase());
      const collected = shards.filter(shard => shard.collected).length;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#b8c5e0';
      ctx.font = '12px Consolas, monospace';
      ctx.fillText(`TIME  ${formatTime(state.runTime)}     SHARDS  ${collected} / 3     DEATHS  ${state.deaths}`, W / 2, 240);
      ui.next = { x: 272, y: 278, w: 190, h: 50 };
      ui.replay = { x: 498, y: 278, w: 190, h: 50 };
      button(finalLevel ? 'LEVEL SELECT' : 'NEXT LEVEL', ui.next, true);
      button('REPLAY', ui.replay);
      ctx.fillStyle = '#8997b4';
      ctx.font = '10px Consolas, monospace';
      ctx.fillText('BEST TIME AND SHARDS SAVED', W / 2, 367);
      ctx.textAlign = 'left';
      drawReticle();
    }

    function drawLost() {
      drawWorld();
      drawOverlay('LIGHT LOST', LEVELS[state.levelIndex].name.toUpperCase());
      const collected = shards.filter(shard => shard.collected).length;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#b8c5e0';
      ctx.font = '12px Consolas, monospace';
      ctx.fillText(`TIME  ${formatTime(state.runTime)}     SHARDS  ${collected} / 3     DEATHS  ${state.deaths}`, W / 2, 240);
      ui.retry = { x: 278, y: 278, w: 180, h: 50 };
      ui.select = { x: 502, y: 278, w: 180, h: 50 };
      button('RETRY CHAPTER', ui.retry, true);
      button('CHAPTER SELECT', ui.select);
      ctx.fillStyle = '#8997b4';
      ctx.font = '10px Consolas, monospace';
      ctx.fillText('ALL LIVES USED', W / 2, 367);
      ctx.textAlign = 'left';
      drawReticle();
    }

    function draw() {
      touchControls.hidden = state.mode !== 'playing';
      if (touchControls.hidden) {
        touchInputs.left.clear();
        touchInputs.right.clear();
        touchInputs.jump.clear();
      }
      ui.play = null;
      ui.levelCards = [];
      if (state.mode === 'title') {
        drawTitle();
      } else if (state.mode === 'paused') {
        drawPause();
      } else if (state.mode === 'complete') {
        drawComplete();
      } else if (state.mode === 'lost') {
        drawLost();
      } else {
        drawWorld();
        drawReticle();
      }
    }

    function positionFromEvent(event) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clamp((event.clientX - rect.left) * W / rect.width, 0, W);
      pointer.y = clamp((event.clientY - rect.top) * H / rect.height, 0, H);
      pointer.inside = true;
    }

    function hit(rect) {
      return rect && pointer.x >= rect.x && pointer.x <= rect.x + rect.w &&
        pointer.y >= rect.y && pointer.y <= rect.y + rect.h;
    }

    function startLevel(index) {
      audio.init();
      loadLevel(index);
      canvas.focus();
    }

    function nextLevel() {
      if (state.levelIndex + 1 < LEVELS.length) startLevel(state.levelIndex + 1);
      else {
        state.mode = 'title';
        state.selectedLevel = 0;
        buildBackground(0);
      }
    }

    function onPointerDown(event) {
      positionFromEvent(event);
      pointer.down = true;
      audio.init();
      if (state.mode === 'title') {
        for (let i = 0; i < ui.levelCards.length; i += 1) {
          if (hit(ui.levelCards[i])) {
            state.selectedLevel = i;
            buildBackground(i);
            return;
          }
        }
        if (hit(ui.play)) startLevel(state.selectedLevel);
      } else if (state.mode === 'paused') {
        if (hit(ui.resume)) state.mode = 'playing';
        else if (hit(ui.pauseRestart)) restartLevel();
      } else if (state.mode === 'complete') {
        if (hit(ui.next)) nextLevel();
        else if (hit(ui.replay)) startLevel(state.levelIndex);
      } else if (state.mode === 'lost') {
        if (hit(ui.retry)) startLevel(state.levelIndex);
        else if (hit(ui.select)) {
          state.selectedLevel = state.levelIndex;
          state.mode = 'title';
          buildBackground(state.selectedLevel);
        }
      }
    }

    canvas.addEventListener('pointermove', positionFromEvent);
    canvas.addEventListener('pointerleave', () => { pointer.inside = false; });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', () => { pointer.down = false; });
    canvas.addEventListener('contextmenu', event => event.preventDefault());
    canvas.addEventListener('wheel', event => {
      event.preventDefault();
      if (state.mode === 'playing') {
        state.beamWidth = clamp(state.beamWidth + (event.deltaY < 0 ? 0.02 : -0.02), 0.12, 0.32);
      }
    }, { passive: false });

    for (const button of touchControls.querySelectorAll('[data-touch-control]')) {
      const action = button.dataset.touchControl;
      const pointers = touchInputs[action];
      button.addEventListener('pointerdown', event => {
        if (state.mode !== 'playing') return;
        event.preventDefault();
        const alreadyPressed = pointers.size > 0;
        pointers.add(event.pointerId);
        button.setPointerCapture(event.pointerId);
        if (action === 'jump' && !alreadyPressed) player.jumpBuffer = JUMP_BUFFER;
      });
      const release = event => {
        const wasPressed = pointers.delete(event.pointerId);
        if (action === 'jump' && wasPressed && pointers.size === 0 && player.vy < -90) {
          player.vy *= 0.52;
        }
      };
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
      button.addEventListener('lostpointercapture', release);
    }

    touchControls.querySelector('[data-touch-action="pause"]').addEventListener('pointerdown', event => {
      if (state.mode !== 'playing') return;
      event.preventDefault();
      state.mode = 'paused';
      clearHeldInputs();
    });

    window.addEventListener('keydown', event => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(event.code)) event.preventDefault();
      if (event.code === 'KeyM' && !event.repeat) {
        audio.init();
        audio.toggleMute();
        return;
      }
      if (event.code === 'Escape') {
        if (state.mode === 'playing') {
          state.mode = 'paused';
          clearHeldInputs();
        } else if (state.mode === 'paused') {
          state.mode = 'playing';
        } else if (state.mode === 'lost') {
          state.selectedLevel = state.levelIndex;
          state.mode = 'title';
          buildBackground(state.selectedLevel);
        } else if (state.mode === 'complete') {
          state.selectedLevel = state.levelIndex;
          state.mode = 'title';
          buildBackground(state.selectedLevel);
        }
        return;
      }
      if (state.mode === 'title' && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
        const direction = event.code === 'ArrowRight' ? 1 : -1;
        state.selectedLevel = clamp(state.selectedLevel + direction, 0, LEVELS.length - 1);
        buildBackground(state.selectedLevel);
        return;
      }
      if (state.mode === 'title' && ['Enter', 'Space'].includes(event.code)) {
        startLevel(state.selectedLevel);
        return;
      }
      if (state.mode === 'complete' && ['Enter', 'Space'].includes(event.code)) {
        nextLevel();
        return;
      }
      if (state.mode === 'lost' && ['Enter', 'Space'].includes(event.code)) {
        startLevel(state.levelIndex);
        return;
      }
      if (event.code === 'KeyR' && !event.repeat &&
          (state.mode === 'playing' || state.mode === 'paused' || state.mode === 'dead' ||
            state.mode === 'complete' || state.mode === 'lost')) {
        restartLevel();
        return;
      }
      if (state.mode !== 'playing') return;
      const jump = ['Space', 'KeyW', 'ArrowUp'].includes(event.code);
      if (jump && !keys.has(event.code)) player.jumpBuffer = JUMP_BUFFER;
      keys.add(event.code);
      audio.init();
    });

    window.addEventListener('keyup', event => {
      keys.delete(event.code);
      if (['Space', 'KeyW', 'ArrowUp'].includes(event.code) && player.vy < -90) {
        player.vy *= 0.52;
      }
    });
    window.addEventListener('blur', clearHeldInputs);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'playing') {
        state.mode = 'paused';
        clearHeldInputs();
      }
    });

    buildBackground(0);
    function frame(timestamp) {
      if (!state.lastFrame) state.lastFrame = timestamp;
      // The 30 ms cap prevents tab-switch jumps and keeps thin hazards from tunneling.
      const dt = Math.min((timestamp - state.lastFrame) / 1000, 1 / 30);
      state.lastFrame = timestamp;
      update(dt);
      draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
