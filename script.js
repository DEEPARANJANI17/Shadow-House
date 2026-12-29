/**
 * Shadow House - Core Game Engine
 * Modular structure for adding entities, lighting, audio, and mechanics.
 */

class ShadowHouseGame {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas element with id "${canvasId}" not found.`);
    }

    this.ctx = this.canvas.getContext("2d");
    this.width = this.canvas.width;
    this.height = this.canvas.height;

    this.lastTimestamp = 0;
    this.isRunning = false;
    this.isGameOver = false;
    this.gameOverReason = "";
    this.isLevelComplete = false;
    this.currentLevel = 1;
    this.level2TimeRemaining = 90;
    this.score = 0;

    // Registry for modular game systems (e.g., input, player, map, lighting)
    this.systems = [];

    // Ambient dust/ash particles for the dark horror atmosphere
    this.ambientParticles = this.createAmbientParticles(36);
  }

  /**
   * Register a system with optional update(dt) and render(ctx) methods.
   * Allows new mechanics to be plugged in without modifying core loop logic.
   */
  registerSystem(system) {
    this.systems.push(system);
  }

  createAmbientParticles(count) {
    const particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 10 - 3,
        alpha: Math.random() * 0.25 + 0.05
      });
    }
    return particles;
  }

  init() {
    for (const system of this.systems) {
      if (typeof system.init === "function") {
        system.init(this);
      }
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    requestAnimationFrame((timestamp) => this.loop(timestamp));
  }

  loop(timestamp) {
    if (!this.isRunning) return;

    // Clamp delta time (in seconds) to prevent large jumps on tab switch
    const deltaTime = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = timestamp;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame((nextTimestamp) => this.loop(nextTimestamp));
  }

  triggerGameOver(reason = "You were consumed by the darkness.") {
    this.isGameOver = true;
    this.gameOverReason = reason;
  }

  addScore(points) {
    this.score += points;
  }

  completeLevel(player) {
    if (this.isLevelComplete) return;
    this.isLevelComplete = true;

    const levelBonus = 500;
    const energyBonus = player ? Math.round(player.flashlightEnergy * 2) : 0;
    const timeBonus = this.currentLevel === 2 ? Math.round(this.level2TimeRemaining * 5) : 0;
    this.addScore(levelBonus + energyBonus + timeBonus);
  }

  update(dt) {
    if (this.isGameOver || this.isLevelComplete) return;

    // Level 2 countdown timer using elapsed time
    if (this.currentLevel === 2) {
      this.level2TimeRemaining = Math.max(0, this.level2TimeRemaining - dt);
      if (this.level2TimeRemaining <= 0) {
        this.triggerGameOver("Time's up! You were trapped in the house.");
        return;
      }
    }
    // Update ambient atmosphere
    for (const p of this.ambientParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.y < -4) {
        p.y = this.height + 4;
        p.x = Math.random() * this.width;
      }
      if (p.x < -4) p.x = this.width + 4;
      if (p.x > this.width + 4) p.x = -4;
    }

    // Update registered game systems
    for (const system of this.systems) {
      if (typeof system.update === "function") {
        system.update(dt, this);
      }
    }
  }

  render() {
    const { ctx, width, height } = this;

    // Clear & draw dark horror background
    ctx.fillStyle = "#08080c";
    ctx.fillRect(0, 0, width, height);

    // Subtle radial vignette
    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      height * 0.15,
      width / 2,
      height / 2,
      width * 0.65
    );
    vignette.addColorStop(0, "rgba(22, 22, 30, 0.25)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.88)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    // Render ambient dust particles
    for (const p of this.ambientParticles) {
      ctx.fillStyle = `rgba(180, 180, 195, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Render registered game systems
    for (const system of this.systems) {
      if (typeof system.render === "function") {
        system.render(ctx, this);
      }
    }

    if (this.currentLevel === 2) {
      this.renderLevel2Timer(ctx, width);
    }

    if (this.isGameOver) {
      this.renderGameOver(ctx, width, height);
    } else if (this.isLevelComplete) {
      this.renderLevelComplete(ctx, width, height);
    }
  }

  renderLevel2Timer(ctx, width) {
    const totalSeconds = Math.ceil(this.level2TimeRemaining);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    const isLow = this.level2TimeRemaining < 15;

    ctx.save();
    ctx.fillStyle = "rgba(10, 10, 14, 0.78)";
    ctx.fillRect(width - 158, 28, 130, 32);
    ctx.strokeStyle = isLow ? "#e05252" : "rgba(180, 180, 195, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width - 158, 28, 130, 32);

    ctx.textAlign = "center";
    ctx.fillStyle = isLow ? "#e05252" : "#cfd4dc";
    ctx.font = 'bold 16px "Courier New", Courier, monospace';
    ctx.fillText(`TIME ${formatted}`, width - 93, 49);
    ctx.restore();
  }

