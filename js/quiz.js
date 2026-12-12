/* =========================================================
   INTERACTIVE MARITIME QUIZ ENGINE
   ========================================================= */
window.QuizGame = (() => {
  const counterEl = document.getElementById("quiz-counter");
  const scoreEl = document.getElementById("quiz-score");
  const timerEl = document.getElementById("quiz-timer");
  const modeLabelEl = document.getElementById("quiz-mode-label");
  const progressFill = document.getElementById("quiz-progress-fill");
  const questionEl = document.getElementById("quiz-question-text");
  const optionsGrid = document.getElementById("quiz-options-grid");
  const feedbackText = document.getElementById("quiz-feedback-text");
  const prevBtn = document.getElementById("btn-quiz-prev");
  const nextBtn = document.getElementById("btn-quiz-next");
  const startOverlay = document.getElementById("quiz-start-overlay");
  const startBtn = document.getElementById("btn-quiz-start");
  const quizCardPanel = document.querySelector(".quiz-card-panel");
  const resultModal = document.getElementById("quiz-result-modal");

  const letters = ["A", "B", "C", "D"];
  let difficulty = "easy";
  let questions = [];
  let current = 0;
  let userAnswers = [];
  let timeLimit = 90;
  let timeLeft = 90;
  let timerId = null;
  let started = false;
  let finished = false;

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

  function updateTimerUI() {
    timerEl.textContent = formatTime(Math.max(0, timeLeft));
    timerEl.classList.toggle("danger", started && !finished && timeLeft <= 15 && timeLeft > 0);
  }

  function getModeConfig(level) {
    const modes = window.APP_CONFIG?.quizModes;
    if (modes && modes[level]) return modes[level];
    return {
      label: level.charAt(0).toUpperCase() + level.slice(1),
      timeLimitSeconds: 90,
      questions: window.APP_CONFIG?.quizQuestions || []
    };
  }

  function setDifficulty(level) {
    difficulty = level;
    const cfg = getModeConfig(level);
    timeLimit = cfg.timeLimitSeconds || 90;
    timeLeft = timeLimit;
    modeLabelEl.textContent = cfg.label || level;

    document.querySelectorAll(".diff-card[data-quiz-diff]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.quizDiff === level);
    });
    updateTimerUI();
  }

  function open() {
    stopTimer();
    started = false;
    finished = false;
    resultModal.classList.add("hidden");
    quizCardPanel.classList.add("hidden");
    startOverlay.classList.remove("hidden");
    setDifficulty(difficulty);

    const cfg = getModeConfig(difficulty);
    questions = cfg.questions || [];
    current = 0;
    userAnswers = new Array(questions.length).fill(null);
    counterEl.textContent = `1 / ${questions.length}`;
    scoreEl.textContent = "0";
    progressFill.style.width = "0%";
  }

  function startQuiz() {
    stopTimer();
    const cfg = getModeConfig(difficulty);
    questions = cfg.questions || [];
    timeLimit = cfg.timeLimitSeconds || 90;
    timeLeft = timeLimit;
    current = 0;
    userAnswers = new Array(questions.length).fill(null);
    started = true;
    finished = false;

    startOverlay.classList.add("hidden");
    resultModal.classList.add("hidden");
    quizCardPanel.classList.remove("hidden");
    updateTimerUI();
    render();

    timerId = setInterval(() => {
      timeLeft--;
      updateTimerUI();
      if (timeLeft <= 0) {
        showResults(true);
      }
    }, 1000);
  }

  function getScore() {
    return userAnswers.reduce(
      (sum, ans, idx) => sum + (ans === questions[idx].correctIndex ? 1 : 0),
      0
    );
  }

  function render() {
    const q = questions[current];
    if (!q) return;

    const answered = userAnswers[current] !== null;
    counterEl.textContent = `${current + 1} / ${questions.length}`;
    scoreEl.textContent = getScore();
    progressFill.style.width = `${((current + 1) / questions.length) * 100}%`;
    questionEl.textContent = q.question;

    optionsGrid.innerHTML = "";
    q.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt-btn";
      btn.innerHTML = `<span class="opt-letter">${letters[idx]}</span><span>${optText}</span>`;

      if (answered) {
        btn.disabled = true;
        if (idx === q.correctIndex) btn.classList.add("correct");
        else if (idx === userAnswers[current]) btn.classList.add("wrong");
      }

      btn.addEventListener("click", () => selectOption(idx));
      optionsGrid.appendChild(btn);
    });

    if (answered) {
      const isRight = userAnswers[current] === q.correctIndex;
      feedbackText.textContent = `${isRight ? "Correct! " : "Not quite! "}${q.fact}`;
    } else {
      feedbackText.textContent = "Tap an option to lock in your answer.";
    }

    prevBtn.disabled = current === 0;
    nextBtn.textContent = current === questions.length - 1 ? "Finish Quiz ✓" : "Next Question →";
    nextBtn.disabled = !answered;
  }

  function selectOption(index) {
    if (!started || finished || userAnswers[current] !== null) return;
    userAnswers[current] = index;

    if (index === questions[current].correctIndex) {
      window.SoundFX.correct();
    } else {
      window.SoundFX.wrong();
    }
    render();
  }

  function showResults(timedOut = false) {
    finished = true;
    stopTimer();
    updateTimerUI();

    const score = getScore();
    const total = questions.length;
    document.getElementById("quiz-final-score").textContent = `${score} / ${total}`;

    const badge = document.getElementById("quiz-result-badge");
    const title = document.getElementById("quiz-result-title");
    const sub = document.getElementById("quiz-result-subtitle");

    if (timedOut) {
      badge.textContent = "TIME'S UP";
      title.textContent = "Time Over!";
      sub.textContent = `You scored ${score} out of ${total} before the clock ran out.`;
      window.SoundFX.wrong();
    } else if (score === total) {
      badge.textContent = "QUIZ COMPLETE";
      title.textContent = "Captain's Honour!";
      sub.textContent = `Perfect score in ${difficulty.toUpperCase()} mode with ${formatTime(timeLeft)} left!`;
      window.SoundFX.win();
      window.Confetti.burst();
    } else if (score >= Math.ceil(total * 0.6)) {
      badge.textContent = "QUIZ COMPLETE";
      title.textContent = "Well Played!";
      sub.textContent = `Great job navigating ${difficulty.toUpperCase()} maritime trivia.`;
      window.SoundFX.win();
      window.Confetti.burst();
    } else {
      badge.textContent = "QUIZ COMPLETE";
      title.textContent = "Good Effort!";
      sub.textContent = "Give it another sail to beat your score.";
      window.SoundFX.click();
    }

    resultModal.classList.remove("hidden");
  }

  document.querySelectorAll(".diff-card[data-quiz-diff]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.SoundFX.click();
      setDifficulty(btn.dataset.quizDiff);
    });
  });

  startBtn.addEventListener("click", () => {
    window.SoundFX.click();
    startQuiz();
  });

  prevBtn.addEventListener("click", () => {
    if (current > 0) {
      current--;
      window.SoundFX.click();
      render();
    }
  });

  nextBtn.addEventListener("click", () => {
    window.SoundFX.click();
    if (current < questions.length - 1) {
      current++;
      render();
    } else {
      showResults(false);
    }
  });

  document.getElementById("btn-quiz-replay").addEventListener("click", () => {
    window.SoundFX.click();
    open();
  });

  return { open, stop: stopTimer };
})();