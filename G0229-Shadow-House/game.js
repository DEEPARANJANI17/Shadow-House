const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudLights = document.getElementById("hud-lights");
const hudTime = document.getElementById("hud-time");
const hudLives = document.getElementById("hud-lives");
const hudScore = document.getElementById("hud-score");
const btnRestart = document.getElementById("btn-restart");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const overlayInstructions = document.getElementById("overlay-instructions");
const btnAction = document.getElementById("btn-action");

const W = canvas.width;
const H = canvas.height;

// 6 Levels in Simple English
const LEVELS = [
  {
    name: "Level 1: The Front Hall",
    subtitle: "Learn to move and keep the 3 lamps lit!",
    duration: 25,
    drainRate: 4.5,
    shiftInterval: 0,
    lamps: [
      { x: 180, y: 140 },
      { x: 620, y: 140 },
      { x: 400, y: 390 }
    ],
    wallsA: [
      { x: 380, y: 110, w: 40, h: 140 }
    ],
    wallsB: [],
    ghosts: []
  },
  {
    name: "Level 2: Shifting Parlor",
    subtitle: "Walls shift every 5 seconds! Keep 4 lamps active.",
    duration: 32,
    drainRate: 5.5,
    shiftInterval: 5.0,
    lamps: [
      { x: 130, y: 110 },
      { x: 670, y: 110 },
      { x: 130, y: 410 },
      { x: 670, y: 410 }
    ],
    wallsA: [
      { x: 260, y: 80, w: 28, h: 170 },
      { x: 512, y: 270, w: 28, h: 170 }
    ],
    wallsB: [
      { x: 220, y: 245, w: 160, h: 28 },
      { x: 420, y: 245, w: 160, h: 28 }
    ],
    ghosts: []
  },
  {
    name: "Level 3: The Creaky Kitchen",
    subtitle: "Watch out for the Shadow Ghost! It dims lamps.",
    duration: 35,
    drainRate: 6.0,
    shiftInterval: 5.5,
    lamps: [
      { x: 140, y: 120 },
      { x: 660, y: 120 },
      { x: 400, y: 260 },
      { x: 660, y: 410 }
    ],
    wallsA: [
      { x: 240, y: 150, w: 28, h: 220 },
      { x: 532, y: 150, w: 28, h: 220 }
    ],
    wallsB: [
      { x: 300, y: 130, w: 200, h: 26 },
      { x: 300, y: 364, w: 200, h: 26 }
    ],
    ghosts: [
      { x: 400, y: 100, vx: 125, vy: 95 }
    ]
  },
  {
    name: "Level 4: Moving Library",
    subtitle: "Bookshelves shift and 2 ghosts roam the room!",
    duration: 38,
    drainRate: 6.5,
    shiftInterval: 4.5,
    lamps: [
      { x: 110, y: 100 },
      { x: 690, y: 100 },
      { x: 400, y: 260 },
      { x: 110, y: 420 },
      { x: 690, y: 420 }
    ],
    wallsA: [
      { x: 210, y: 80, w: 26, h: 160 },
      { x: 564, y: 80, w: 26, h: 160 },
      { x: 210, y: 290, w: 26, h: 150 },
      { x: 564, y: 290, w: 26, h: 150 }
    ],
    wallsB: [
      { x: 160, y: 185, w: 170, h: 26 },
      { x: 470, y: 185, w: 170, h: 26 },
      { x: 315, y: 340, w: 170, h: 26 }
    ],
    ghosts: [
      { x: 300, y: 120, vx: 140, vy: 110 },
      { x: 500, y: 390, vx: -130, vy: -105 }
    ]
  },
  {
    name: "Level 5: The Dark Attic",
    subtitle: "Fast shifting walls! Keep 5 lamps lit.",
    duration: 40,
    drainRate: 7.2,
    shiftInterval: 3.8,
    lamps: [
      { x: 400, y: 85 },
      { x: 120, y: 260 },
      { x: 680, y: 260 },
      { x: 220, y: 425 },
      { x: 580, y: 425 }
    ],
    wallsA: [
      { x: 260, y: 130, w: 280, h: 26 },
      { x: 260, y: 350, w: 280, h: 26 }
    ],
    wallsB: [
      { x: 230, y: 130, w: 26, h: 240 },
      { x: 544, y: 130, w: 26, h: 240 }
    ],
    ghosts: [
      { x: 180, y: 120, vx: 155, vy: 120 },
      { x: 620, y: 380, vx: -150, vy: -125 }
    ]
  },
  {
    name: "Level 6: Heart of Shadow House",
    subtitle: "Final room! 3 ghosts and 6 lamps. Survive the countdown!",
    duration: 45,
    drainRate: 7.8,
    shiftInterval: 3.5,
    lamps: [
      { x: 120, y: 95 },
      { x: 400, y: 95 },
      { x: 680, y: 95 },
      { x: 120, y: 425 },
      { x: 400, y: 425 },
      { x: 680, y: 425 }
    ],
    wallsA: [
      { x: 240, y: 100, w: 26, h: 140 },
      { x: 534, y: 100, w: 26, h: 140 },
      { x: 240, y: 280, w: 26, h: 140 },
      { x: 534, y: 280, w: 26, h: 140 }
    ],
    wallsB: [
      { x: 160, y: 247, w: 180, h: 26 },
      { x: 460, y: 247, w: 180, h: 26 }
    ],
    ghosts: [
      { x: 200, y: 140, vx: 165, vy: 130 },
      { x: 600, y: 140, vx: -160, vy: 135 },
      { x: 400, y: 360, vx: 145, vy: -150 }
    ]
  }
];