  renderLevelComplete(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#4ec970";
    ctx.font = 'bold 42px "Courier New", Courier, monospace';
    if (this.currentLevel < 2) {
      ctx.fillText(`LEVEL ${this.currentLevel} COMPLETED`, width / 2, height / 2 - 16);
      ctx.fillStyle = "#cfd4dc";
      ctx.font = '18px "Courier New", Courier, monospace';
      ctx.fillText(`Score: ${this.score}`, width / 2, height / 2 + 20);
      ctx.fillText("Press SPACE or ENTER for Level 2", width / 2, height / 2 + 48);
    } else {
      ctx.fillText("YOU ESCAPED!", width / 2, height / 2 - 16);
      ctx.fillStyle = "#cfd4dc";
      ctx.font = '18px "Courier New", Courier, monospace';
      ctx.fillText(`Final Score: ${this.score}`, width / 2, height / 2 + 24);
    }
    ctx.restore();
  }

  renderGameOver(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#b82525";
    ctx.font = 'bold 48px "Courier New", Courier, monospace';
    ctx.fillText("GAME OVER", width / 2, height / 2 - 16);

    ctx.fillStyle = "#cfd4dc";
    ctx.font = '18px "Courier New", Courier, monospace';
    ctx.fillText(this.gameOverReason, width / 2, height / 2 + 24);
    ctx.fillText(`Final Score: ${this.score}`, width / 2, height / 2 + 54);
    ctx.restore();
  }
}

/**
 * Single-screen haunted house environment.
 * Stores walls, doors, damagedFloors, and furniture in arrays
 * for future collision detection and level transitions.
 */
class HauntedHouseEnvironment {
  constructor() {
    this.walls = [];
    this.doors = [];
    this.damagedFloors = [];
    this.furniture = [];
    this.switches = [];
    this.rechargeStations = [];
    this.movingObstacles = [];
    this.shiftTimer = 0;
    this.shiftInterval = 7;
    this.shiftWarningDuration = 2;
    this.exit = null;
  }

  init() {
    this.buildLevel(1);
  }

  buildLevel(level = 1) {
    const wallThickness = 20;
    const outerWalls = [
      { x: 0, y: 0, w: 960, h: wallThickness }, // Top
      { x: 0, y: 600 - wallThickness, w: 960, h: wallThickness }, // Bottom
      { x: 0, y: 0, w: wallThickness, h: 600 }, // Left
      { x: 960 - wallThickness, y: 0, w: wallThickness, h: 600 } // Right
    ];

    if (level === 2) {
      // Level 2: Narrower corridors, more internal walls, obstacles, and 3 switches
      this.walls = [
        ...outerWalls,
        { x: 180, y: 20, w: 16, h: 240 },
        { x: 180, y: 340, w: 16, h: 240 },
        { x: 350, y: 140, w: 16, h: 320 },
        { x: 350, y: 140, w: 180, h: 16 },
        { x: 610, y: 140, w: 16, h: 320 },
        { x: 430, y: 444, w: 180, h: 16 },
        { x: 770, y: 20, w: 16, h: 240 },
        { x: 770, y: 340, w: 16, h: 240 }
      ];

      this.doors = [];

      this.damagedFloors = [
        { x: 250, y: 260, w: 60, h: 40, type: "broken_planks" },
        { x: 440, y: 280, w: 85, h: 42, type: "cracked_stone" },
        { x: 660, y: 190, w: 58, h: 38, type: "dark_stain" }
      ];

      this.furniture = [
        { type: "bookshelf", x: 36, y: 36, w: 110, h: 28, solid: true },
        { type: "table", x: 230, y: 100, w: 70, h: 48, solid: true },
        { type: "crate", x: 400, y: 220, w: 42, h: 42, solid: true },
        { type: "crate", x: 520, y: 340, w: 42, h: 42, solid: true },
        { type: "table", x: 660, y: 470, w: 76, h: 48, solid: true },
        { type: "bed", x: 820, y: 42, w: 100, h: 64, solid: true }
      ];

      // Three electrical switches
      this.switches = [
        { x: 60, y: 520, w: 16, h: 16, activated: false },
        { x: 472, y: 200, w: 16, h: 16, activated: false },
        { x: 890, y: 220, w: 16, h: 16, activated: false }
      ];

      // Recharge stations placed farther apart to encourage exploration
      this.rechargeStations = [
        { x: 90, y: 100, radius: 12, restoreAmount: 50, cooldown: 0, maxCooldown: 6, pulsePhase: 0 },
        { x: 870, y: 510, radius: 12, restoreAmount: 50, cooldown: 0, maxCooldown: 6, pulsePhase: 1.5 }
      ];

      // Moving walls/obstacles that periodically open/close routes while keeping a valid path
      this.shiftTimer = 0;
      this.movingObstacles = [
        {
          x: 180,
          y: 260,
          w: 16,
          h: 80,
          posA: { x: 180, y: 260 },
          posB: { x: 180, y: 180 },
          atA: true,
          solid: true
        },
        {
          x: 770,
          y: 180,
          w: 16,
          h: 80,
          posA: { x: 770, y: 180 },
          posB: { x: 770, y: 260 },
          atA: true,
          solid: true
        }
      ];

      this.exit = { x: 440, y: 20, w: 80, h: 14 };
      return;
    }

    this.movingObstacles = [];

    // Level 1: Simple haunted room with wide corridors and minimal obstacles
    this.walls = [
      ...outerWalls,
      { x: 240, y: 180, w: 16, h: 240 },
      { x: 704, y: 180, w: 16, h: 240 }
    ];

    // No locked doors blocking Level 1
    this.doors = [];

    // Minimal floor damage for atmosphere
    this.damagedFloors = [
      { x: 430, y: 270, w: 85, h: 42, type: "cracked_stone" },
      { x: 110, y: 260, w: 58, h: 36, type: "broken_planks" }
    ];

    // Fewer obstacles so the player can learn movement easily
    this.furniture = [
      { type: "table", x: 100, y: 100, w: 76, h: 52, solid: true },
      { type: "crate", x: 800, y: 440, w: 46, h: 46, solid: true }
    ];

    // Two electrical switches
    this.switches = [
      { x: 120, y: 480, w: 16, h: 16, activated: false },
      { x: 820, y: 110, w: 16, h: 16, activated: false }
    ];

    // Easily accessible recharge stations
    this.rechargeStations = [
      { x: 480, y: 360, radius: 12, restoreAmount: 50, cooldown: 0, maxCooldown: 5, pulsePhase: 0 },
      { x: 480, y: 160, radius: 12, restoreAmount: 50, cooldown: 0, maxCooldown: 5, pulsePhase: 1.5 }
    ];

    // Exit on the opposite side of the entrance
    this.exit = { x: 440, y: 20, w: 80, h: 14 };
  }

