/* =========================================================
   WEB AUDIO SOUND ENGINE + CONFETTI CELEBRATION
   ========================================================= */
window.SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  function tone(freq, duration, type = "sine", gainVal = 0.12, delay = 0) {
    if (!enabled) return;
    ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    isEnabled: () => enabled,
    click: () => tone(520, 0.07, "triangle", 0.09),
    snap: () => {
      tone(660, 0.08, "sine", 0.12, 0);
      tone(990, 0.12, "sine", 0.12, 0.05);
    },
    correct: () => {
      tone(523.25, 0.12, "triangle", 0.12, 0);
      tone(659.25, 0.14, "triangle", 0.12, 0.08);
      tone(783.99, 0.2, "triangle", 0.13, 0.16);
    },
    wrong: () => {
      tone(240, 0.16, "sawtooth", 0.08, 0);
      tone(180, 0.22, "sawtooth", 0.08, 0.12);
    },
    win: () => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.26, "triangle", 0.13, i * 0.09));
    }
  };
})();

window.Confetti = (() => {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let rafId = null;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function burst() {
    const colors = ["#00e5ff", "#00c9a7", "#ffd166", "#ff4d6d", "#a78bfa", "#ffffff"];
    particles = [];
    for (let i = 0; i < 110; i++) {
      particles.push({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.35,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 3,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1
      });
    }
    if (!rafId) animate();
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0.02);

    for (const p of particles) {
      p.vy += 0.32;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= 0.011;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      rafId = null;
    }
  }

  return { burst };
})();