let state = "start"; // start, playing, level_win, game_win, game_over
let currentLevelIndex = 0;
let score = 0;
let bestScore = Number(localStorage.getItem("shadowHouseBestScore") || 0);
let lives = 3;
let timeLeft = 0;
let shiftTimer = 0;
let useWallsB = false;
let invulnTimer = 0;

let player = { x: 400, y: 260, r: 15, speed: 235 };
let lamps = [];
let ghosts = [];
let walls = [];
const keys = {};

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    e.preventDefault();
  }
  if ((key === "enter" || key === " ") && state !== "playing") {
    btnAction.click();
  }
  if (key === "r" && state === "playing") {
    btnRestart.click();
  }
  if (key === "p" && (state === "playing" || state === "paused")) {
    if (state === "playing") {
      state = "paused";
      showOverlay("Game Paused", "Take a breath!", "Press P or click Resume to keep playing.", "Resume");
    } else {
      state = "playing";
      overlay.classList.add("hidden");
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

btnRestart.addEventListener("click", () => {
  if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
  }
  startLevel(currentLevelIndex);
});

btnAction.addEventListener("click", () => {
  if (state === "paused") {
    state = "playing";
    overlay.classList.add("hidden");
  } else if (state === "start") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  } else if (state === "level_win") {
    currentLevelIndex++;
    startLevel(currentLevelIndex);
  } else if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  }
});

function startLevel(idx) {
  const cfg = LEVELS[idx];
  state = "playing";
  timeLeft = cfg.duration;
  shiftTimer = cfg.shiftInterval;
  useWallsB = false;
  invulnTimer = 1.0;

  player = { x: 400, y: 260, r: 15, speed: 235 };
  lamps = cfg.lamps.map((l) => ({
    x: l.x,
    y: l.y,
    r: 18,
    charge: 100 // 0 to 100, > 20 is active
  }));
  ghosts = cfg.ghosts.map((g) => ({
    x: g.x,
    y: g.y,
    r: 16,
    vx: g.vx,
    vy: g.vy
  }));
  walls = cfg.wallsA.map((w) => ({ ...w }));

  overlay.classList.add("hidden");
  updateHUD();
}

function showOverlay(title, subtitle, instructions, buttonText) {
  overlayTitle.textContent = title;
  overlaySubtitle.textContent = subtitle;
  overlayInstructions.innerHTML = instructions;
  btnAction.textContent = buttonText;
  overlay.classList.remove("hidden");
}