  update(dt) {
    for (const station of this.rechargeStations) {
      if (station.cooldown > 0) {
        station.cooldown = Math.max(0, station.cooldown - dt);
      }
      station.pulsePhase += dt * 3;
    }

    if (this.movingObstacles.length > 0) {
      this.shiftTimer += dt;
      if (this.shiftTimer >= this.shiftInterval) {
        this.shiftTimer = 0;
        for (const obs of this.movingObstacles) {
          obs.atA = !obs.atA;
          const target = obs.atA ? obs.posA : obs.posB;
          obs.x = target.x;
          obs.y = target.y;
        }
      }
    }
  }

  render(ctx, game) {
    this.renderFloor(ctx, game.width, game.height);
    this.renderDamagedFloors(ctx);
    this.renderFurniture(ctx);
    this.renderDoors(ctx);
    this.renderSwitches(ctx);
    this.renderRechargeStations(ctx);
    this.renderExit(ctx);
    this.renderMovingObstacles(ctx, game);
    this.renderWalls(ctx);
  }

  renderFloor(ctx, width, height) {
    // Dark wooden/stone floor base
    ctx.fillStyle = "#101015";
    ctx.fillRect(0, 0, width, height);

    // Subtle floorboards pattern
    ctx.strokeStyle = "#191921";
    ctx.lineWidth = 1;
    const plankHeight = 30;
    for (let y = 0; y < height; y += plankHeight) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Dark corridor shadow overlay in the center hallway
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fillRect(340, 20, 260, 560);
  }

