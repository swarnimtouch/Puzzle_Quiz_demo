/* =========================================================
   CURVED INTERLOCKING JIGSAW ENGINE (Responsive HTML5 Canvas)
   ========================================================= */
window.PuzzleGame = (() => {
  const stage = document.getElementById("puzzle-stage");
  const canvas = document.getElementById("puzzle-canvas");
  const ctx = canvas.getContext("2d");

  const timerEl = document.getElementById("puzzle-timer");
  const progressEl = document.getElementById("puzzle-progress");
  const movesEl = document.getElementById("puzzle-moves");
  const startOverlay = document.getElementById("puzzle-start-overlay");
  const winModal = document.getElementById("puzzle-win-modal");
  const hintBtn = document.getElementById("btn-puzzle-hint");

  const DEFAULT_MODES = {
    easy: { label: "Easy", grid: 3, timeLimitSeconds: 120 },
    medium: { label: "Medium", grid: 4, timeLimitSeconds: 180 },
    hard: { label: "Hard", grid: 5, timeLimitSeconds: 240 }
  };

  let difficulty = "easy";
  let gridSize = 3;
  let timeLimit = 120;
  let timeLeft = 120;
  let showHint = true;
  let started = false;
  let completed = false;

  let width = 800;
  let height = 500;
  let boardX = 0;
  let boardY = 0;
  let boardSize = 320;
  let cellSize = 100;

  let pieces = [];
  let dragging = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  let moves = 0;
  let timerId = null;

  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = 900;
  sourceCanvas.height = 900;
  let imageReady = false;
  let lastImageSrc = null;

  // Built-in Maritime Tugboat & Harbour Artwork (fallback if no custom image)
  function generateDefaultArtwork() {
    const c = sourceCanvas.getContext("2d");
    const s = 900;

    // Sky gradient
    const sky = c.createLinearGradient(0, 0, 0, s * 0.58);
    sky.addColorStop(0, "#0b3c6d");
    sky.addColorStop(0.55, "#1d78b5");
    sky.addColorStop(1, "#7ad7f0");
    c.fillStyle = sky;
    c.fillRect(0, 0, s, s);

    // Sun glow
    const sun = c.createRadialGradient(690, 210, 15, 690, 210, 170);
    sun.addColorStop(0, "#fff7cc");
    sun.addColorStop(0.4, "rgba(255, 214, 102, 0.7)");
    sun.addColorStop(1, "rgba(255, 214, 102, 0)");
    c.fillStyle = sun;
    c.fillRect(0, 0, s, s);

    // Distant port cranes & lighthouse silhouette
    c.fillStyle = "#0e436e";
    c.fillRect(70, 390, 240, 110);
    c.fillStyle = "#f97316";
    c.fillRect(110, 270, 14, 160);
    c.fillRect(90, 270, 130, 12);
    c.fillRect(205, 300, 12, 130);
    c.fillRect(190, 300, 100, 10);

    // Lighthouse
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.moveTo(735, 480);
    c.lineTo(750, 310);
    c.lineTo(785, 310);
    c.lineTo(800, 480);
    c.closePath();
    c.fill();
    c.fillStyle = "#ef4444";
    c.fillRect(747, 345, 41, 28);
    c.fillRect(743, 405, 49, 28);
    c.fillStyle = "#1e293b";
    c.fillRect(744, 290, 47, 22);

    // Ocean gradient
    const sea = c.createLinearGradient(0, 460, 0, s);
    sea.addColorStop(0, "#0369a1");
    sea.addColorStop(0.5, "#075985");
    sea.addColorStop(1, "#082f49");
    c.fillStyle = sea;
    c.fillRect(0, 460, s, s - 460);

    // Stylized waves
    c.strokeStyle = "rgba(186, 230, 253, 0.35)";
    c.lineWidth = 5;
    for (let y = 510; y < 880; y += 52) {
      c.beginPath();
      for (let x = 0; x <= s; x += 45) {
        c.quadraticCurveTo(x + 22, y - 12, x + 45, y);
      }
      c.stroke();
    }

    // Modern Green-White Maritime Tugboat (Inspired by video)
    // Hull
    c.fillStyle = "#10b981";
    c.beginPath();
    c.moveTo(210, 560);
    c.lineTo(665, 560);
    c.lineTo(615, 675);
    c.lineTo(265, 675);
    c.closePath();
    c.fill();

    // Dark bumper band
    c.fillStyle = "#0f172a";
    c.fillRect(222, 575, 430, 24);
    c.fillStyle = "#facc15";
    c.fillRect(245, 615, 375, 12);

    // Deck cabin
    c.fillStyle = "#f8fafc";
    c.fillRect(320, 440, 240, 120);
    c.fillStyle = "#0ea5e9";
    c.fillRect(345, 468, 52, 42);
    c.fillRect(415, 468, 52, 42);
    c.fillRect(485, 468, 52, 42);

    // Upper bridge
    c.fillStyle = "#e2e8f0";
    c.fillRect(365, 365, 160, 75);
    c.fillStyle = "#0284c7";
    c.fillRect(382, 382, 126, 36);

    // Funnel & radar mast
    c.fillStyle = "#ef4444";
    c.fillRect(485, 290, 38, 75);
    c.fillStyle = "#0f172a";
    c.fillRect(485, 290, 38, 18);
    c.fillStyle = "#f8fafc";
    c.fillRect(425, 245, 10, 120);
    c.fillRect(395, 275, 70, 8);

    // White foam bow wake
    c.fillStyle = "rgba(255, 255, 255, 0.85)";
    c.beginPath();
    c.ellipse(440, 682, 215, 22, 0, 0, Math.PI * 2);
    c.fill();

    imageReady = true;
    draw();
  }

  function getImageCandidates() {
    const list = Array.isArray(window.APP_CONFIG?.puzzleImages)
      ? window.APP_CONFIG.puzzleImages.filter(Boolean)
      : [];
    if (list.length > 0) return [...list];
    if (window.APP_CONFIG?.customPuzzleImage) return [window.APP_CONFIG.customPuzzleImage];
    return [];
  }

  function loadPuzzleImage(onDone) {
    const candidates = getImageCandidates();

    function tryNext(pool) {
      if (pool.length === 0) {
        generateDefaultArtwork();
        onDone?.();
        return;
      }

      // Avoid repeating the same image twice in a row when multiple exist
      const choices = pool.length > 1 && lastImageSrc
        ? pool.filter((src) => src !== lastImageSrc)
        : pool;
      const pick = choices[Math.floor(Math.random() * choices.length)];
      const remaining = pool.filter((src) => src !== pick);

      const img = new Image();
      img.onload = () => {
        const c = sourceCanvas.getContext("2d");
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        c.clearRect(0, 0, 900, 900);
        c.drawImage(img, sx, sy, minDim, minDim, 0, 0, 900, 900);
        lastImageSrc = pick;
        imageReady = true;
        draw();
        onDone?.();
      };
      img.onerror = () => tryNext(remaining);
      img.src = pick;
    }

    tryNext(candidates);
  }

  function computeLayout() {
    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const prevW = width;
    const prevH = height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isLandscape = width > height * 1.12;
    if (isLandscape) {
      boardSize = Math.min(height * 0.82, width * 0.46);
      boardX = (width - boardSize) / 2;
      boardY = (height - boardSize) / 2;
    } else {
      boardSize = Math.min(width * 0.82, height * 0.52);
      boardX = (width - boardSize) / 2;
      boardY = Math.max(16, height * 0.05);
    }
    cellSize = boardSize / gridSize;

    // Keep pieces responsive on resize/rotation
    if (pieces.length > 0 && prevW > 0 && prevH > 0) {
      for (const p of pieces) {
        if (p.locked || !started) {
          p.x = boardX + p.col * cellSize;
          p.y = boardY + p.row * cellSize;
        } else {
          p.x = Math.min(Math.max(12, (p.x / prevW) * width), width - cellSize - 12);
          p.y = Math.min(Math.max(12, (p.y / prevH) * height), height - cellSize - 12);
        }
      }
    }
    draw();
  }

  function buildPieces() {
    pieces = [];
    const grid = [];

    for (let r = 0; r < gridSize; r++) {
      grid[r] = [];
      for (let c = 0; c < gridSize; c++) {
        const top = r === 0 ? 0 : -grid[r - 1][c].bottom;
        const left = c === 0 ? 0 : -grid[r][c - 1].right;
        const right = c === gridSize - 1 ? 0 : Math.random() > 0.5 ? 1 : -1;
        const bottom = r === gridSize - 1 ? 0 : Math.random() > 0.5 ? 1 : -1;

        const piece = {
          row: r,
          col: c,
          top,
          right,
          bottom,
          left,
          x: boardX + c * cellSize,
          y: boardY + r * cellSize,
          locked: false,
          glow: 0
        };
        grid[r][c] = piece;
        pieces.push(piece);
      }
    }
  }

  function tracePiecePath(c, x, y, size, p) {
    const tab = size * 0.22;
    c.beginPath();
    c.moveTo(x, y);

    // Top edge
    if (p.top === 0) {
      c.lineTo(x + size, y);
    } else {
      const s = p.top * tab;
      c.lineTo(x + size * 0.35, y);
      c.bezierCurveTo(x + size * 0.35, y - s, x + size * 0.65, y - s, x + size * 0.65, y);
      c.lineTo(x + size, y);
    }

    // Right edge
    if (p.right === 0) {
      c.lineTo(x + size, y + size);
    } else {
      const s = p.right * tab;
      c.lineTo(x + size, y + size * 0.35);
      c.bezierCurveTo(x + size + s, y + size * 0.35, x + size + s, y + size * 0.65, x + size, y + size * 0.65);
      c.lineTo(x + size, y + size);
    }

    // Bottom edge
    if (p.bottom === 0) {
      c.lineTo(x, y + size);
    } else {
      const s = p.bottom * tab;
      c.lineTo(x + size * 0.65, y + size);
      c.bezierCurveTo(x + size * 0.65, y + size + s, x + size * 0.35, y + size + s, x + size * 0.35, y + size);
      c.lineTo(x, y + size);
    }

    // Left edge
    if (p.left === 0) {
      c.closePath();
    } else {
      const s = p.left * tab;
      c.lineTo(x, y + size * 0.65);
      c.bezierCurveTo(x - s, y + size * 0.65, x - s, y + size * 0.35, x, y + size * 0.35);
      c.closePath();
    }
  }

  function scatterPieces() {
    const isLandscape = width > height * 1.12;
    const pad = Math.max(12, cellSize * 0.24);

    // Shuffle order
    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
    }

    pieces.forEach((p, idx) => {
      p.locked = false;
      if (isLandscape) {
        const leftZone = idx % 2 === 0;
        const leftMaxX = Math.max(pad, boardX - cellSize - pad);
        const rightMinX = Math.min(width - cellSize - pad, boardX + boardSize + pad);
        const rightMaxX = Math.max(rightMinX, width - cellSize - pad);

        p.x = leftZone
          ? pad + Math.random() * Math.max(0, leftMaxX - pad)
          : rightMinX + Math.random() * Math.max(0, rightMaxX - rightMinX);
        p.y = pad + Math.random() * Math.max(0, height - cellSize - pad * 2);
      } else {
        const trayTop = boardY + boardSize + pad;
        const trayBottom = Math.max(trayTop, height - cellSize - pad);
        p.x = pad + Math.random() * Math.max(0, width - cellSize - pad * 2);
        p.y = trayTop + Math.random() * Math.max(0, trayBottom - trayTop);
      }
    });
  }

  function isDarkTheme() {
    const content = document.querySelector('meta[name="color-scheme"]')?.content;
    if (content === "dark") return true;
    if (content === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function draw() {
    if (!imageReady) return;
    ctx.clearRect(0, 0, width, height);
    if (!started) return;
    const dark = isDarkTheme();

    // Board frame
    ctx.save();
    ctx.fillStyle = dark ? "rgba(8, 28, 52, 0.85)" : "rgba(255, 255, 255, 0.88)";
    ctx.strokeStyle = dark ? "rgba(0, 229, 255, 0.45)" : "rgba(2, 132, 199, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(boardX - 6, boardY - 6, boardSize + 12, boardSize + 12, 14);
    ctx.fill();
    ctx.stroke();

    // Ghost hint image
    if (showHint) {
      ctx.globalAlpha = dark ? 0.24 : 0.3;
      ctx.drawImage(sourceCanvas, boardX, boardY, boardSize, boardSize);
      ctx.globalAlpha = 1;
    }

    // Subtle slot guides
    ctx.strokeStyle = dark ? "rgba(255, 255, 255, 0.14)" : "rgba(12, 35, 64, 0.16)";
    ctx.lineWidth = 1;
    for (const p of pieces) {
      tracePiecePath(ctx, boardX + p.col * cellSize, boardY + p.row * cellSize, cellSize, p);
      ctx.stroke();
    }
    ctx.restore();

    // Draw locked pieces first, then unlocked pieces
    const sorted = [...pieces.filter((p) => p.locked), ...pieces.filter((p) => !p.locked)];
    for (const p of sorted) {
      ctx.save();
      if (!p.locked) {
        ctx.shadowColor = p === dragging
          ? (dark ? "rgba(0, 229, 255, 0.65)" : "rgba(2, 132, 199, 0.45)")
          : (dark ? "rgba(0, 0, 0, 0.45)" : "rgba(15, 23, 42, 0.22)");
        ctx.shadowBlur = p === dragging ? 22 : 10;
        ctx.shadowOffsetY = p === dragging ? 8 : 4;
      }

      tracePiecePath(ctx, p.x, p.y, cellSize, p);
      ctx.fillStyle = dark ? "#0a2540" : "#e0f2fe";
      ctx.fill();

      ctx.save();
      ctx.clip();
      ctx.drawImage(
        sourceCanvas,
        p.x - p.col * cellSize,
        p.y - p.row * cellSize,
        boardSize,
        boardSize
      );
      ctx.restore();

      ctx.lineWidth = p === dragging ? 2.6 : p.locked ? 0.9 : 1.8;
      ctx.strokeStyle = p === dragging
        ? (dark ? "#00e5ff" : "#0284c7")
        : p.locked
        ? (dark ? "rgba(255, 255, 255, 0.25)" : "rgba(12, 35, 64, 0.22)")
        : (dark ? "rgba(255, 255, 255, 0.72)" : "rgba(255, 255, 255, 0.9)");
      ctx.stroke();
      ctx.restore();
    }
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function onPointerDown(e) {
    if (!started || completed) return;
    const pos = getPointerPos(e);

    // Pick topmost unlocked piece
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      if (p.locked) continue;
      if (
        pos.x >= p.x - cellSize * 0.18 &&
        pos.x <= p.x + cellSize * 1.18 &&
        pos.y >= p.y - cellSize * 0.18 &&
        pos.y <= p.y + cellSize * 1.18
      ) {
        dragging = p;
        dragOffsetX = pos.x - p.x;
        dragOffsetY = pos.y - p.y;
        pieces.splice(i, 1);
        pieces.push(p);
        canvas.setPointerCapture(e.pointerId);
        window.SoundFX.click();
        draw();
        return;
      }
    }
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const pos = getPointerPos(e);
    dragging.x = Math.min(Math.max(4, pos.x - dragOffsetX), width - cellSize - 4);
    dragging.y = Math.min(Math.max(4, pos.y - dragOffsetY), height - cellSize - 4);
    draw();
  }

  function onPointerUp() {
    if (!dragging) return;
    moves++;
    movesEl.textContent = moves;

    const targetX = boardX + dragging.col * cellSize;
    const targetY = boardY + dragging.row * cellSize;
    const dist = Math.hypot(dragging.x - targetX, dragging.y - targetY);

    if (dist < cellSize * 0.3) {
      dragging.x = targetX;
      dragging.y = targetY;
      dragging.locked = true;
      window.SoundFX.snap();
      updateProgress();
      checkWin();
    }
    dragging = null;
    draw();
  }

  function updateProgress() {
    const lockedCount = pieces.filter((p) => p.locked).length;
    progressEl.textContent = `${lockedCount} / ${pieces.length}`;
  }

  function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function getModeConfig(level) {
    const modes = window.APP_CONFIG?.puzzleModes || DEFAULT_MODES;
    return modes[level] || DEFAULT_MODES[level] || DEFAULT_MODES.easy;
  }

  function updateTimerUI() {
    timerEl.textContent = formatTime(Math.max(0, timeLeft));
    timerEl.classList.toggle("danger", started && !completed && timeLeft <= 15 && timeLeft > 0);
  }

  function setDifficulty(level) {
    const cfg = getModeConfig(level);
    difficulty = level;
    gridSize = cfg.grid;
    timeLimit = cfg.timeLimitSeconds;
    timeLeft = timeLimit;

    document.querySelectorAll(".seg-btn[data-difficulty]").forEach((b) => {
      b.classList.toggle("active", b.dataset.difficulty === level);
    });
    document.querySelectorAll(".diff-card[data-puzzle-diff]").forEach((b) => {
      b.classList.toggle("active", b.dataset.puzzleDiff === level);
    });
    resetPreview();
  }

  function checkWin() {
    if (pieces.every((p) => p.locked)) {
      completed = true;
      stopTimer();
      updateTimerUI();
      window.SoundFX.win();
      window.Confetti.burst();
      document.getElementById("puzzle-modal-badge").textContent = "PUZZLE COMPLETED";
      document.getElementById("puzzle-modal-title").textContent = "Brilliant Work!";
      document.getElementById("win-puzzle-time-label").textContent = "Time Used";
      document.getElementById("win-puzzle-time").textContent = formatTime(timeLimit - timeLeft);
      document.getElementById("win-puzzle-moves").textContent = moves;
      winModal.classList.remove("hidden");
    }
  }

  function handleTimeOut() {
    completed = true;
    dragging = null;
    stopTimer();
    updateTimerUI();
    window.SoundFX.wrong();
    const lockedCount = pieces.filter((p) => p.locked).length;
    document.getElementById("puzzle-modal-badge").textContent = "TIME'S UP";
    document.getElementById("puzzle-modal-title").textContent = "Time Over!";
    document.getElementById("win-puzzle-time-label").textContent = "Placed";
    document.getElementById("win-puzzle-time").textContent = `${lockedCount} / ${pieces.length}`;
    document.getElementById("win-puzzle-moves").textContent = moves;
    winModal.classList.remove("hidden");
    draw();
  }

  function startGame() {
    stopTimer();
    const cfg = getModeConfig(difficulty);
    gridSize = cfg.grid;
    timeLimit = cfg.timeLimitSeconds;
    timeLeft = timeLimit;
    started = true;
    completed = false;
    moves = 0;
    movesEl.textContent = "0";
    updateTimerUI();
    startOverlay.classList.add("hidden");
    winModal.classList.add("hidden");

    buildPieces();
    scatterPieces();
    updateProgress();
    draw();

    timerId = setInterval(() => {
      timeLeft--;
      updateTimerUI();
      if (timeLeft <= 0) {
        handleTimeOut();
      }
    }, 1000);
  }

  function resetPreview() {
    stopTimer();
    const cfg = getModeConfig(difficulty);
    gridSize = cfg.grid;
    timeLimit = cfg.timeLimitSeconds;
    timeLeft = timeLimit;
    started = false;
    completed = false;
    moves = 0;
    movesEl.textContent = "0";
    updateTimerUI();
    startOverlay.classList.remove("hidden");
    winModal.classList.add("hidden");
    computeLayout();
    buildPieces();
    updateProgress();
    draw();
  }

  // Event bindings
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  document.getElementById("btn-big-play").addEventListener("click", () => {
    window.SoundFX.click();
    startGame();
  });

  document.getElementById("btn-puzzle-play").addEventListener("click", () => {
    window.SoundFX.click();
    loadPuzzleImage(() => startGame());
  });

  document.getElementById("btn-puzzle-replay").addEventListener("click", () => {
    window.SoundFX.click();
    loadPuzzleImage(() => resetPreview());
  });

  hintBtn.addEventListener("click", () => {
    showHint = !showHint;
    hintBtn.textContent = `Hint: ${showHint ? "ON" : "OFF"}`;
    window.SoundFX.click();
    draw();
  });

  document.querySelectorAll(".seg-btn[data-difficulty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.SoundFX.click();
      setDifficulty(btn.dataset.difficulty);
    });
  });

  document.querySelectorAll(".diff-card[data-puzzle-diff]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.SoundFX.click();
      setDifficulty(btn.dataset.puzzleDiff);
    });
  });

  const ro = new ResizeObserver(() => computeLayout());
  ro.observe(stage);
  loadPuzzleImage();

  return {
    open() {
      computeLayout();
      if (!started) {
        loadPuzzleImage();
        resetPreview();
      }
    },
    redraw: draw,
    stop: stopTimer
  };
})();