function circleRectCollide(cx, cy, cr, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function moveWithWalls(entity, dx, dy) {
  // Move X
  entity.x += dx;
  entity.x = Math.max(entity.r + 12, Math.min(W - entity.r - 12, entity.x));
  for (const w of walls) {
    if (circleRectCollide(entity.x, entity.y, entity.r, w)) {
      entity.x -= dx;
      break;
    }
  }
  // Move Y
  entity.y += dy;
  entity.y = Math.max(entity.r + 12, Math.min(H - entity.r - 12, entity.y));
  for (const w of walls) {
    if (circleRectCollide(entity.x, entity.y, entity.r, w)) {
      entity.y -= dy;
      break;
    }
  }
}

function update(dt) {
  if (state !== "playing") return;

  const cfg = LEVELS[currentLevelIndex];

  // Countdown timer
  timeLeft -= dt;
  if (timeLeft <= 0) {
    timeLeft = 0;
    const activeCount = lamps.filter((l) => l.charge > 20).length;
    if (activeCount === lamps.length) {
      score += 100 * (currentLevelIndex + 1);
      if (currentLevelIndex + 1 >= LEVELS.length) {
        state = "game_win";
        if (score > bestScore) {
          bestScore = score;
          localStorage.setItem("shadowHouseBestScore", String(bestScore));
        }
        showOverlay(
          "You Beat Shadow House!",
          `Final Score: ${score} (Best: ${bestScore})`,
          "Amazing job! You kept all the lights active through all 6 haunted rooms.",
          "Play Again"
        );
      } else {
        state = "level_win";
        const nextCfg = LEVELS[currentLevelIndex + 1];
        showOverlay(
          "Room Cleared!",
          `Next: ${nextCfg.name}`,
          nextCfg.subtitle,
          "Next Level"
        );
      }
    } else {
      state = "game_over";
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("shadowHouseBestScore", String(bestScore));
      }
      showOverlay(
        "The Lights Went Out!",
        `Score: ${score} (Best: ${bestScore})`,
        "Time ran out before all lamps were lit. Try again!",
        "Try Again"
      );
    }
    updateHUD();
    return;
  }

  // Shifting geometry
  if (cfg.shiftInterval > 0) {
    shiftTimer -= dt;
    if (shiftTimer <= 0) {
      shiftTimer = cfg.shiftInterval;
      useWallsB = !useWallsB;
      walls = (useWallsB && cfg.wallsB.length > 0 ? cfg.wallsB : cfg.wallsA).map((w) => ({ ...w }));
    }
  }

  if (invulnTimer > 0) invulnTimer -= dt;

  // Player movement
  let mx = 0;
  let my = 0;
  if (keys["w"] || keys["arrowup"]) my -= 1;
  if (keys["s"] || keys["arrowdown"]) my += 1;
  if (keys["a"] || keys["arrowleft"]) mx -= 1;
  if (keys["d"] || keys["arrowright"]) mx += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    mx = (mx / len) * player.speed * dt;
    my = (my / len) * player.speed * dt;
    moveWithWalls(player, mx, my);
  }

  // Lamps drain and player relight
  for (const lamp of lamps) {
    lamp.charge = Math.max(0, lamp.charge - cfg.drainRate * dt);
    const dist = Math.hypot(player.x - lamp.x, player.y - lamp.y);
    if (dist < player.r + lamp.r + 10) {
      if (lamp.charge < 100) {
        if (lamp.charge <= 20) score += 15;
        lamp.charge = 100;
      }
    }
  }

  // Ghosts movement & collision
  for (const g of ghosts) {
    g.x += g.vx * dt;
    if (g.x - g.r < 14 || g.x + g.r > W - 14) {
      g.vx *= -1;
      g.x = Math.max(g.r + 14, Math.min(W - g.r - 14, g.x));
    }
    g.y += g.vy * dt;
    if (g.y - g.r < 14 || g.y + g.r > H - 14) {
      g.vy *= -1;
      g.y = Math.max(g.r + 14, Math.min(H - g.r - 14, g.y));
    }

    // Ghost dims nearby lamps
    for (const lamp of lamps) {
      if (Math.hypot(g.x - lamp.x, g.y - lamp.y) < g.r + lamp.r + 14) {
        lamp.charge = Math.max(0, lamp.charge - 35 * dt);
      }
    }

    // Ghost hits player
    if (invulnTimer <= 0 && Math.hypot(g.x - player.x, g.y - player.y) < g.r + player.r) {
      lives -= 1;
      invulnTimer = 1.5;
      if (lives <= 0) {
        state = "game_over";
        if (score > bestScore) {
          bestScore = score;
          localStorage.setItem("shadowHouseBestScore", String(bestScore));
        }
        showOverlay(
          "Caught by a Shadow!",
          `Final Score: ${score} (Best: ${bestScore})`,
          "The shadow ghosts got you. Click below to restart from Level 1.",
          "Try Again"
        );
      }
    }
  }

  updateHUD();
}

