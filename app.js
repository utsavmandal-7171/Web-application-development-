/**
 * Campus Clash — Would You Rather Generator for Club Orientations
 * Zero-dependency client-side engine with localStorage persistence.
 */

(function () {
  "use strict";

  const {
    CATEGORIES,
    CLUB_PRESETS,
    INTENSITIES,
    DEFAULT_QUESTIONS,
    REMIX_PARTS
  } = window.CAMPUS_WYR_DATA;

  const STORAGE_KEYS = {
    theme: "campus_clash_theme_v1",
    sound: "campus_clash_sound_v1",
    custom: "campus_clash_custom_v1",
    deck: "campus_clash_deck_v1"
  };

  // ============================================================================
  // Application State
  // ============================================================================
  const state = {
    category: "all",
    intensity: "all",
    clubPreset: "any",
    pollMode: "room", // "room" | "solo"
    deckPlayMode: false,
    deckIndex: 0,

    customQuestions: loadJSON(STORAGE_KEYS.custom, []),
    savedDeck: loadJSON(STORAGE_KEYS.deck, []), // Array of full question objects or IDs (we store snapshots for remixed/custom resilience!)

    queue: [],        // Ordered IDs for current filtered pool (anti-repeat)
    queuePos: -1,
    history: [],      // History stack of question objects
    historyPos: -1,

    current: null,
    votes: { a: 0, b: 0 },
    soloPick: null,   // "a" | "b" | null

    soundEnabled: loadJSON(STORAGE_KEYS.sound, true),
    theme: localStorage.getItem(STORAGE_KEYS.theme) || "light",

    // Timer state
    timerDuration: 30,
    timerRemaining: 30,
    timerRunning: false,
    timerInterval: null,

    // Audio
    audioCtx: null
  };

  // ============================================================================
  // DOM References
  // ============================================================================
  const el = {
    body: document.body,
    root: document.documentElement,
    confettiCanvas: document.getElementById("confetti-canvas"),
    toast: document.getElementById("toast"),

    // Header
    btnOpenCustom: document.getElementById("btn-open-custom"),
    btnOpenDeck: document.getElementById("btn-open-deck"),
    deckCountBadge: document.getElementById("deck-count-badge"),
    btnPresenter: document.getElementById("btn-presenter"),
    btnSound: document.getElementById("btn-sound"),
    btnTheme: document.getElementById("btn-theme"),

    // Controls
    clubPreset: document.getElementById("club-preset"),
    intensityGroup: document.getElementById("intensity-group"),
    pollModeBtns: document.querySelectorAll("[data-poll-mode]"),
    categoryChips: document.getElementById("category-chips"),

    // Timer
    timerDisplay: document.getElementById("timer-display"),
    timerBarFill: document.getElementById("timer-bar-fill"),
    btnTimerToggle: document.getElementById("btn-timer-toggle"),
    btnTimerReset: document.getElementById("btn-timer-reset"),
    timerDuration: document.getElementById("timer-duration"),
    btnPTimer: document.getElementById("btn-p-timer"),
    pTimerText: document.getElementById("p-timer-text"),
    btnPExit: document.getElementById("btn-p-exit"),

    // Stage
    arena: document.querySelector(".arena"),
    badgeMode: document.getElementById("badge-mode"),
    badgeCategory: document.getElementById("badge-category"),
    badgeIntensity: document.getElementById("badge-intensity"),
    badgeCustom: document.getElementById("badge-custom"),
    badgeRemix: document.getElementById("badge-remix"),
    deckProgress: document.getElementById("deck-progress"),
    btnSaveStar: document.getElementById("btn-save-star"),
    starIcon: document.getElementById("star-icon"),
    starText: document.getElementById("star-text"),

    cardA: document.getElementById("card-a"),
    cardB: document.getElementById("card-b"),
    textA: document.getElementById("text-a"),
    textB: document.getElementById("text-b"),
    percentA: document.getElementById("percent-a"),
    percentB: document.getElementById("percent-b"),
    countA: document.getElementById("count-a"),
    countB: document.getElementById("count-b"),
    plusA: document.getElementById("plus-a"),
    minusA: document.getElementById("minus-a"),
    plusB: document.getElementById("plus-b"),
    minusB: document.getElementById("minus-b"),
    hintA: document.getElementById("hint-a"),
    hintB: document.getElementById("hint-b"),
    fillA: document.getElementById("fill-a"),
    fillB: document.getElementById("fill-b"),

    pollSummaryA: document.getElementById("poll-summary-a"),
    pollSummaryB: document.getElementById("poll-summary-b"),
    pollTotal: document.getElementById("poll-total"),
    meterA: document.getElementById("meter-a"),
    meterB: document.getElementById("meter-b"),

    followupBox: document.getElementById("followup-box"),
    followupText: document.getElementById("followup-text"),

    // Dock
    btnPrev: document.getElementById("btn-prev"),
    btnResetVotes: document.getElementById("btn-reset-votes"),
    btnRemix: document.getElementById("btn-remix"),
    btnCopy: document.getElementById("btn-copy"),
    btnNext: document.getElementById("btn-next"),

    // Footer
    btnExportScript: document.getElementById("btn-export-script"),
    poolStat: document.getElementById("pool-stat"),

    // Deck Drawer
    backdrop: document.getElementById("drawer-backdrop"),
    deckDrawer: document.getElementById("deck-drawer"),
    btnCloseDeck: document.getElementById("btn-close-deck"),
    btnPlayDeck: document.getElementById("btn-play-deck"),
    btnCopyDeck: document.getElementById("btn-copy-deck"),
    btnClearDeck: document.getElementById("btn-clear-deck"),
    btnExportJson: document.getElementById("btn-export-json"),
    inputImportJson: document.getElementById("input-import-json"),
    deckList: document.getElementById("deck-list"),

    // Custom Modal
    customModal: document.getElementById("custom-modal"),
    btnCloseCustom: document.getElementById("btn-close-custom"),
    btnCancelCustom: document.getElementById("btn-cancel-custom"),
    customForm: document.getElementById("custom-form"),
    inputOptA: document.getElementById("input-opt-a"),
    inputOptB: document.getElementById("input-opt-b"),
    inputCat: document.getElementById("input-cat"),
    inputHeat: document.getElementById("input-heat"),
    inputFollowup: document.getElementById("input-followup"),
    inputSaveToDeck: document.getElementById("input-save-to-deck"),
    customListWrap: document.getElementById("custom-list-wrap"),
    customList: document.getElementById("custom-list")
  };

  // ============================================================================
  // Storage & Utility Helpers
  // ============================================================================
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors
    }
  }

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCategoryMeta(catId) {
    return CATEGORIES.find((c) => c.id === catId) || CATEGORIES[0];
  }

  function getIntensityLabel(id) {
    const map = {
      chill: "Chill",
      spicy: "Debate Fuel",
      chaotic: "Pure Chaos"
    };
    return map[id] || "Fun";
  }

  function getAllQuestions() {
    return [...state.customQuestions, ...DEFAULT_QUESTIONS];
  }

  function getFilteredPool() {
    const all = getAllQuestions();
    const filtered = all.filter((q) => {
      const matchCat = state.category === "all" || q.category === state.category;
      const matchHeat = state.intensity === "all" || q.intensity === state.intensity;
      return matchCat && matchHeat;
    });

    // If a strict filter yields 0, gracefully fall back to all matching category or all
    if (filtered.length === 0) return all;

    // Weight by selected club preset so tailored prompts appear near the front!
    const preset = CLUB_PRESETS.find((p) => p.id === state.clubPreset);
    if (preset && preset.id !== "any") {
      const prioritized = [];
      const boostCats = [];
      const rest = [];

      filtered.forEach((q) => {
        const clubs = q.clubs || [];
        if (q.custom || clubs.includes(preset.tag)) {
          prioritized.push(q);
        } else if (preset.boostCategories.includes(q.category)) {
          boostCats.push(q);
        } else {
          rest.push(q);
        }
      });

      return [...shuffle(prioritized), ...shuffle(boostCats), ...shuffle(rest)];
    }

    return shuffle(filtered);
  }

  function normalizeDeckItem(q) {
    return {
      id: q.id,
      category: q.category,
      intensity: q.intensity,
      optionA: q.optionA,
      optionB: q.optionB,
      followup: q.followup || "",
      custom: Boolean(q.custom),
      remix: Boolean(q.remix)
    };
  }

  function isSavedInDeck(id) {
    return state.savedDeck.some((item) => item.id === id);
  }

  // Toast
  let toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2300);
  }

  // ============================================================================
  // Gentle Web Audio Feedback
  // ============================================================================
  function getAudioCtx() {
    if (!state.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) state.audioCtx = new Ctx();
    }
    if (state.audioCtx && state.audioCtx.state === "suspended") {
      state.audioCtx.resume().catch(() => {});
    }
    return state.audioCtx;
  }

  function playTone(freq, duration = 0.08, type = "sine", volume = 0.06, delay = 0) {
    if (!state.soundEnabled) return;
    const ctx = getAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function sfxVote(side) {
    playTone(side === "a" ? 520 : 440, 0.09, "triangle", 0.06);
  }

  function sfxShuffle() {
    playTone(340, 0.05, "sine", 0.04, 0);
    playTone(480, 0.07, "sine", 0.045, 0.04);
  }

  function sfxStar() {
    playTone(660, 0.08, "triangle", 0.05, 0);
    playTone(880, 0.14, "triangle", 0.05, 0.06);
  }

  function sfxTimerDone() {
    playTone(784, 0.16, "triangle", 0.08, 0);
    playTone(659, 0.16, "triangle", 0.08, 0.16);
    playTone(1046, 0.3, "triangle", 0.09, 0.32);
  }

  // ============================================================================
  // Confetti Celebration Burst
  // ============================================================================
  let confettiParticles = [];
  let confettiRAF = null;

  function launchConfetti(colorHex) {
    const canvas = el.confettiCanvas;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette = colorHex
      ? [colorHex, "#f5b700", "#10b981", "#ffffff"]
      : ["#2563eb", "#f25435", "#f5b700", "#10b981"];

    for (let i = 0; i < 42; i++) {
      confettiParticles.push({
        x: canvas.width * (0.3 + Math.random() * 0.4),
        y: canvas.height * 0.42,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 9 - 4,
        size: 6 + Math.random() * 6,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.28,
        alpha: 1
      });
    }

    if (!confettiRAF) {
      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiParticles = confettiParticles.filter((p) => p.alpha > 0.03);
        for (const p of confettiParticles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.28;
          p.rot += p.vrot;
          p.alpha -= 0.015;

          ctx.save();
          ctx.globalAlpha = Math.max(p.alpha, 0);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
        if (confettiParticles.length > 0) {
          confettiRAF = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          confettiRAF = null;
        }
      };
      confettiRAF = requestAnimationFrame(tick);
    }
  }

  // ============================================================================
  // Render UI Controls
  // ============================================================================
  function renderControls() {
    // Club preset dropdown
    el.clubPreset.innerHTML = CLUB_PRESETS.map(
      (p) => `<option value="${p.id}">${p.emoji} ${escapeHTML(p.label)}</option>`
    ).join("");
    el.clubPreset.value = state.clubPreset;

    // Intensity segmented toggle
    el.intensityGroup.innerHTML = INTENSITIES.map(
      (item) => `<button class="seg-btn ${state.intensity === item.id ? "active" : ""}" type="button" data-intensity="${item.id}">${escapeHTML(item.label)}</button>`
    ).join("");

    el.intensityGroup.querySelectorAll("[data-intensity]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.intensity = btn.dataset.intensity;
        state.deckPlayMode = false;
        renderControls();
        rebuildQueue(true);
      });
    });

    // Category chips with dynamic counts
    const all = getAllQuestions();
    el.categoryChips.innerHTML = CATEGORIES.map((cat) => {
      const count = cat.id === "all"
        ? all.length
        : all.filter((q) => q.category === cat.id).length;
      return `
        <button class="chip ${state.category === cat.id ? "active" : ""}" type="button" data-cat="${cat.id}">
          <span>${cat.emoji}</span>
          <span>${escapeHTML(cat.label)}</span>
          <span class="chip-count">${count}</span>
        </button>
      `;
    }).join("");

    el.categoryChips.querySelectorAll("[data-cat]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.category = chip.dataset.cat;
        state.deckPlayMode = false;
        renderControls();
        rebuildQueue(true);
      });
    });

    // Modal category select
    el.inputCat.innerHTML = CATEGORIES
      .filter((c) => c.id !== "all")
      .map((c) => `<option value="${c.id}">${c.emoji} ${escapeHTML(c.label)}</option>`)
      .join("");

    // Pool stat
    el.poolStat.textContent = `${all.length} prompts ready`;
    el.deckCountBadge.textContent = state.savedDeck.length;
  }

  // ============================================================================
  // Queue & Question Navigation
  // ============================================================================
  function rebuildQueue(showFirst = false) {
    state.queue = getFilteredPool();
    state.queuePos = 0;

    if (showFirst && state.queue.length > 0) {
      displayQuestion(state.queue[0], { pushHistory: true, animate: true });
    }
  }

  function displayQuestion(q, { pushHistory = true, animate = true } = {}) {
    if (!q) return;

    const apply = () => {
      state.current = q;
      state.votes = { a: 0, b: 0 };
      state.soloPick = null;

      if (pushHistory) {
        // Trim forward history when branching
        if (state.historyPos < state.history.length - 1) {
          state.history = state.history.slice(0, state.historyPos + 1);
        }
        state.history.push(q);
        state.historyPos = state.history.length - 1;
      }

      // Meta badges
      const catMeta = getCategoryMeta(q.category);
      el.badgeCategory.textContent = `${catMeta.emoji} ${catMeta.label}`;

      el.badgeIntensity.textContent = getIntensityLabel(q.intensity);
      el.badgeIntensity.className = `tag tag--heat ${q.intensity || "spicy"}`;

      el.badgeMode.hidden = !state.deckPlayMode;
      el.badgeCustom.hidden = !q.custom;
      el.badgeRemix.hidden = !q.remix;

      if (state.deckPlayMode) {
        el.deckProgress.textContent = `Deck ${state.deckIndex + 1} / ${state.savedDeck.length}`;
      } else {
        el.deckProgress.textContent = `${Math.min(state.queuePos + 1, state.queue.length)} / ${state.queue.length}`;
      }

      // Text
      el.textA.textContent = q.optionA;
      el.textB.textContent = q.optionB;

      // Follow-up
      if (q.followup && q.followup.trim()) {
        el.followupBox.hidden = false;
        el.followupText.textContent = q.followup;
      } else {
        el.followupBox.hidden = false;
        el.followupText.textContent = "Quick poll: pick one person from each side to defend their choice in 15 seconds!";
      }

      // Back button state
      el.btnPrev.disabled = state.deckPlayMode
        ? state.deckIndex <= 0
        : state.historyPos <= 0;

      // Star saved state
      updateStarButton();

      // Votes UI
      renderVotes();
    };

    if (animate) {
      el.arena.classList.add("swapping");
      setTimeout(() => {
        apply();
        el.arena.classList.remove("swapping");
      }, 150);
    } else {
      apply();
    }
  }

  function nextQuestion() {
    sfxShuffle();

    if (state.deckPlayMode) {
      if (state.savedDeck.length === 0) {
        state.deckPlayMode = false;
        rebuildQueue(true);
        return;
      }
      state.deckIndex = (state.deckIndex + 1) % state.savedDeck.length;
      if (state.deckIndex === 0) {
        showToast("Looping back to card #1 of your Orientation Deck!");
      }
      displayQuestion(state.savedDeck[state.deckIndex], { pushHistory: false, animate: true });
      return;
    }

    // If user stepped back in history, walk forward first
    if (state.historyPos < state.history.length - 1) {
      state.historyPos += 1;
      displayQuestion(state.history[state.historyPos], { pushHistory: false, animate: true });
      return;
    }

    // Otherwise pull next from anti-repeat queue
    if (state.queue.length === 0) rebuildQueue(false);
    state.queuePos += 1;
    if (state.queuePos >= state.queue.length) {
      state.queue = getFilteredPool();
      state.queuePos = 0;
      showToast("Fresh shuffle — you saw every prompt in this filter!");
    }
    displayQuestion(state.queue[state.queuePos], { pushHistory: true, animate: true });
  }

  function prevQuestion() {
    if (state.deckPlayMode) {
      if (state.deckIndex > 0) {
        state.deckIndex -= 1;
        displayQuestion(state.savedDeck[state.deckIndex], { pushHistory: false, animate: true });
      }
      return;
    }

    if (state.historyPos > 0) {
      state.historyPos -= 1;
      displayQuestion(state.history[state.historyPos], { pushHistory: false, animate: true });
    }
  }

  function generateRemix() {
    const keys = Object.keys(REMIX_PARTS);
    const chosenCat = state.category !== "all"
      ? state.category
      : keys[Math.floor(Math.random() * keys.length)];

    const catA = chosenCat;
    let catB = state.category !== "all"
      ? chosenCat
      : keys[Math.floor(Math.random() * keys.length)];

    const poolA = REMIX_PARTS[catA].options;
    const poolB = REMIX_PARTS[catB].options;
    const optA = poolA[Math.floor(Math.random() * poolA.length)];
    let optB = poolB[Math.floor(Math.random() * poolB.length)];
    let guard = 0;
    while (optB === optA && guard < 10) {
      optB = poolB[Math.floor(Math.random() * poolB.length)];
      guard++;
    }

    const followPool = REMIX_PARTS[catA].followups;
    const followup = followPool[Math.floor(Math.random() * followPool.length)];

    const remixed = {
      id: `rmx-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      category: chosenCat,
      intensity: "chaotic",
      optionA: optA,
      optionB: optB,
      followup,
      remix: true
    };

    state.deckPlayMode = false;
    sfxShuffle();
    displayQuestion(remixed, { pushHistory: true, animate: true });
    showToast("Remixed a spontaneous campus clash!");
  }

  // ============================================================================
  // Voting & Live Poll Logic
  // ============================================================================
  function castVote(side, delta = 1) {
    if (state.pollMode === "solo") {
      if (delta < 0) return;
      state.soloPick = side;
      sfxVote(side);
      launchConfetti(side === "a" ? "#2563eb" : "#f25435");
      renderVotes();
      return;
    }

    state.votes[side] = Math.max(0, state.votes[side] + delta);
    if (delta > 0) sfxVote(side);
    renderVotes();

    // Subtle celebration on 10th vote milestone in a live room poll
    const total = state.votes.a + state.votes.b;
    if (delta > 0 && total > 0 && total % 10 === 0) {
      launchConfetti();
    }
  }

  function resetVotes() {
    state.votes = { a: 0, b: 0 };
    state.soloPick = null;
    renderVotes();
  }

  function renderVotes() {
    const isSolo = state.pollMode === "solo";
    el.body.classList.toggle("mode-solo", isSolo);

    el.cardA.classList.remove("leading", "picked");
    el.cardB.classList.remove("leading", "picked");

    if (isSolo) {
      el.percentA.textContent = state.soloPick === "a" ? "PICKED" : "A";
      el.percentB.textContent = state.soloPick === "b" ? "PICKED" : "B";
      el.countA.textContent = "0";
      el.countB.textContent = "0";
      el.fillA.style.height = state.soloPick === "a" ? "100%" : "0%";
      el.fillB.style.height = state.soloPick === "b" ? "100%" : "0%";
      el.hintA.textContent = state.soloPick === "a" ? "Your pick!" : "Tap or press A";
      el.hintB.textContent = state.soloPick === "b" ? "Your pick!" : "Tap or press B";

      if (state.soloPick === "a") {
        el.cardA.classList.add("picked");
        el.meterA.style.width = "100%";
        el.meterB.style.width = "0%";
        el.pollTotal.textContent = "Team Blue locked in! Now ask the room.";
      } else if (state.soloPick === "b") {
        el.cardB.classList.add("picked");
        el.meterA.style.width = "0%";
        el.meterB.style.width = "100%";
        el.pollTotal.textContent = "Team Coral locked in! Now ask the room.";
      } else {
        el.meterA.style.width = "50%";
        el.meterB.style.width = "50%";
        el.pollTotal.textContent = "Solo Pick mode — tap your answer!";
      }

      el.pollSummaryA.textContent = "Team A";
      el.pollSummaryB.textContent = "Team B";
      return;
    }

    // Room Poll Mode
    const a = state.votes.a;
    const b = state.votes.b;
    const total = a + b;
    const pctA = total === 0 ? 0 : Math.round((a / total) * 100);
    const pctB = total === 0 ? 0 : 100 - pctA;

    el.countA.textContent = a;
    el.countB.textContent = b;
    el.percentA.textContent = `${pctA}%`;
    el.percentB.textContent = `${pctB}%`;
    el.fillA.style.height = `${pctA}%`;
    el.fillB.style.height = `${pctB}%`;
    el.hintA.textContent = "Tap card or +1 (A)";
    el.hintB.textContent = "Tap card or +1 (B)";

    el.pollSummaryA.textContent = `Option A: ${a}`;
    el.pollSummaryB.textContent = `Option B: ${b}`;

    if (total === 0) {
      el.meterA.style.width = "50%";
      el.meterB.style.width = "50%";
      el.pollTotal.textContent = "0 votes \u2022 Click a side to tally the room";
    } else {
      el.meterA.style.width = `${pctA}%`;
      el.meterB.style.width = `${pctB}%`;
      let status = `${total} ${total === 1 ? "vote" : "votes"}`;
      if (a > b) {
        status += " \u2022 Option A leads!";
        el.cardA.classList.add("leading");
      } else if (b > a) {
        status += " \u2022 Option B leads!";
        el.cardB.classList.add("leading");
      } else {
        status += " \u2022 Dead tie!";
      }
      el.pollTotal.textContent = status;
    }
  }

  // ============================================================================
  // Orientation Deck (Saved Favorites & Reordering)
  // ============================================================================
  function updateStarButton() {
    const saved = state.current && isSavedInDeck(state.current.id);
    el.btnSaveStar.classList.toggle("saved", Boolean(saved));
    el.starIcon.textContent = saved ? "★" : "☆";
    el.starText.textContent = saved ? "Saved" : "Save";
  }

  function toggleSaveCurrent() {
    if (!state.current) return;
    const idx = state.savedDeck.findIndex((item) => item.id === state.current.id);
    if (idx >= 0) {
      state.savedDeck.splice(idx, 1);
      showToast("Removed from Orientation Deck");
    } else {
      state.savedDeck.push(normalizeDeckItem(state.current));
      sfxStar();
      showToast("Saved to Orientation Deck!");
    }
    saveJSON(STORAGE_KEYS.deck, state.savedDeck);
    el.deckCountBadge.textContent = state.savedDeck.length;
    updateStarButton();
    renderDeckDrawer();
  }

  function renderDeckDrawer() {
    if (state.savedDeck.length === 0) {
      el.deckList.innerHTML = `
        <div class="deck-empty">
          <p><strong>No prompts saved yet.</strong></p>
          <p>Click <strong>☆ Save</strong> (or press <kbd>S</kbd>) on any question to build your orientation lineup!</p>
        </div>
      `;
      el.btnPlayDeck.disabled = true;
      el.btnCopyDeck.disabled = true;
      el.btnClearDeck.disabled = true;
      return;
    }

    el.btnPlayDeck.disabled = false;
    el.btnCopyDeck.disabled = false;
    el.btnClearDeck.disabled = false;

    el.deckList.innerHTML = state.savedDeck.map((item, idx) => `
      <div class="deck-item">
        <div class="deck-item-top">
          <span class="deck-item-num">#${idx + 1} &bull; ${escapeHTML(getCategoryMeta(item.category).emoji)} ${escapeHTML(getIntensityLabel(item.intensity))}</span>
          <div class="deck-item-btns">
            <button class="tiny-btn" type="button" data-deck-jump="${idx}" title="Jump to question">Play</button>
            <button class="tiny-btn" type="button" data-deck-up="${idx}" ${idx === 0 ? "disabled" : ""} title="Move up">↑</button>
            <button class="tiny-btn" type="button" data-deck-down="${idx}" ${idx === state.savedDeck.length - 1 ? "disabled" : ""} title="Move down">↓</button>
            <button class="tiny-btn" type="button" data-deck-del="${idx}" title="Remove">✕</button>
          </div>
        </div>
        <div class="deck-item-text">
          <span class="opt-a">A:</span> ${escapeHTML(item.optionA)}<br />
          <span class="opt-b">B:</span> ${escapeHTML(item.optionB)}
        </div>
      </div>
    `).join("");

    el.deckList.querySelectorAll("[data-deck-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.deckJump);
        state.deckPlayMode = true;
        state.deckIndex = i;
        closeDeckDrawer();
        displayQuestion(state.savedDeck[i], { pushHistory: false, animate: true });
      });
    });

    el.deckList.querySelectorAll("[data-deck-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.deckUp);
        if (i > 0) {
          [state.savedDeck[i - 1], state.savedDeck[i]] = [state.savedDeck[i], state.savedDeck[i - 1]];
          saveJSON(STORAGE_KEYS.deck, state.savedDeck);
          renderDeckDrawer();
        }
      });
    });

    el.deckList.querySelectorAll("[data-deck-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.deckDown);
        if (i < state.savedDeck.length - 1) {
          [state.savedDeck[i + 1], state.savedDeck[i]] = [state.savedDeck[i], state.savedDeck[i + 1]];
          saveJSON(STORAGE_KEYS.deck, state.savedDeck);
          renderDeckDrawer();
        }
      });
    });

    el.deckList.querySelectorAll("[data-deck-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.deckDel);
        state.savedDeck.splice(i, 1);
        saveJSON(STORAGE_KEYS.deck, state.savedDeck);
        if (state.deckPlayMode) {
          if (state.savedDeck.length === 0) {
            state.deckPlayMode = false;
            rebuildQueue(false);
          } else {
            state.deckIndex = Math.min(state.deckIndex, state.savedDeck.length - 1);
          }
          el.badgeMode.hidden = !state.deckPlayMode;
        }
        el.deckCountBadge.textContent = state.savedDeck.length;
        updateStarButton();
        renderDeckDrawer();
      });
    });
  }

  function openDeckDrawer() {
    renderDeckDrawer();
    el.backdrop.hidden = false;
    el.deckDrawer.classList.add("open");
    el.deckDrawer.setAttribute("aria-hidden", "false");
  }

  function closeDeckDrawer() {
    el.backdrop.hidden = true;
    el.deckDrawer.classList.remove("open");
    el.deckDrawer.setAttribute("aria-hidden", "true");
  }

  // ============================================================================
  // Custom Question Modal
  // ============================================================================
  function renderCustomList() {
    if (state.customQuestions.length === 0) {
      el.customListWrap.hidden = true;
      return;
    }
    el.customListWrap.hidden = false;
    el.customList.innerHTML = state.customQuestions.map((q, idx) => `
      <div class="deck-item">
        <div class="deck-item-top">
          <span class="deck-item-num">${getCategoryMeta(q.category).emoji} ${escapeHTML(getCategoryMeta(q.category).label)}</span>
          <div class="deck-item-btns">
            <button class="tiny-btn" type="button" data-cust-play="${idx}">Show</button>
            <button class="tiny-btn" type="button" data-cust-del="${idx}">Delete</button>
          </div>
        </div>
        <div class="deck-item-text">
          <span class="opt-a">A:</span> ${escapeHTML(q.optionA)}<br />
          <span class="opt-b">B:</span> ${escapeHTML(q.optionB)}
        </div>
      </div>
    `).join("");

    el.customList.querySelectorAll("[data-cust-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = state.customQuestions[Number(btn.dataset.custPlay)];
        closeCustomModal();
        state.deckPlayMode = false;
        displayQuestion(q, { pushHistory: true, animate: true });
      });
    });

    el.customList.querySelectorAll("[data-cust-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.custDel);
        const removed = state.customQuestions.splice(i, 1)[0];
        saveJSON(STORAGE_KEYS.custom, state.customQuestions);
        // Also remove from saved deck if present
        state.savedDeck = state.savedDeck.filter((d) => d.id !== removed.id);
        saveJSON(STORAGE_KEYS.deck, state.savedDeck);
        renderControls();
        renderCustomList();
        renderDeckDrawer();
        showToast("Custom question deleted");
      });
    });
  }

  function openCustomModal() {
    renderCustomList();
    el.customModal.hidden = false;
    el.inputOptA.focus();
  }

  function closeCustomModal() {
    el.customModal.hidden = true;
  }

  function handleCustomSubmit(e) {
    e.preventDefault();
    const optionA = el.inputOptA.value.trim();
    const optionB = el.inputOptB.value.trim();
    if (!optionA || !optionB) return;

    const newQ = {
      id: `custom-${Date.now()}`,
      category: el.inputCat.value,
      intensity: el.inputHeat.value,
      clubs: ["any"],
      optionA,
      optionB,
      followup: el.inputFollowup.value.trim(),
      custom: true
    };

    state.customQuestions.unshift(newQ);
    saveJSON(STORAGE_KEYS.custom, state.customQuestions);

    if (el.inputSaveToDeck.checked) {
      state.savedDeck.push(normalizeDeckItem(newQ));
      saveJSON(STORAGE_KEYS.deck, state.savedDeck);
      sfxStar();
    }

    el.customForm.reset();
    el.inputSaveToDeck.checked = true;
    closeCustomModal();
    renderControls();
    state.deckPlayMode = false;
    displayQuestion(newQ, { pushHistory: true, animate: true });
    showToast("Custom question added & live!");
  }

  // ============================================================================
  // Round Countdown Timer
  // ============================================================================
  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function renderTimer() {
    const text = formatTime(state.timerRemaining);
    el.timerDisplay.textContent = text;
    el.pTimerText.textContent = text;

    const urgent = state.timerRunning && state.timerRemaining <= 5 && state.timerRemaining > 0;
    el.timerDisplay.classList.toggle("urgent", urgent);

    const pct = state.timerDuration > 0
      ? ((state.timerDuration - state.timerRemaining) / state.timerDuration) * 100
      : 0;
    el.timerBarFill.style.width = `${state.timerRunning || state.timerRemaining < state.timerDuration ? pct : 0}%`;

    el.btnTimerToggle.textContent = state.timerRunning ? "Pause" : "Start";
    el.btnTimerToggle.classList.toggle("running", state.timerRunning);
  }

  function toggleTimer() {
    if (state.timerRunning) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      state.timerRunning = false;
      renderTimer();
      return;
    }

    if (state.timerRemaining <= 0) {
      state.timerRemaining = state.timerDuration;
    }

    state.timerRunning = true;
    renderTimer();
    playTone(580, 0.06, "sine", 0.05);

    state.timerInterval = setInterval(() => {
      state.timerRemaining -= 1;
      if (state.timerRemaining <= 0) {
        state.timerRemaining = 0;
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        state.timerRunning = false;
        sfxTimerDone();
        showToast("Time's up! Hands in the air!");
      }
      renderTimer();
    }, 1000);
  }

  function resetTimer() {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
    state.timerRunning = false;
    state.timerRemaining = state.timerDuration;
    renderTimer();
  }

  // ============================================================================
  // Copy / Export / Import
  // ============================================================================
  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      // Fallback for non-HTTPS file:// contexts
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(successMsg);
      } catch {
        showToast("Couldn't copy automatically — please copy manually.");
      }
      document.body.removeChild(ta);
    }
  }

  function copyCurrentQuestion() {
    if (!state.current) return;
    const text = [
      `Would You Rather...`,
      `A) ${state.current.optionA}`,
      `B) ${state.current.optionB}`,
      state.current.followup ? `💬 Follow-up: ${state.current.followup}` : ""
    ].filter(Boolean).join("\n");
    copyText(text, "Copied question to clipboard!");
  }

  function copyDeckScript(list, label) {
    if (!list || list.length === 0) {
      showToast("Save a few questions to your Deck first!");
      return;
    }
    const header = `# Campus Clash — ${label} (${list.length} prompts)\n\n`;
    const body = list.map((q, i) => (
      `${i + 1}. Would you rather...\n   - A: ${q.optionA}\n   - B: ${q.optionB}${q.followup ? `\n   - Host Spark: ${q.followup}` : ""}`
    )).join("\n\n");
    copyText(header + body, `Copied ${list.length} questions as a script!`);
  }

  function exportDeckJSON() {
    const payload = {
      app: "Campus Clash",
      exportedAt: new Date().toISOString(),
      deck: state.savedDeck,
      customQuestions: state.customQuestions
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "campus-clash-orientation-deck.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported deck JSON!");
  }

  function importDeckJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (Array.isArray(data.customQuestions)) {
          const existingIds = new Set(state.customQuestions.map((q) => q.id));
          data.customQuestions.forEach((q) => {
            if (q && q.optionA && q.optionB && !existingIds.has(q.id)) {
              state.customQuestions.push({ ...q, custom: true });
            }
          });
          saveJSON(STORAGE_KEYS.custom, state.customQuestions);
        }
        if (Array.isArray(data.deck)) {
          const existingDeckIds = new Set(state.savedDeck.map((q) => q.id));
          data.deck.forEach((q) => {
            if (q && q.optionA && q.optionB && !existingDeckIds.has(q.id)) {
              state.savedDeck.push(normalizeDeckItem(q));
            }
          });
          saveJSON(STORAGE_KEYS.deck, state.savedDeck);
        }
        renderControls();
        renderDeckDrawer();
        updateStarButton();
        showToast("Imported deck successfully!");
      } catch {
        showToast("Invalid JSON file — please export from Campus Clash.");
      }
    };
    reader.readAsText(file);
  }

  // ============================================================================
  // Theme, Sound & Presenter Mode
  // ============================================================================
  function applyTheme(theme) {
    state.theme = theme;
    el.root.setAttribute("data-theme", theme);
    el.btnTheme.textContent = theme === "dark" ? "☀️" : "🌙";
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }

  function applySoundUI() {
    el.btnSound.textContent = state.soundEnabled ? "🔊" : "🔇";
    el.btnSound.title = state.soundEnabled ? "Sound effects on" : "Sound effects muted";
  }

  function togglePresenterMode(force) {
    const shouldPresent = typeof force === "boolean"
      ? force
      : !el.body.classList.contains("presenting");
    el.body.classList.toggle("presenting", shouldPresent);
    if (shouldPresent) {
      closeDeckDrawer();
      closeCustomModal();
      showToast("Presenter Mode ON — press Esc to exit");
    }
  }

  // ============================================================================
  // Event Binding
  // ============================================================================
  function bindEvents() {
    // Theme & Sound
    el.btnTheme.addEventListener("click", () => {
      applyTheme(state.theme === "dark" ? "light" : "dark");
    });

    el.btnSound.addEventListener("click", () => {
      state.soundEnabled = !state.soundEnabled;
      saveJSON(STORAGE_KEYS.sound, state.soundEnabled);
      applySoundUI();
      showToast(state.soundEnabled ? "Sound effects on" : "Sound effects muted");
    });

    // Presenter Mode
    el.btnPresenter.addEventListener("click", () => togglePresenterMode(true));
    el.btnPExit.addEventListener("click", () => togglePresenterMode(false));

    // Club Preset
    el.clubPreset.addEventListener("change", () => {
      state.clubPreset = el.clubPreset.value;
      state.deckPlayMode = false;
      rebuildQueue(true);
      const label = CLUB_PRESETS.find((p) => p.id === state.clubPreset)?.label || "Club";
      showToast(`Tailored queue for ${label}`);
    });

    // Poll Mode
    el.pollModeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pollMode = btn.dataset.pollMode;
        el.pollModeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        resetVotes();
      });
    });

    // Timer
    el.btnTimerToggle.addEventListener("click", toggleTimer);
    el.btnPTimer.addEventListener("click", toggleTimer);
    el.btnTimerReset.addEventListener("click", resetTimer);
    el.timerDuration.addEventListener("change", () => {
      state.timerDuration = Number(el.timerDuration.value);
      resetTimer();
    });

    // Voting Cards
    el.cardA.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop-card-click]")) return;
      castVote("a", 1);
    });
    el.cardB.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop-card-click]")) return;
      castVote("b", 1);
    });
    el.cardA.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        castVote("a", 1);
      }
    });
    el.cardB.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        castVote("b", 1);
      }
    });

    el.plusA.addEventListener("click", () => castVote("a", 1));
    el.minusA.addEventListener("click", () => castVote("a", -1));
    el.plusB.addEventListener("click", () => castVote("b", 1));
    el.minusB.addEventListener("click", () => castVote("b", -1));

    // Action Dock
    el.btnNext.addEventListener("click", nextQuestion);
    el.btnPrev.addEventListener("click", prevQuestion);
    el.btnResetVotes.addEventListener("click", resetVotes);
    el.btnRemix.addEventListener("click", generateRemix);
    el.btnCopy.addEventListener("click", copyCurrentQuestion);
    el.btnSaveStar.addEventListener("click", toggleSaveCurrent);

    // Export script from footer
    el.btnExportScript.addEventListener("click", () => {
      const list = state.savedDeck.length > 0 ? state.savedDeck : state.queue.slice(0, 15);
      const label = state.savedDeck.length > 0 ? "Saved Orientation Deck" : "Sample 15-Question Script";
      copyDeckScript(list, label);
    });

    // Deck Drawer
    el.btnOpenDeck.addEventListener("click", openDeckDrawer);
    el.btnCloseDeck.addEventListener("click", closeDeckDrawer);
    el.backdrop.addEventListener("click", closeDeckDrawer);
    el.btnPlayDeck.addEventListener("click", () => {
      if (state.savedDeck.length === 0) return;
      state.deckPlayMode = true;
      state.deckIndex = 0;
      closeDeckDrawer();
      displayQuestion(state.savedDeck[0], { pushHistory: false, animate: true });
      showToast("Running your saved Orientation Deck!");
    });
    el.btnCopyDeck.addEventListener("click", () => copyDeckScript(state.savedDeck, "Orientation Deck"));
    el.btnClearDeck.addEventListener("click", () => {
      if (state.savedDeck.length === 0) return;
      if (!window.confirm("Clear all saved questions from your Orientation Deck?")) return;
      state.savedDeck = [];
      state.deckPlayMode = false;
      saveJSON(STORAGE_KEYS.deck, state.savedDeck);
      el.deckCountBadge.textContent = "0";
      updateStarButton();
      renderDeckDrawer();
      showToast("Deck cleared");
    });
    el.btnExportJson.addEventListener("click", exportDeckJSON);
    el.inputImportJson.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) importDeckJSON(file);
      e.target.value = "";
    });

    // Custom Question Modal
    el.btnOpenCustom.addEventListener("click", openCustomModal);
    el.btnCloseCustom.addEventListener("click", closeCustomModal);
    el.btnCancelCustom.addEventListener("click", closeCustomModal);
    el.customModal.addEventListener("click", (e) => {
      if (e.target === el.customModal) closeCustomModal();
    });
    el.customForm.addEventListener("submit", handleCustomSubmit);

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "Escape") {
        if (!el.customModal.hidden) {
          closeCustomModal();
        } else if (el.deckDrawer.classList.contains("open")) {
          closeDeckDrawer();
        } else if (el.body.classList.contains("presenting")) {
          togglePresenterMode(false);
        }
        return;
      }

      if (typing || !el.customModal.hidden) return;

      // Let focused buttons handle Space/Enter natively without hijacking
      if (e.code === "Space" && (tag === "BUTTON" || e.target.closest?.(".choice-card"))) return;

      const key = e.key.toLowerCase();
      if (e.code === "Space" || key === "n") {
        e.preventDefault();
        nextQuestion();
      } else if (key === "z" || key === "p") {
        prevQuestion();
      } else if (key === "a" || e.key === "ArrowLeft") {
        castVote("a", 1);
      } else if (key === "b" || e.key === "ArrowRight") {
        castVote("b", 1);
      } else if (key === "r") {
        resetVotes();
      } else if (key === "s") {
        toggleSaveCurrent();
      } else if (key === "t") {
        toggleTimer();
      } else if (key === "f") {
        togglePresenterMode();
      }
    });
  }

  // ============================================================================
  // Initialize
  // ============================================================================
  function init() {
    applyTheme(state.theme);
    applySoundUI();
    renderControls();
    renderTimer();
    bindEvents();
    rebuildQueue(true);
  }

  init();
})();
