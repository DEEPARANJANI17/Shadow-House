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

  update(dt) {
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
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const game = new ShadowHouseGame("gameCanvas");
  game.init();
  game.start();
});