function updateHUD() {
  const activeCount = lamps.filter((l) => l.charge > 20).length;
  hudLevel.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  hudLights.textContent = `${activeCount} / ${lamps.length}`;
  hudLights.style.color = activeCount === lamps.length ? "#4ade80" : "#fde68a";
  hudTime.textContent = `${Math.ceil(timeLeft)}s`;
  hudTime.classList.toggle("low-time", state === "playing" && timeLeft <= 8);
  hudLives.textContent = `${lives}`;
  hudScore.textContent = `${score}`;
}

function draw() {
  // Floor
  ctx.fillStyle = "#101322";
  ctx.fillRect(0, 0, W, H);

  // Subtle floor grid
  ctx.strokeStyle = "#191e34";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Room border
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  // Walls
  for (const w of walls) {
    ctx.fillStyle = "#2d3554";
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x, w.y, w.w, w.h);
  }

  // Lamps
  for (const lamp of lamps) {
    const isOn = lamp.charge > 20;
    if (isOn) {
      const grad = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, 75);
      grad.addColorStop(0, "rgba(253, 224, 71, 0.38)");
      grad.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, 75, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.r, 0, Math.PI * 2);
    ctx.fillStyle = isOn ? "#facc15" : "#334155";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = isOn ? "#fef08a" : "#64748b";
    ctx.stroke();

    // Charge bar under lamp
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(lamp.x - 16, lamp.y + 22, 32, 5);
    ctx.fillStyle = isOn ? "#4ade80" : "#ef4444";
    ctx.fillRect(lamp.x - 16, lamp.y + 22, (32 * lamp.charge) / 100, 5);
  }

  // Ghosts
  for (const g of ghosts) {
    ctx.beginPath();
    ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(168, 85, 247, 0.85)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#e9d5ff";
    ctx.stroke();

    // Ghost eyes
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(g.x - 5, g.y - 2, 3, 0, Math.PI * 2);
    ctx.arc(g.x + 5, g.y - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player lantern glow
  const pGrad = ctx.createRadialGradient(player.x, player.y, 5, player.x, player.y, 90);
  pGrad.addColorStop(0, "rgba(254, 243, 199, 0.25)");
  pGrad.addColorStop(1, "rgba(254, 243, 199, 0)");
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.arc(player.x, player.y, 90, 0, Math.PI * 2);
  ctx.fill();

  // Player
  if (invulnTimer <= 0 || Math.floor(invulnTimer * 10) % 2 === 0) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#e0f2fe";
    ctx.stroke();
  }

  // Level name banner
  ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
  ctx.fillRect(14, 14, 260, 28);
  ctx.fillStyle = "#fde68a";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText(LEVELS[currentLevelIndex].name, 22, 33);

  // Wall shift warning
  if (LEVELS[currentLevelIndex].shiftInterval > 0 && shiftTimer <= 1.2 && state === "playing") {
    ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
    ctx.fillRect(W - 190, 14, 176, 28);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText("Walls shifting soon!", W - 176, 32);
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
