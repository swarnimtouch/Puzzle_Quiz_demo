/* =========================================================
   APP CONTROLLER — Routing, Fullscreen & Kiosk Idle Reset
   ========================================================= */
(() => {
  const screens = {
    home: document.getElementById("screen-home"),
    puzzle: document.getElementById("screen-puzzle"),
    quiz: document.getElementById("screen-quiz")
  };

  const btnHome = document.getElementById("btn-home");
  const btnSound = document.getElementById("btn-sound");
  const btnTheme = document.getElementById("btn-theme");
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const brandTrigger = document.getElementById("brand-home-trigger");
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  let activeScreen = "home";
  let idleTimer = null;

  // Apply config branding
  if (window.APP_CONFIG) {
    document.getElementById("brand-title").textContent = window.APP_CONFIG.brandTitle;
    document.getElementById("brand-subtitle").textContent = window.APP_CONFIG.brandSubtitle;
  }

  function showScreen(name) {
    activeScreen = name;
    document.body.dataset.screen = name;
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });

    btnHome.classList.toggle("hidden", name === "home");

    if (name !== "puzzle") window.PuzzleGame.stop();
    if (name !== "quiz") window.QuizGame.stop();
    if (name === "puzzle") requestAnimationFrame(() => window.PuzzleGame.open());
    if (name === "quiz") window.QuizGame.open();
  }

  // Navigation triggers
  document.getElementById("launch-puzzle").addEventListener("click", () => {
    window.SoundFX.click();
    showScreen("puzzle");
  });

  document.getElementById("launch-quiz").addEventListener("click", () => {
    window.SoundFX.click();
    showScreen("quiz");
  });

  document.getElementById("btn-puzzle-to-quiz").addEventListener("click", () => {
    window.SoundFX.click();
    showScreen("quiz");
  });

  document.getElementById("btn-quiz-to-puzzle").addEventListener("click", () => {
    window.SoundFX.click();
    showScreen("puzzle");
  });

  const goHome = () => {
    window.SoundFX.click();
    showScreen("home");
  };

  btnHome.addEventListener("click", goHome);
  brandTrigger.addEventListener("click", goHome);
  brandTrigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") goHome();
  });

  // Sound Toggle
  btnSound.addEventListener("click", () => {
    const on = window.SoundFX.toggle();
    document.getElementById("icon-sound-on").classList.toggle("hidden", !on);
    document.getElementById("icon-sound-off").classList.toggle("hidden", on);
  });

  // Theme Toggle (Light / Night Mode with system preference fallback)
  function getStoredTheme() {
    try {
      const value = localStorage.getItem("color-scheme");
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  }

  function getEffectiveTheme() {
    return getStoredTheme() || (systemDarkQuery.matches ? "dark" : "light");
  }

  function syncThemeUI() {
    const effective = getEffectiveTheme();
    const label = effective === "dark" ? "Switch to Light Mode" : "Switch to Night Mode";
    btnTheme.setAttribute("aria-label", label);
    btnTheme.setAttribute("title", label);
    window.PuzzleGame?.redraw?.();
  }

  btnTheme.addEventListener("click", () => {
    window.SoundFX.click();
    const current = getEffectiveTheme();
    const target = current === "dark" ? "light" : "dark";
    const systemTheme = systemDarkQuery.matches ? "dark" : "light";

    try {
      if (target === systemTheme) {
        localStorage.removeItem("color-scheme");
      } else {
        localStorage.setItem("color-scheme", target);
      }
    } catch {}

    if (colorSchemeMeta) {
      colorSchemeMeta.content = target === systemTheme ? "light dark" : target;
    }
    syncThemeUI();
  });

  systemDarkQuery.addEventListener("change", () => {
    if (!getStoredTheme()) {
      syncThemeUI();
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key !== "color-scheme") return;
    const stored = getStoredTheme();
    if (colorSchemeMeta) {
      colorSchemeMeta.content = stored || "light dark";
    }
    syncThemeUI();
  });

  syncThemeUI();

  // Fullscreen Toggle (Kiosk / Touch TV ready)
  btnFullscreen.addEventListener("click", () => {
    window.SoundFX.click();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Auto Idle Reset for Exhibition Kiosks
  function resetIdleTimer() {
    const limit = window.APP_CONFIG?.idleResetSeconds || 0;
    if (!limit) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (activeScreen !== "home") showScreen("home");
    }, limit * 1000);
  }

  ["pointerdown", "pointermove", "keydown"].forEach((evt) => {
    window.addEventListener(evt, resetIdleTimer, { passive: true });
  });
  resetIdleTimer();
})();