  renderDamagedFloors(ctx) {
    for (const patch of this.damagedFloors) {
      if (patch.type === "broken_planks") {
        ctx.fillStyle = "#08080b";
        ctx.fillRect(patch.x, patch.y, patch.w, patch.h);

        ctx.strokeStyle = "#2b1d14";
        ctx.lineWidth = 2;
        ctx.strokeRect(patch.x, patch.y, patch.w, patch.h);

        // Jagged crack lines
        ctx.strokeStyle = "#1c1410";
        ctx.beginPath();
        ctx.moveTo(patch.x + 6, patch.y + 6);
        ctx.lineTo(patch.x + patch.w * 0.5, patch.y + patch.h * 0.6);
        ctx.lineTo(patch.x + patch.w - 8, patch.y + patch.h - 6);
        ctx.stroke();
      } else if (patch.type === "cracked_stone") {
        ctx.fillStyle = "#18181f";
        ctx.fillRect(patch.x, patch.y, patch.w, patch.h);

        ctx.strokeStyle = "#070709";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(patch.x + 8, patch.y + 4);
        ctx.lineTo(patch.x + patch.w * 0.45, patch.y + patch.h * 0.5);
        ctx.lineTo(patch.x + patch.w * 0.75, patch.y + patch.h - 5);
        ctx.moveTo(patch.x + patch.w * 0.45, patch.y + patch.h * 0.5);
        ctx.lineTo(patch.x + patch.w - 6, patch.y + 10);
        ctx.stroke();
      } else {
        // Dark stain
        ctx.fillStyle = "rgba(18, 10, 10, 0.75)";
        ctx.beginPath();
        ctx.ellipse(
          patch.x + patch.w / 2,
          patch.y + patch.h / 2,
          patch.w / 2,
          patch.h / 2,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  renderFurniture(ctx) {
    for (const item of this.furniture) {
      // Base dark brown/grey fill
      if (item.type === "sofa" || item.type === "bed") {
        ctx.fillStyle = "#262228";
      } else {
        ctx.fillStyle = "#2b1d14";
      }
      ctx.fillRect(item.x, item.y, item.w, item.h);

      // Subtle dark outline
      ctx.strokeStyle = "#120c08";
      ctx.lineWidth = 2;
      ctx.strokeRect(item.x, item.y, item.w, item.h);

      // Detail lines
      ctx.strokeStyle = "#3d281c";
      ctx.lineWidth = 1;
      if (item.type === "bookshelf" || item.type === "cabinet") {
        ctx.strokeRect(item.x + 4, item.y + 4, item.w - 8, item.h - 8);
      } else if (item.type === "crate") {
        ctx.beginPath();
        ctx.moveTo(item.x + 2, item.y + 2);
        ctx.lineTo(item.x + item.w - 2, item.y + item.h - 2);
        ctx.stroke();
      } else if (item.type === "bed") {
        ctx.fillStyle = "#33333d";
        ctx.fillRect(item.x + 6, item.y + 6, 26, item.h - 12);
      }
    }
  }

  renderDoors(ctx) {
    for (const door of this.doors) {
      ctx.fillStyle = door.locked ? "#3a2216" : "#4d3324";
      ctx.fillRect(door.x, door.y, door.w, door.h);

      ctx.strokeStyle = "#1f140e";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(door.x, door.y, door.w, door.h);

      // Door handle
      ctx.fillStyle = "#6e6e7a";
      const handleX = door.orientation === "horizontal" ? door.x + door.w - 10 : door.x + 4;
      const handleY = door.orientation === "horizontal" ? door.y + 4 : door.y + door.h - 10;
      ctx.fillRect(handleX, handleY, 4, 4);
    }
  }

  renderSwitches(ctx) {
    for (const sw of this.switches) {
      // Switch box
      ctx.fillStyle = sw.activated ? "#3a404a" : "#25252e";
      ctx.fillRect(sw.x, sw.y, sw.w, sw.h);

      ctx.strokeStyle = "#0e0e12";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sw.x, sw.y, sw.w, sw.h);

      // Indicator LED
      ctx.fillStyle = sw.activated ? "#4ec970" : "#b83232";
      ctx.fillRect(sw.x + 5, sw.y + 5, 6, 6);
    }
  }

  renderRechargeStations(ctx) {
    for (const station of this.rechargeStations) {
      const isReady = station.cooldown <= 0;
      const pulse = isReady ? 0.5 + 0.5 * Math.sin(station.pulsePhase) : 0;

      // Outer glow
      const glowRadius = station.radius + (isReady ? 10 + pulse * 5 : 4);
      const grad = ctx.createRadialGradient(
        station.x,
        station.y,
        2,
        station.x,
        station.y,
        glowRadius
      );
      if (isReady) {
        grad.addColorStop(0, "rgba(80, 220, 255, 0.75)");
        grad.addColorStop(1, "rgba(80, 220, 255, 0)");
      } else {
        grad.addColorStop(0, "rgba(90, 110, 130, 0.35)");
        grad.addColorStop(1, "rgba(90, 110, 130, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(station.x, station.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Station core
      ctx.fillStyle = isReady ? "#38bdf8" : "#3a414d";
      ctx.strokeStyle = "#0e1218";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(station.x, station.y, station.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  renderExit(ctx) {
    if (!this.exit) return;
    const allActivated = this.switches.every((s) => s.activated);
    ctx.fillStyle = allActivated ? "#2e6f40" : "#4d3324";
    ctx.fillRect(this.exit.x, this.exit.y, this.exit.w, this.exit.h);
    ctx.strokeStyle = "#1f140e";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.exit.x, this.exit.y, this.exit.w, this.exit.h);
  }

  renderMovingObstacles(ctx, game) {
    if (this.movingObstacles.length === 0) return;
    const isWarning = this.shiftTimer >= this.shiftInterval - this.shiftWarningDuration;

    for (const obs of this.movingObstacles) {
      ctx.fillStyle = isWarning ? "#4a2525" : "#2b2b36";
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

      ctx.strokeStyle = isWarning ? "#e05252" : "#0b0b0f";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    }

    if (isWarning) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(235, 140, 50, 0.92)";
      ctx.font = 'bold 14px "Courier New", Courier, monospace';
      ctx.fillText("WARNING: WALLS SHIFTING SOON!", game.width / 2, game.height - 32);
      ctx.restore();
    }
  }

  renderWalls(ctx) {
    for (const wall of this.walls) {
      ctx.fillStyle = "#1e1e26";
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

      ctx.strokeStyle = "#0b0b0f";
      ctx.lineWidth = 2;
      ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
    }
  }
}

/**
 * Top-down 2D human player character.
 * Stores position, size, speed, facing direction, flashlight energy,
 * and walking animation state.
 */
class Player {
  constructor(x = 480, y = 540, environment = null) {
    this.x = x;
    this.y = y;
    this.size = 24;
    this.radius = this.size / 2;
    this.environment = environment;

    this.speed = 150;
    this.facingAngle = -Math.PI / 2; // Facing up into the haunted house
    this.facingVector = { x: 0, y: -1 };

    this.flashlightEnergy = 100;
    this.maxFlashlightEnergy = 100;
    this.flashlightOn = true;
    this.flashlightDrainRate = 4; // Energy points per second

    // Walking animation state
    this.isMoving = false;
    this.walkCycle = 0;
    this.walkSpeed = 10;

    // Keyboard input state
    this.keys = new Set();
  }

  init(game) {
    this.game = game;
    window.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        e.preventDefault();
        this.keys.add(key);
      } else if (key === "f" && !e.repeat) {
        if (this.flashlightEnergy > 0) {
          this.flashlightOn = !this.flashlightOn;
        }
      } else if (key === "e" && !e.repeat) {
        if (!this.tryActivateSwitch()) {
          this.tryRechargeFlashlight();
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
    });
  }

  update(dt, game) {
    let dx = 0;
    let dy = 0;

    if (this.keys.has("w") || this.keys.has("arrowup")) dy -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) dy += 1;
    if (this.keys.has("a") || this.keys.has("arrowleft")) dx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx += 1;

    if (dx !== 0 || dy !== 0) {
      // Normalize so diagonal movement keeps the same speed
      const length = Math.hypot(dx, dy);
      const nx = dx / length;
      const ny = dy / length;

      // Move and resolve horizontal collisions first
      const nextX = Math.max(
        this.radius,
        Math.min(game.width - this.radius, this.x + nx * this.speed * dt)
      );
      if (!this.collidesAt(nextX, this.y)) {
        this.x = nextX;
      }

      // Move and resolve vertical collisions separately for smooth wall sliding
      const nextY = Math.max(
        this.radius,
        Math.min(game.height - this.radius, this.y + ny * this.speed * dt)
      );
      if (!this.collidesAt(this.x, nextY)) {
        this.y = nextY;
      }

      this.facingAngle = Math.atan2(ny, nx);
      this.isMoving = true;
      this.walkCycle += dt * this.walkSpeed;
    } else {
      this.isMoving = false;
      this.walkCycle = 0;
    }

    this.facingVector.x = Math.cos(this.facingAngle);
    this.facingVector.y = Math.sin(this.facingAngle);

    // Drain flashlight energy while active and clamp between 0 and 100
    if (this.flashlightOn && this.flashlightEnergy > 0) {
      this.flashlightEnergy = Math.max(
        0,
        Math.min(this.maxFlashlightEnergy, this.flashlightEnergy - this.flashlightDrainRate * dt)
      );
    }

    if (this.flashlightEnergy <= 0) {
      this.flashlightEnergy = 0;
      this.flashlightOn = false;
      game.triggerGameOver("Flashlight battery depleted.");
    }

    // Check if player reached the unlocked exit
    if (this.environment && this.environment.exit) {
      const allActivated = this.environment.switches.every((s) => s.activated);
      const ex = this.environment.exit;
      if (
        allActivated &&
        this.x + this.radius > ex.x &&
        this.x - this.radius < ex.x + ex.w &&
        this.y + this.radius > ex.y &&
        this.y - this.radius < ex.y + ex.h
      ) {
        game.completeLevel(this);
      }
    }
  }

  tryActivateSwitch() {
    const sw = this.getNearbySwitch();
    if (sw && !sw.activated) {
      sw.activated = true;
      if (this.game) {
        this.game.addScore(100);
      }
      return true;
    }
    return false;
  }

  tryRechargeFlashlight() {
    const station = this.getNearbyRechargeStation();
    if (station && station.cooldown <= 0 && this.flashlightEnergy < this.maxFlashlightEnergy) {
      this.flashlightEnergy = Math.min(
        this.maxFlashlightEnergy,
        this.flashlightEnergy + station.restoreAmount
      );
      station.cooldown = station.maxCooldown;
      return true;
    }
    return false;
  }

  getNearbyRechargeStation(maxDist = 42) {
    if (!this.environment) return null;
    for (const station of this.environment.rechargeStations) {
      if (Math.hypot(this.x - station.x, this.y - station.y) <= maxDist) {
        return station;
      }
    }
    return null;
  }

  getNearbySwitch(maxDist = 42) {
    if (!this.environment) return null;
    for (const sw of this.environment.switches) {
      if (sw.activated) continue;
      const cx = sw.x + sw.w / 2;
      const cy = sw.y + sw.h / 2;
      if (Math.hypot(this.x - cx, this.y - cy) <= maxDist) {
        return sw;
      }
    }
    return null;
  }

  getSolidObstacles() {
    if (!this.environment) return [];
    const obstacles = [...this.environment.walls];
    for (const item of this.environment.furniture) {
      if (item.solid) obstacles.push(item);
    }
    for (const door of this.environment.doors) {
      if (!door.isOpen) obstacles.push(door);
    }
    for (const obs of this.environment.movingObstacles) {
      if (obs.solid) obstacles.push(obs);
    }
    return obstacles;
  }

  collidesAt(cx, cy) {
    const playerBox = {
      x: cx - this.radius,
      y: cy - this.radius,
      w: this.size,
      h: this.size
    };

    for (const obs of this.getSolidObstacles()) {
      if (
        playerBox.x < obs.x + obs.w &&
        playerBox.x + playerBox.w > obs.x &&
        playerBox.y < obs.y + obs.h &&
        playerBox.y + playerBox.h > obs.y
      ) {
        return true;
      }
    }
    return false;
  }

  render(ctx) {
    const swing = this.isMoving ? Math.sin(this.walkCycle) * 3 : 0;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.facingAngle);

    // Subtle visibility halo against the dark floor
    ctx.fillStyle = "rgba(220, 230, 245, 0.14)";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 7, 0, Math.PI * 2);
    ctx.fill();

    // Feet / legs (animated with walkCycle)
    ctx.fillStyle = "#2b303a";
    ctx.beginPath();
    ctx.arc(swing, -5, 4, 0, Math.PI * 2);
    ctx.arc(-swing, 5, 4, 0, Math.PI * 2);
    ctx.fill();

    // Shoulders / torso
    ctx.fillStyle = "#4f6d7a";
    ctx.strokeStyle = "#d8e2e8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Arms
    ctx.fillStyle = "#4f6d7a";
    ctx.beginPath();
    ctx.arc(5 - swing * 0.5, -10, 3.5, 0, Math.PI * 2);
    ctx.arc(6 + swing * 0.5, 10, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Small flashlight held in right hand
    ctx.fillStyle = "#9aa5b1";
    ctx.fillRect(8 + swing * 0.5, 8.5, 7, 3);

    // Head
    ctx.fillStyle = "#e0c3a3";
    ctx.strokeStyle = "#1b1d24";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(1, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair (back of head)
    ctx.fillStyle = "#2a1d17";
    ctx.beginPath();
    ctx.arc(-1, 0, 6, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();

    ctx.restore();

    // Heads-Up Display (HUD)
    const switches = this.environment ? this.environment.switches : [];
    const activatedCount = switches.filter((s) => s.activated).length;
    const allSwitchesActive = switches.length > 0 && activatedCount === switches.length;
    const currentLevel = this.game ? this.game.currentLevel : 1;
    const score = this.game ? this.game.score : 0;
    const energyRatio = Math.max(0, Math.min(1, this.flashlightEnergy / this.maxFlashlightEnergy));

    // Energy bar color: green -> yellow -> red
    let barColor = "#4ec970";
    if (energyRatio < 0.25) {
      barColor = "#e05252";
    } else if (energyRatio < 0.5) {
      barColor = "#eab308";
    }

    ctx.save();
    ctx.fillStyle = "rgba(10, 10, 14, 0.76)";
    ctx.fillRect(24, 24, 236, 112);
    ctx.strokeStyle = "rgba(180, 180, 195, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 24, 236, 112);

    ctx.fillStyle = "#cfd4dc";
    ctx.font = '12px "Courier New", Courier, monospace';
    ctx.fillText(`Level: ${currentLevel}   Score: ${score}`, 34, 42);

    // Flashlight label + horizontal energy bar
    ctx.fillText(
      `Light [F]: ${this.flashlightOn ? "ON" : "OFF"} (${Math.ceil(this.flashlightEnergy)}%)`,
      34,
      62
    );
    ctx.fillStyle = "#1c1c24";
    ctx.fillRect(34, 68, 210, 10);
    ctx.fillStyle = barColor;
    ctx.fillRect(34, 68, Math.round(210 * energyRatio), 10);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.strokeRect(34, 68, 210, 10);

    ctx.fillStyle = "#cfd4dc";
    ctx.fillText(`Switches: ${activatedCount}/${switches.length}`, 34, 96);
    ctx.fillStyle = allSwitchesActive ? "#4ec970" : "#eab308";
    ctx.fillText(
      allSwitchesActive ? "Goal: Reach the Exit!" : "Goal: Activate Switches",
      34,
      116
    );
    ctx.fillStyle = "#8c96a4";
    ctx.fillText("Move: WASD / Arrows", 34, 130);

    const nearbyStation = this.getNearbyRechargeStation();
    if (this.getNearbySwitch()) {
      ctx.fillStyle = "#4ec970";
      ctx.fillText("[E] Activate Switch", 34, 154);
    } else if (nearbyStation) {
      if (nearbyStation.cooldown > 0) {
        ctx.fillStyle = "#9aa5b1";
        ctx.fillText(`Recharging... (${Math.ceil(nearbyStation.cooldown)}s)`, 34, 154);
      } else {
        ctx.fillStyle = "#38bdf8";
        ctx.fillText("[E] Recharge Flashlight", 34, 154);
      }
    }
    ctx.restore();
  }
}

/**
 * Dynamic flashlight lighting system.
 * Covers the haunted house with a dark overlay and carves out a smooth
 * cone-shaped beam + subtle player aura using offscreen Canvas gradients.
 */
class FlashlightSystem {
  constructor(player) {
    this.player = player;
    this.beamRange = 290;
    this.beamHalfAngle = Math.PI / 5.5; // ~32 degrees each side
    this.auraRadius = 46;
    this.darknessAlpha = 0.94;

    this.currentBrightness = 1;
    this.currentDarknessAlpha = 0.94;
    this.flickerMultiplier = 1;
    this.flickerTimer = 0;

    this.lightCanvas = document.createElement("canvas");
    this.lightCtx = this.lightCanvas.getContext("2d");
  }

  init(game) {
    this.lightCanvas.width = game.width;
    this.lightCanvas.height = game.height;
  }

  update(dt) {
    const { flashlightEnergy, maxFlashlightEnergy, flashlightOn } = this.player;
    const energyRatio = Math.max(0, Math.min(1, flashlightEnergy / maxFlashlightEnergy));

    // Smoothly transition brightness and darkness levels
    const targetBrightness = flashlightOn ? 0.25 + 0.75 * energyRatio : 0;
    const targetDarkness = flashlightEnergy < 15 ? 0.985 : 0.94;
    const lerpFactor = Math.min(1, dt * 6);

    this.currentBrightness += (targetBrightness - this.currentBrightness) * lerpFactor;
    this.currentDarknessAlpha += (targetDarkness - this.currentDarknessAlpha) * lerpFactor;

    // Occasional flicker when energy falls below 30%
    if (flashlightOn && flashlightEnergy > 0 && flashlightEnergy < 30) {
      this.flickerTimer -= dt;
      if (this.flickerTimer <= 0) {
        if (Math.random() < 0.35) {
          this.flickerMultiplier = 0.2 + Math.random() * 0.4;
          this.flickerTimer = 0.06 + Math.random() * 0.08;
        } else {
          this.flickerMultiplier = 1;
          this.flickerTimer = 0.25 + Math.random() * 0.6;
        }
      }
    } else {
      this.flickerMultiplier = 1;
      this.flickerTimer = 0;
    }
  }

  render(ctx, game) {
    const lctx = this.lightCtx;
    const { width, height } = game;
    const { x, y, facingAngle, flashlightEnergy, flashlightOn } = this.player;
    const isLightActive = flashlightOn && flashlightEnergy > 0;
    const effectiveBrightness = Math.max(0, Math.min(1, this.currentBrightness * this.flickerMultiplier));

    // 1. Fill offscreen layer with deep darkness
    lctx.globalCompositeOperation = "source-over";
    lctx.clearRect(0, 0, width, height);
    lctx.fillStyle = `rgba(3, 3, 7, ${this.currentDarknessAlpha})`;
    lctx.fillRect(0, 0, width, height);

    // 2. Carve out illuminated areas using destination-out
    lctx.globalCompositeOperation = "destination-out";

    // Subtle circular aura around the player
    const auraGrad = lctx.createRadialGradient(x, y, 6, x, y, this.auraRadius);
    auraGrad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    auraGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    lctx.fillStyle = auraGrad;
    lctx.beginPath();
    lctx.arc(x, y, this.auraRadius, 0, Math.PI * 2);
    lctx.fill();

    // Cone-shaped flashlight beam in front of the player
    if (isLightActive && effectiveBrightness > 0.01) {
      const dynamicRange = this.beamRange * (0.65 + 0.35 * effectiveBrightness);
      const coneGrad = lctx.createRadialGradient(x, y, 10, x, y, dynamicRange);
      coneGrad.addColorStop(0, `rgba(255, 255, 255, ${effectiveBrightness})`);
      coneGrad.addColorStop(0.55, `rgba(255, 255, 255, ${0.65 * effectiveBrightness})`);
      coneGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

      lctx.fillStyle = coneGrad;
      lctx.beginPath();
      lctx.moveTo(x, y);
      lctx.arc(
        x,
        y,
        dynamicRange,
        facingAngle - this.beamHalfAngle,
        facingAngle + this.beamHalfAngle
      );
      lctx.closePath();
      lctx.fill();
    }

    // 3. Composite darkness overlay onto the main canvas
    ctx.drawImage(this.lightCanvas, 0, 0);

    // 4. Optional subtle warm tint inside the flashlight cone
    if (isLightActive && effectiveBrightness > 0.01) {
      const dynamicRange = this.beamRange * (0.65 + 0.35 * effectiveBrightness);
      const tintGrad = ctx.createRadialGradient(x, y, 10, x, y, dynamicRange);
      tintGrad.addColorStop(0, `rgba(255, 240, 200, ${0.12 * effectiveBrightness})`);
      tintGrad.addColorStop(1, "rgba(255, 240, 200, 0)");

      ctx.fillStyle = tintGrad;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(
        x,
        y,
        dynamicRange,
        facingAngle - this.beamHalfAngle,
        facingAngle + this.beamHalfAngle
      );
      ctx.closePath();
      ctx.fill();
    }

    // 5. Subtle screen edge darkness
    const edgeVignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      height * 0.35,
      width / 2,
      height / 2,
      width * 0.7
    );
    edgeVignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    edgeVignette.addColorStop(1, "rgba(0, 0, 0, 0.55)");
    ctx.fillStyle = edgeVignette;
    ctx.fillRect(0, 0, width, height);

    // 6. Critical low battery warning message
    if (flashlightEnergy > 0 && flashlightEnergy < 15) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(220, 50, 50, 0.92)";
      ctx.font = 'bold 16px "Courier New", Courier, monospace';
      ctx.fillText("WARNING: FLASHLIGHT BATTERY CRITICALLY LOW!", width / 2, 36);
      ctx.restore();
    }
  }
}

/**
 * Subtle horror atmosphere effects: moving shadows, flickering ceiling lights,
 * occasional ghostly silhouettes (non-interruptive visual jump scares),
 * and procedural Web Audio API sound effects.
 */
class HorrorEffectsSystem {
  constructor(player) {
    this.player = player;

    this.movingShadows = [
      { x: 180, y: 200, vx: 18, vy: 10, radius: 42 },
      { x: 740, y: 380, vx: -14, vy: -12, radius: 48 }
    ];

    this.ceilingLights = [
      { x: 480, y: 260, radius: 85, flickerTimer: 0, intensity: 0.14 },
      { x: 140, y: 300, radius: 65, flickerTimer: 0, intensity: 0.1 }
    ];

    this.ghost = { active: false, x: 0, y: 0, alpha: 0, timer: 5 };

    // Optional Web Audio API state
    this.audioCtx = null;
    this.footstepTimer = 0;
    this.creakTimer = 8;
  }

  init() {
    const unlockAudio = () => {
      if (!this.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          this.audioCtx = new AudioContext();
        }
      }
      if (this.audioCtx && this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }
    };
    window.addEventListener("keydown", unlockAudio, { once: true });
    window.addEventListener("click", unlockAudio, { once: true });
  }

  playTone(freq, duration, type = "sine", volume = 0.03) {
    if (!this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start();
    osc.stop(this.audioCtx.currentTime + duration);
  }

  update(dt, game) {
    // Moving shadows
    for (const s of this.movingShadows) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 60 || s.x > game.width - 60) s.vx *= -1;
      if (s.y < 60 || s.y > game.height - 60) s.vy *= -1;
    }

    // Flickering ceiling lights
    for (const light of this.ceilingLights) {
      light.flickerTimer -= dt;
      if (light.flickerTimer <= 0) {
        light.intensity = Math.random() < 0.25 ? 0.03 : 0.12 + Math.random() * 0.05;
        light.flickerTimer = 0.12 + Math.random() * 0.4;
      }
    }

    // Occasional ghostly silhouette (subtle visual jump scare)
    this.ghost.timer -= dt;
    if (!this.ghost.active && this.ghost.timer <= 0) {
      this.ghost.active = true;
      this.ghost.x = 120 + Math.random() * (game.width - 240);
      this.ghost.y = 100 + Math.random() * (game.height - 200);
      this.ghost.alpha = 0.35;
      this.ghost.timer = 1.2;
      this.playTone(110, 0.4, "triangle", 0.02);
    } else if (this.ghost.active) {
      this.ghost.alpha = Math.max(0, this.ghost.alpha - dt * 0.3);
      if (this.ghost.timer <= 0) {
        this.ghost.active = false;
        this.ghost.timer = 7 + Math.random() * 8;
      }
    }

    // Soft footsteps while moving
    if (this.player.isMoving) {
      this.footstepTimer -= dt;
      if (this.footstepTimer <= 0) {
        this.playTone(75 + Math.random() * 20, 0.06, "sine", 0.025);
        this.footstepTimer = 0.32;
      }
    }

    // Occasional faint door creak / electrical hum
    this.creakTimer -= dt;
    if (this.creakTimer <= 0) {
      this.playTone(160 + Math.random() * 40, 0.35, "sawtooth", 0.008);
      this.creakTimer = 9 + Math.random() * 8;
    }
  }

  render(ctx) {
    // Flickering ceiling lights
    for (const light of this.ceilingLights) {
      const grad = ctx.createRadialGradient(light.x, light.y, 4, light.x, light.y, light.radius);
      grad.addColorStop(0, `rgba(210, 200, 170, ${light.intensity})`);
      grad.addColorStop(1, "rgba(210, 200, 170, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(light.x, light.y, light.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moving shadows
    for (const s of this.movingShadows) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ghostly silhouette
    if (this.ghost.active && this.ghost.alpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(200, 215, 230, ${this.ghost.alpha})`;
      ctx.beginPath();
      ctx.arc(this.ghost.x, this.ghost.y - 10, 10, 0, Math.PI * 2);
      ctx.ellipse(this.ghost.x, this.ghost.y + 8, 12, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const game = new ShadowHouseGame("gameCanvas");
  const environment = new HauntedHouseEnvironment();
  const player = new Player(480, 540, environment);
  const horrorEffects = new HorrorEffectsSystem(player);
  const flashlight = new FlashlightSystem(player);

  game.registerSystem(environment);
  game.registerSystem(horrorEffects);
  game.registerSystem(player);
  game.registerSystem(flashlight);

  game.init();
  game.start();

  // Transition from Level 1 to Level 2
  window.addEventListener("keydown", (e) => {
    if (game.isLevelComplete && game.currentLevel < 2 && (e.key === " " || e.key === "Enter")) {
      game.currentLevel += 1;
      game.isLevelComplete = false;
      game.level2TimeRemaining = 90;
      environment.buildLevel(game.currentLevel);
      player.x = 480;
      player.y = 540;
      player.flashlightEnergy = player.maxFlashlightEnergy;
      player.flashlightOn = true;
    }
  });
});
