(() => {
  "use strict";

  const RECIPIENT_EMAIL = "ritik98588@gmail.com";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  /* ========================================================================
     1. Dark Mode Toggle (Overworld Day <-> Enderman Night)
     ======================================================================== */
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  const themeToggleBtn = document.getElementById("theme-toggle");

  const getStoredScheme = () => {
    try {
      const val = localStorage.getItem("color-scheme");
      return val === "light" || val === "dark" ? val : null;
    } catch {
      return null;
    }
  };

  const getRenderedScheme = () => {
    const stored = getStoredScheme();
    if (stored) return stored;
    return systemDarkQuery.matches ? "dark" : "light";
  };

  const applySchemeToMeta = (stored) => {
    if (!metaColorScheme) return;
    metaColorScheme.content = stored ?? "light dark";
  };

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = getRenderedScheme();
      const target = current === "dark" ? "light" : "dark";
      const systemScheme = systemDarkQuery.matches ? "dark" : "light";

      try {
        if (target === systemScheme) {
          localStorage.removeItem("color-scheme");
          applySchemeToMeta(null);
        } else {
          localStorage.setItem("color-scheme", target);
          applySchemeToMeta(target);
        }
      } catch {
        applySchemeToMeta(target);
      }

      if (typeof updateBeeThought === "function") updateBeeThought(true);
      spawnBurstAtElement(themeToggleBtn, 14);
    });
  }

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      applySchemeToMeta(getStoredScheme());
      if (typeof updateBeeThought === "function") updateBeeThought(true);
    }
  });

  /* ========================================================================
     2. Dynamic HUD Height, Scroll Progress & Section Highlight + Keys (1-7)
     ======================================================================== */
  const hudHeader = document.querySelector(".hud-header");
  const syncHudHeight = () => {
    if (!hudHeader) return;
    const h = Math.ceil(hudHeader.getBoundingClientRect().height + 6);
    document.documentElement.style.setProperty("--hud-height", `${h}px`);
  };
  syncHudHeight();
  if (hudHeader && "ResizeObserver" in window) {
    new ResizeObserver(syncHudHeight).observe(hudHeader);
  } else {
    window.addEventListener("resize", syncHudHeight);
  }

  const xpProgress = document.getElementById("xp-progress");
  if (xpProgress && !CSS.supports("animation-timeline", "scroll()")) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      xpProgress.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }

  const revealEls = document.querySelectorAll(".mc-reveal");
  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  }

  const sections = [...document.querySelectorAll("main > section[id]")];
  const navLinks = [...document.querySelectorAll(".hud-link, .hotbar-slot")];

  const setActiveSection = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.dataset.section === id);
    });
  };

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((sec) => sectionObs.observe(sec));
  }

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < sections.length) {
      sections[idx].scrollIntoView({ behavior: reducedMotionQuery.matches ? "auto" : "smooth" });
    }
  });

  /* ========================================================================
     3. Splash Text Rotator & Character Interaction
     ======================================================================== */
  const splashEl = document.getElementById("splash-text");
  const splashLines = [
    "9.33 CGPA!",
    "500+ DSA Solved!",
    "Backend Engineer!",
    "Enderman Night Mode!",
    "Java • Spring • GenAI!"
  ];
  let splashIdx = 0;
  if (splashEl) {
    setInterval(() => {
      splashIdx = (splashIdx + 1) % splashLines.length;
      splashEl.textContent = splashLines[splashIdx];
    }, 3200);
  }

  const xpLevelEl = document.getElementById("stage-xp-level");
  let totalXp = 0;
  const awardXp = (amount, x, y, label) => {
    totalXp += amount;
    if (xpLevelEl) {
      xpLevelEl.textContent = String(Math.floor(totalXp / 10));
    }
    if (typeof x === "number" && typeof y === "number" && !reducedMotionQuery.matches) {
      const toast = document.createElement("span");
      toast.className = "xp-toast";
      toast.textContent = label || `+${amount} XP`;
      toast.style.left = `${x}px`;
      toast.style.top = `${y}px`;
      document.body.append(toast);
      setTimeout(() => toast.remove(), 860);
    }
  };

  const characterRig = document.getElementById("character-rig");
  const actionBtn = document.getElementById("character-action-btn");
  const characterSpeechEl = document.getElementById("character-speech");
  const characterClicksEl = document.getElementById("character-clicks");
  const beeAnchor = document.getElementById("bee-anchor");
  const beeThoughtEl = document.getElementById("bee-thought");
  const floatingCompanion = document.getElementById("floating-companion");
  const oreBlocks = [...document.querySelectorAll(".ore-block[data-ore]")];

  const BEE_DAY_THOUGHTS = [
    "Bzz! Looking for flowers... or diamonds!",
    "Pollen first, Java backend second!",
    "Bzz! 9.33 CGPA smells like sweet honey!",
    "Nice box! Comfy place to sit, bzz!",
    "Is that a poppy or a Creeper?!"
  ];
  const BEE_NIGHT_THOUGHTS = [
    "BZZZ!! Don't look at the Enderman's eyes!!",
    "So dark! Where did my beehive go?!",
    "Please don't teleport near me, Enderman!",
    "Take my honey, just stop staring at me!!",
    "Bzz-tremble... obsidian everywhere!"
  ];
  let beeThoughtIdx = 0;

  const beeState = {
    mode: "home", // "home" | "flying" | "perched" | "returning"
    cycleStart: 0,
    stateUntil: performance.now() + 2000,
    x: 0,
    y: 0,
    fromX: 0,
    fromY: 0,
    toX: 0,
    toY: 0,
    flightStart: 0,
    flightDuration: 1200,
    targetPanel: null,
    offsetX: 18,
    placeholder: null,
    homeParent: beeAnchor ? beeAnchor.parentElement : null,
    nextSibling: beeAnchor ? beeAnchor.nextElementSibling : null,
    lastPollen: 0
  };

  function updateBeeThought(forceFresh = false, customMsg = null) {
    if (!beeThoughtEl) return;
    if (customMsg) {
      beeThoughtEl.textContent = customMsg;
      return;
    }
    const isDark = getRenderedScheme() === "dark";
    const pool = isDark ? BEE_NIGHT_THOUGHTS : BEE_DAY_THOUGHTS;
    if (forceFresh) beeThoughtIdx = (beeThoughtIdx + 1) % pool.length;
    beeThoughtEl.textContent = pool[beeThoughtIdx % pool.length];
  }
  updateBeeThought(false);

  const ORE_TYPES = ["diamond", "gold", "iron", "emerald"];
  const ORE_CONFIG = {
    diamond: { name: "Diamond", xp: 25, label: "+1 Diamond • +25 XP", colors: ["#22d3ee", "#67e8f9"] },
    gold: { name: "Gold", xp: 15, label: "+1 Gold • +15 XP", colors: ["#facc15", "#fde047"] },
    iron: { name: "Iron", xp: 10, label: "+1 Iron • +10 XP", colors: ["#fdba74", "#e7e5e4"] },
    emerald: { name: "Emerald", xp: 20, label: "+1 Emerald • +20 XP", colors: ["#4ade80", "#86efac"] }
  };

  // Scattered spawn slots inside stage-scene (avoiding top-left Bee corner & bottom ground)
  const ORE_SPOTS = [
    { x: "76%", y: "14%" },
    { x: "84%", y: "34%" },
    { x: "72%", y: "54%" },
    { x: "14%", y: "58%" },
    { x: "26%", y: "66%" },
    { x: "62%", y: "22%" },
    { x: "82%", y: "66%" },
    { x: "8%", y: "40%" }
  ];

  const placeOreAtRandomSpot = (btn, avoidOthers = true) => {
    const taken = new Set(
      avoidOthers
        ? oreBlocks.filter((b) => b !== btn && !b.classList.contains("is-gone")).map((b) => b.dataset.spot)
        : []
    );
    const available = ORE_SPOTS.map((s, i) => ({ s, i })).filter((item) => !taken.has(String(item.i)));
    const pick = available.length ? available[Math.floor(Math.random() * available.length)] : { s: ORE_SPOTS[0], i: 0 };
    btn.dataset.spot = String(pick.i);
    btn.style.setProperty("--ore-x", pick.s.x);
    btn.style.setProperty("--ore-y", pick.s.y);
  };

  const setOreKind = (btn, kind) => {
    btn.dataset.ore = kind;
    btn.classList.remove("ore-diamond", "ore-gold", "ore-iron", "ore-emerald");
    btn.classList.add(`ore-${kind}`);
    const cfg = ORE_CONFIG[kind];
    btn.setAttribute("aria-label", `Mine ${cfg.name} Ore`);
    btn.title = `Mine ${cfg.name} (+${cfg.xp} XP)`;
    const lbl = btn.querySelector(".ore-label");
    if (lbl) lbl.textContent = cfg.name;
  };

  oreBlocks.forEach((btn) => placeOreAtRandomSpot(btn, true));

  const oreCounts = { diamond: 0, gold: 0, iron: 0, emerald: 0 };
  let characterClicks = 0;

  const roam = {
    x: 0,
    targetX: 0,
    y: 0,
    vy: 0,
    pauseUntil: 0,
    pausedByHover: false,
    isMoving: false
  };

  let speechTimer = null;

  const triggerSwing = () => {
    if (!characterRig) return;
    characterRig.classList.remove("is-swinging");
    void characterRig.offsetWidth;
    characterRig.classList.add("is-swinging");
  };

  // Wave button: smooth hand wave + "Hi! Wassup" speech, NO jump
  const triggerCharacterWave = () => {
    if (!characterRig) return;
    characterRig.classList.remove("is-waving");
    void characterRig.offsetWidth;
    characterRig.classList.add("is-waving");

    if (characterSpeechEl) {
      characterSpeechEl.textContent = "Hi! Wassup";
      characterSpeechEl.hidden = false;
      clearTimeout(speechTimer);
      speechTimer = setTimeout(() => {
        characterSpeechEl.hidden = true;
      }, 2800);
    }

    const r = characterRig.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + 20, 12);
  };

  const triggerCharacterAction = (e) => {
    if (!characterRig) return;
    characterClicks += 1;
    if (characterClicksEl) {
      characterClicksEl.textContent = String(characterClicks);
    }
    characterRig.classList.remove("is-teleporting");
    void characterRig.offsetWidth;
    characterRig.classList.add("is-teleporting");
    triggerSwing();
    if (roam.y === 0) roam.vy = -4.2;
    const r = characterRig.getBoundingClientRect();
    const cx = e?.clientX || r.left + r.width / 2;
    const cy = e?.clientY || r.top + r.height / 2;
    spawnBurst(cx, cy, 22);
    awardXp(5, cx, cy, `Click #${characterClicks} • +5 XP`);
  };

  if (characterRig) {
    characterRig.addEventListener("click", triggerCharacterAction);
    characterRig.addEventListener("pointerenter", () => { roam.pausedByHover = true; });
    characterRig.addEventListener("pointerleave", () => { roam.pausedByHover = false; });
    characterRig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerCharacterAction();
      }
    });
  }
  if (actionBtn) {
    actionBtn.addEventListener("click", triggerCharacterWave);
  }

  oreBlocks.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const ore = btn.dataset.ore;
      const cfg = ORE_CONFIG[ore];
      if (!cfg || btn.classList.contains("is-gone")) return;

      oreCounts[ore] += 1;
      const countEl = document.getElementById(`count-${ore}`);
      if (countEl) countEl.textContent = String(oreCounts[ore]);

      // Character walks toward the mined ore and swings sword/weapon
      if (stageScene) {
        const sr = stageScene.getBoundingClientRect();
        const br = btn.getBoundingClientRect();
        const maxRange = Math.max(40, sr.width * 0.34);
        roam.targetX = Math.max(-maxRange, Math.min(maxRange, br.left + br.width / 2 - (sr.left + sr.width / 2)));
        roam.pauseUntil = performance.now() + 900;
      }

      const r = btn.getBoundingClientRect();
      const cx = e.clientX || r.left + r.width / 2;
      const cy = e.clientY || r.top + r.height / 2;
      spawnBurst(cx, cy, 28, cfg.colors);
      awardXp(cfg.xp, cx, cy, cfg.label);

      btn.classList.remove("is-mining");
      void btn.offsetWidth;
      btn.classList.add("is-mining");
      triggerSwing();

      // Disappear completely for a few seconds, then respawn at a new random spot/ore
      setTimeout(() => {
        btn.classList.add("is-gone");
      }, 150);

      const respawnDelay = 2500 + Math.random() * 1400;
      setTimeout(() => {
        const nextKind = ORE_TYPES[Math.floor(Math.random() * ORE_TYPES.length)];
        setOreKind(btn, nextKind);
        placeOreAtRandomSpot(btn, true);
        btn.classList.remove("is-gone", "is-mining");
      }, respawnDelay);
    });
  });

  const roamPanels = [...document.querySelectorAll(".hero-card, .edu-card, .skill-chest, .project-card, .por-card, .trophy-card, .contact-info-panel")];

  const promoteBeeToRoaming = () => {
    if (!beeAnchor || beeState.placeholder) return;
    const rect = beeAnchor.getBoundingClientRect();
    const ph = document.createElement("span");
    ph.style.cssText = `position:absolute;top:${beeAnchor.offsetTop}px;left:${beeAnchor.offsetLeft}px;width:${rect.width}px;height:${rect.height}px;pointer-events:none;`;
    beeState.homeParent.insertBefore(ph, beeState.nextSibling);
    beeState.placeholder = ph;
    beeState.x = rect.left;
    beeState.y = rect.top;
    document.body.appendChild(beeAnchor);
    beeAnchor.classList.add("is-roaming");
    beeAnchor.style.transform = `translate3d(${beeState.x.toFixed(1)}px, ${beeState.y.toFixed(1)}px, 0)`;
  };

  const restoreBeeHome = (now) => {
    if (!beeAnchor || !beeState.placeholder) return;
    beeAnchor.classList.remove("is-roaming");
    beeAnchor.style.transform = "";
    beeState.homeParent.insertBefore(beeAnchor, beeState.placeholder);
    beeState.placeholder.remove();
    beeState.placeholder = null;
    beeState.mode = "home";
    beeState.targetPanel = null;
    beeState.stateUntil = now + 4500;
    if (beeThoughtEl) beeThoughtEl.classList.remove("is-hidden");
    const isDark = getRenderedScheme() === "dark";
    updateBeeThought(false, isDark ? "Safe beside Ritik... bzz-tremble!" : "Back home with Ritik! Bzz!");
  };

  const pickNextBeeBox = () => {
    const vh = window.innerHeight;
    const visible = roamPanels.filter((p) => {
      if (p === beeState.targetPanel) return false;
      const r = p.getBoundingClientRect();
      return r.width > 120 && r.bottom > 85 && r.top < vh - 40;
    });
    const pool = visible.length ? visible : roamPanels.filter((p) => p !== beeState.targetPanel);
    return pool[Math.floor(Math.random() * pool.length)] || roamPanels[0];
  };

  const launchBeeToNextBox = (now) => {
    if (!beeAnchor || reducedMotionQuery.matches) return;
    if (beeState.mode === "home") {
      beeState.cycleStart = now;
      promoteBeeToRoaming();
    }
    const panel = pickNextBeeBox();
    if (!panel) return;
    const pr = panel.getBoundingClientRect();
    const bw = beeAnchor.offsetWidth || 160;
    const bh = beeAnchor.offsetHeight || 90;
    const maxOff = Math.max(12, pr.width - bw - 16);
    const offsetX = 12 + Math.random() * maxOff;
    beeState.targetPanel = panel;
    beeState.offsetX = offsetX;
    beeState.fromX = beeState.x;
    beeState.fromY = beeState.y;
    beeState.toX = Math.max(10, Math.min(window.innerWidth - bw - 10, pr.left + offsetX));
    beeState.toY = Math.max(62, Math.min(window.innerHeight - bh - 12, pr.top - bh + 22));
    beeState.flightStart = now;
    beeState.flightDuration = 1150 + Math.random() * 450;
    beeState.mode = "flying";
    if (beeThoughtEl) beeThoughtEl.classList.add("is-hidden");
  };

  const sendBeeBackHome = (now) => {
    if (!beeAnchor || !beeState.placeholder) return;
    const hr = beeState.placeholder.getBoundingClientRect();
    beeState.targetPanel = null;
    beeState.fromX = beeState.x;
    beeState.fromY = beeState.y;
    beeState.toX = hr.left;
    beeState.toY = hr.top;
    beeState.flightStart = now;
    beeState.flightDuration = 1350;
    beeState.mode = "returning";
    if (beeThoughtEl) beeThoughtEl.classList.add("is-hidden");
  };

  const swarmOverlay = document.getElementById("bee-swarm-overlay");
  const swarmLineEl = document.getElementById("bee-swarm-line");
  const SWARM_FUNNY_LINES = [
    "BRO. STOP POKING MY LITTLE BEE OR WE WILL STING YOUR CODE!!",
    "WHO CLICKED MY BABY BEE 5 TIMES?! LEAVE HIM ALONE!!",
    "STOP DISTURBING HIM! GO MINE DIAMONDS INSTEAD!!"
  ];
  let beePokeStreak = 0;
  let lastBeePokeAt = 0;
  let swarmActive = false;

  const triggerBeeSwarm = () => {
    if (!swarmOverlay || swarmActive) return;
    swarmActive = true;
    beePokeStreak = 0;
    if (swarmLineEl) {
      swarmLineEl.textContent = SWARM_FUNNY_LINES[Math.floor(Math.random() * SWARM_FUNNY_LINES.length)];
    }
    swarmOverlay.hidden = false;
    swarmOverlay.classList.remove("is-active", "is-fading");

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        swarmOverlay.classList.add("is-active");
      });
    });

    setTimeout(() => {
      swarmOverlay.classList.remove("is-active");
      swarmOverlay.classList.add("is-fading");
      setTimeout(() => {
        swarmOverlay.hidden = true;
        swarmOverlay.classList.remove("is-fading");
        swarmActive = false;
        updateBeeThought(false, "Phew... my big family scared you off!");
      }, 1850);
    }, 5500);
  };

  // Tap Bee -> awards XP, hops to another box, and triggers Black Bee Family Swarm at 5 pokes
  if (floatingCompanion && beeAnchor) {
    floatingCompanion.addEventListener("click", (e) => {
      e.stopPropagation();
      const startRect = beeAnchor.getBoundingClientRect();
      const cx = e.clientX || startRect.left + startRect.width / 2;
      const cy = e.clientY || startRect.top + startRect.height / 2;
      spawnBurst(cx, cy, 18);
      awardXp(5, cx, cy, "+5 XP");

      const clickNow = performance.now();
      beePokeStreak = clickNow - lastBeePokeAt <= 5000 ? beePokeStreak + 1 : 1;
      lastBeePokeAt = clickNow;

      if (beePokeStreak >= 5) {
        triggerBeeSwarm();
        return;
      }

      if (beePokeStreak >= 3) {
        updateBeeThought(false, `Stop poking me!! (${beePokeStreak}/5)`);
      }

      if (reducedMotionQuery.matches) {
        if (beePokeStreak < 3) updateBeeThought(true);
        return;
      }
      if (beeState.mode === "home" || beeState.mode === "perched") {
        launchBeeToNextBox(clickNow);
      }
    });
  }

  /* ========================================================================
     4. Smooth 60fps World Canvas + Cursor & Character Motion Physics
     ======================================================================== */
  const canvas = document.getElementById("world-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const vCanvas = document.getElementById("villager-canvas");
  const vCtx = vCanvas ? vCanvas.getContext("2d") : null;
  const cursorFollower = document.getElementById("cursor-follower");
  const stageScene = document.getElementById("stage-scene");
  const parallaxLayers = [...document.querySelectorAll(".parallax-layer[data-depth]")];

  const pointer = {
    targetX: window.innerWidth * 0.65,
    targetY: window.innerHeight * 0.35,
    x: window.innerWidth * 0.65,
    y: window.innerHeight * 0.35,
    active: false
  };

  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;
  let walkPhase = 0;

  const ambientEntities = [];
  const roamingVillagers = [];
  const burstParticles = [];
  const trailParticles = [];
  let lastTrailTime = 0;

  // 3D Tilt & Cursor Spotlight on cards
  const tiltPanels = [...document.querySelectorAll(".edu-card, .skill-chest, .project-card, .por-card, .trophy-card, .contact-info-panel")];
  const canHoverFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHoverFine && !reducedMotionQuery.matches) {
    tiltPanels.forEach((panel) => {
      panel.setAttribute("data-tilt", "");
      panel.addEventListener("pointermove", (e) => {
        const r = panel.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        const rx = ((0.5 - py) * 5).toFixed(2);
        const ry = ((px - 0.5) * 5).toFixed(2);
        panel.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        panel.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        panel.style.setProperty("--rx", `${rx}deg`);
        panel.style.setProperty("--ry", `${ry}deg`);
      });
      panel.addEventListener("pointerleave", () => {
        panel.style.setProperty("--rx", "0deg");
        panel.style.setProperty("--ry", "0deg");
      });
    });
  }

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas && ctx) {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (vCanvas && vCtx) {
      vCanvas.width = Math.floor(window.innerWidth * dpr);
      vCanvas.height = Math.floor(window.innerHeight * dpr);
      vCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };

  const VILLAGER_THOUGHTS = [
    {
      day: ["Hrmm! Welcome, Guest!", "Hello Guest! Explore Ritik's Village!", "Welcome traveler! Enjoy RITIKCRAFT!"],
      night: ["Sshh... welcome to the End, Guest!", "Watch your eyes, traveler!"]
    },
    {
      day: ["9.33 CGPA? Enchanted wisdom!", "500+ DSA quests cleared, hrmm!", "Check the Village Levels in Education!"],
      night: ["Reading Enderman runes in the dark...", "Purpur & Spring Boot magic!"]
    },
    {
      day: ["Try mining Diamond & Gold above!", "ForensiVault has 40+ REST APIs!", "Max Diamond armor, hrmm!"],
      night: ["Forging obsidian blades tonight...", "Ores glow bright in the void!"]
    },
    {
      day: ["Watch the Bee sit on boxes!", "Click Wave to say Hi! Wassup", "Send a mail in Book & Quill!"],
      night: ["Why is the Bee so scared?!", "Teleporting... *woosh*!"]
    }
  ];
  let nextVillagerThoughtAt = performance.now() + 900;
  let lastSpeakerIdx = -1;

  const initAmbientEntities = () => {
    ambientEntities.length = 0;
    const count = Math.min(34, Math.max(16, Math.floor(window.innerWidth / 45)));
    for (let i = 0; i < count; i++) {
      ambientEntities.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.15 - Math.random() * 0.35,
        size: 5 + Math.floor(Math.random() * 6),
        phase: Math.random() * Math.PI * 2,
        kind: i % 4 === 0 ? "mob" : "orb"
      });
    }

    roamingVillagers.length = 0;
    const villagerCount = window.innerWidth < 600 ? 2 : 4;
    for (let i = 0; i < villagerCount; i++) {
      roamingVillagers.push({
        role: i,
        x: Math.random() * window.innerWidth,
        targetX: Math.random() * window.innerWidth,
        yOffset: 0,
        vy: 0,
        speed: 0.55 + Math.random() * 0.45,
        pauseUntil: performance.now() + Math.random() * 1500,
        phase: Math.random() * Math.PI * 2,
        dir: 1,
        thought: "",
        thoughtUntil: 0
      });
    }
  };

  function spawnBurst(x, y, count = 14, customColors = null) {
    if (reducedMotionQuery.matches) return;
    const isDark = getRenderedScheme() === "dark";
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.4 + Math.random() * 3.4;
      burstParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: 4 + Math.floor(Math.random() * 5),
        life: 1,
        color: customColors
          ? customColors[i % customColors.length]
          : isDark
            ? i % 2 === 0 ? "#e879f9" : "#a855f7"
            : i % 2 === 0 ? "#4ade80" : "#facc15"
      });
    }
  }

  function spawnBurstAtElement(el, count = 16) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, count);
  }

  if (canvas && ctx) {
    resizeCanvas();
    initAmbientEntities();
    window.addEventListener("resize", () => {
      resizeCanvas();
      initAmbientEntities();
    });
  }

  document.addEventListener("pointermove", (e) => {
    pointer.targetX = e.clientX;
    pointer.targetY = e.clientY;
    pointer.active = true;

    const interactive = e.target.closest("a, button, input, textarea, [role='button']");
    if (cursorFollower) {
      cursorFollower.classList.toggle("is-hovering", Boolean(interactive));
    }

    // Enderman eye-stare check in Night mode
    if (characterRig && getRenderedScheme() === "dark" && !reducedMotionQuery.matches) {
      const head = document.getElementById("night-head");
      if (head) {
        const r = head.getBoundingClientRect();
        const dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        characterRig.classList.toggle("is-staring", dist < 115);
      }
    } else if (characterRig) {
      characterRig.classList.remove("is-staring");
    }

    // Smooth cursor sparkle trail
    const now = performance.now();
    if (!reducedMotionQuery.matches && now - lastTrailTime > 26 && trailParticles.length < 48) {
      lastTrailTime = now;
      const isDark = getRenderedScheme() === "dark";
      trailParticles.push({
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        vy: isDark ? -0.55 : 0.35,
        size: 3 + Math.floor(Math.random() * 4),
        life: 0.9,
        color: isDark ? "#e879f9" : "#4ade80"
      });
    }
  }, { passive: true });

  document.addEventListener("pointerdown", (e) => {
    pointer.targetX = e.clientX;
    pointer.targetY = e.clientY;
    pointer.active = true;
    if (cursorFollower) cursorFollower.classList.add("is-clicking");
    spawnBurst(e.clientX, e.clientY, 12);
    if (stageScene && stageScene.contains(e.target)) {
      triggerSwing();
    }
  }, { passive: true });

  document.addEventListener("pointerup", () => {
    if (cursorFollower) cursorFollower.classList.remove("is-clicking");
  }, { passive: true });

  window.addEventListener("scroll", () => {
    const dy = window.scrollY - lastScrollY;
    scrollVelocity = Math.max(-35, Math.min(35, scrollVelocity + dy * 0.25));
    lastScrollY = window.scrollY;
  }, { passive: true });

  const renderFrame = (time) => {
    const isDark = getRenderedScheme() === "dark";
    const reduced = reducedMotionQuery.matches;

    // Smooth spring-lerped cursor & character tracking
    const lerp = reduced ? 1 : 0.14;
    pointer.x += (pointer.targetX - pointer.x) * lerp;
    pointer.y += (pointer.targetY - pointer.y) * lerp;

    if (pointer.active && cursorFollower) {
      document.documentElement.style.setProperty("--cursor-x", `${pointer.x.toFixed(1)}px`);
      document.documentElement.style.setProperty("--cursor-y", `${pointer.y.toFixed(1)}px`);
    }

    // Character look vector relative to stage center
    if (stageScene && !reduced) {
      const rect = stageScene.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (pointer.x - cx) / Math.max(240, rect.width)));
      const dy = Math.max(-1, Math.min(1, (pointer.y - cy) / Math.max(200, rect.height)));

      document.documentElement.style.setProperty("--look-x", dx.toFixed(3));
      document.documentElement.style.setProperty("--look-y", dy.toFixed(3));

      parallaxLayers.forEach((layer) => {
        const depth = Number(layer.dataset.depth || 10);
        const tx = (-dx * depth).toFixed(1);
        const ty = (-dy * depth * 0.6).toFixed(1);
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });
    }

    // Villager-style roaming AI for the main character inside the stage
    if (stageScene && !reduced) {
      const rect = stageScene.getBoundingClientRect();
      const maxRange = Math.max(36, rect.width * 0.32);

      if (!roam.pausedByHover) {
        const distToTarget = roam.targetX - roam.x;
        if (Math.abs(distToTarget) > 2) {
          roam.isMoving = true;
          const step = Math.sign(distToTarget) * Math.min(Math.abs(distToTarget), 1.35);
          roam.x += step;
          if (Math.random() < 0.004 && roam.y === 0) {
            roam.vy = -3.2; // playful villager hop
          }
        } else {
          roam.isMoving = false;
          if (time > roam.pauseUntil) {
            roam.targetX = (Math.random() * 2 - 1) * maxRange;
            roam.pauseUntil = time + 1400 + Math.random() * 2000;
          }
        }
      } else {
        roam.isMoving = false;
      }

      if (roam.y < 0 || roam.vy < 0) {
        roam.y += roam.vy;
        roam.vy += 0.28;
        if (roam.y >= 0) {
          roam.y = 0;
          roam.vy = 0;
        }
      }

      document.documentElement.style.setProperty("--roam-x", `${roam.x.toFixed(1)}px`);
      document.documentElement.style.setProperty("--roam-y", `${roam.y.toFixed(1)}px`);
    }

    // Smooth walk / idle swing driven by scroll velocity + villager roaming
    scrollVelocity *= 0.88;
    if (!reduced) {
      const roamBoost = roam.isMoving ? 14 : 0;
      walkPhase += 0.045 + Math.abs(scrollVelocity) * 0.015 + (roam.isMoving ? 0.075 : 0);
      const swing = Math.sin(walkPhase) * (4 + roamBoost + Math.min(22, Math.abs(scrollVelocity) * 1.4));
      const bob = Math.abs(Math.cos(walkPhase)) * -(Math.min(10, Math.abs(scrollVelocity) * 0.5) + (roam.isMoving ? 3.5 : 0));
      document.documentElement.style.setProperty("--arm-swing", `${swing.toFixed(2)}deg`);
      document.documentElement.style.setProperty("--walk-bob", `${bob.toFixed(2)}px`);
    }

    // Autonomous Bee Cycle: hops and sits on boxes expressing thoughts, returns to character after ~20s
    if (beeAnchor && !reduced) {
      const bw = beeAnchor.offsetWidth || 160;
      const bh = beeAnchor.offsetHeight || 90;

      if (beeState.mode === "home") {
        if (time >= beeState.stateUntil) {
          launchBeeToNextBox(time);
        }
      } else if (beeState.mode === "flying") {
        if (beeState.targetPanel) {
          const pr = beeState.targetPanel.getBoundingClientRect();
          beeState.toX = Math.max(10, Math.min(window.innerWidth - bw - 10, pr.left + beeState.offsetX));
          beeState.toY = Math.max(62, Math.min(window.innerHeight - bh - 12, pr.top - bh + 22));
        }
        const progress = Math.min(1, (time - beeState.flightStart) / beeState.flightDuration);
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * progress);
        const arcY = -Math.sin(progress * Math.PI) * 42;
        beeState.x = beeState.fromX + (beeState.toX - beeState.fromX) * ease;
        beeState.y = beeState.fromY + (beeState.toY - beeState.fromY) * ease + arcY;
        beeAnchor.style.transform = `translate3d(${beeState.x.toFixed(1)}px, ${beeState.y.toFixed(1)}px, 0)`;

        if (time - beeState.lastPollen > 75 && trailParticles.length < 70) {
          beeState.lastPollen = time;
          trailParticles.push({
            x: beeState.x + 20,
            y: beeState.y + 42,
            vy: 0.3,
            size: 4,
            life: 0.9,
            color: isDark ? "#e879f9" : "#facc15"
          });
        }

        if (progress >= 1) {
          beeState.mode = "perched";
          beeState.stateUntil = time + 2800 + Math.random() * 900;
          if (beeThoughtEl) beeThoughtEl.classList.remove("is-hidden");
          updateBeeThought(true);
        }
      } else if (beeState.mode === "perched") {
        if (beeState.targetPanel) {
          const pr = beeState.targetPanel.getBoundingClientRect();
          beeState.x = Math.max(10, Math.min(window.innerWidth - bw - 10, pr.left + beeState.offsetX));
          beeState.y = Math.max(62, Math.min(window.innerHeight - bh - 12, pr.top - bh + 22));
          beeAnchor.style.transform = `translate3d(${beeState.x.toFixed(1)}px, ${beeState.y.toFixed(1)}px, 0)`;
        }
        if (time >= beeState.stateUntil) {
          if (time - beeState.cycleStart >= 20000) {
            sendBeeBackHome(time);
          } else {
            launchBeeToNextBox(time);
          }
        }
      } else if (beeState.mode === "returning") {
        if (beeState.placeholder) {
          const hr = beeState.placeholder.getBoundingClientRect();
          beeState.toX = hr.left;
          beeState.toY = hr.top;
        }
        const progress = Math.min(1, (time - beeState.flightStart) / beeState.flightDuration);
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * progress);
        const arcY = -Math.sin(progress * Math.PI) * 36;
        beeState.x = beeState.fromX + (beeState.toX - beeState.fromX) * ease;
        beeState.y = beeState.fromY + (beeState.toY - beeState.fromY) * ease + arcY;
        beeAnchor.style.transform = `translate3d(${beeState.x.toFixed(1)}px, ${beeState.y.toFixed(1)}px, 0)`;

        if (progress >= 1) {
          restoreBeeHome(time);
        }
      }
    }

    // Draw smooth pixel ambient world on Canvas
    if (ctx && canvas) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (!reduced) {
        for (const ent of ambientEntities) {
          ent.phase += 0.025;
          ent.x += ent.vx + Math.sin(ent.phase) * 0.15;
          ent.y += ent.vy - scrollVelocity * 0.08;

          // Subtle cursor attraction / repulsion around pointer
          if (pointer.active) {
            const pdx = pointer.x - ent.x;
            const pdy = pointer.y - ent.y;
            const distSq = pdx * pdx + pdy * pdy;
            if (distSq < 22000 && distSq > 100) {
              const force = isDark ? -0.0028 : 0.0018; // Enderman particles scatter, Overworld XP orbs attract!
              ent.x += pdx * force;
              ent.y += pdy * force;
            }
          }

          if (ent.y < -20) ent.y = h + 20;
          if (ent.y > h + 20) ent.y = -20;
          if (ent.x < -20) ent.x = w + 20;
          if (ent.x > w + 20) ent.x = -20;

          if (ent.kind === "mob") {
            // Tiny floating pixel buddy (Allay / Endermite silhouette)
            ctx.fillStyle = isDark ? "rgba(168, 85, 247, 0.35)" : "rgba(56, 189, 248, 0.38)";
            ctx.fillRect(Math.round(ent.x), Math.round(ent.y), ent.size + 4, ent.size + 4);
            ctx.fillStyle = isDark ? "#f5d0fe" : "#ffffff";
            ctx.fillRect(Math.round(ent.x + 2), Math.round(ent.y + 3), 2, 2);
            ctx.fillRect(Math.round(ent.x + ent.size), Math.round(ent.y + 3), 2, 2);
          } else {
            // XP orb (Day) or Ender particle (Night)
            const pulse = 0.45 + 0.35 * Math.sin(time * 0.003 + ent.phase);
            ctx.fillStyle = isDark
              ? `rgba(232, 121, 249, ${pulse.toFixed(2)})`
              : `rgba(132, 204, 22, ${pulse.toFixed(2)})`;
            ctx.fillRect(Math.round(ent.x), Math.round(ent.y), ent.size, ent.size);
          }
        }

        // Cursor sparkle trail
        for (let i = trailParticles.length - 1; i >= 0; i--) {
          const t = trailParticles[i];
          t.y += t.vy;
          t.life -= 0.038;
          if (t.life <= 0) {
            trailParticles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = t.life * 0.75;
          ctx.fillStyle = t.color;
          ctx.fillRect(Math.round(t.x), Math.round(t.y), t.size, t.size);
          ctx.globalAlpha = 1;
        }

        // Draw roaming Villagers & timed thoughts on foreground villager-canvas (always visible above cards & hotbar)
        if (vCtx && vCanvas) {
          vCtx.clearRect(0, 0, w, h);

          if (roamingVillagers.length && time >= nextVillagerThoughtAt) {
            lastSpeakerIdx = (lastSpeakerIdx + 1) % roamingVillagers.length;
            const speaker = roamingVillagers[lastSpeakerIdx];
            const profile = VILLAGER_THOUGHTS[speaker.role % VILLAGER_THOUGHTS.length];
            const pool = isDark ? profile.night : profile.day;
            speaker.thought = pool[Math.floor(Math.random() * pool.length)];
            speaker.thoughtUntil = time + 3100;
            nextVillagerThoughtAt = time + 3900 + Math.random() * 1800;
          }

          const groundY = h - 62;
          for (const v of roamingVillagers) {
            const dist = v.targetX - v.x;
            if (Math.abs(dist) > 3) {
              v.dir = Math.sign(dist);
              v.x += v.dir * v.speed;
              v.phase += 0.14;
              if (Math.random() < 0.005 && v.yOffset === 0) v.vy = -4.5;
            } else if (time > v.pauseUntil) {
              v.targetX = 40 + Math.random() * Math.max(140, w - 80);
              v.pauseUntil = time + 1200 + Math.random() * 2200;
            }

            if (v.yOffset < 0 || v.vy < 0) {
              v.yOffset += v.vy;
              v.vy += 0.28;
              if (v.yOffset >= 0) {
                v.yOffset = 0;
                v.vy = 0;
              }
            }

            if (pointer.active) {
              const dxp = v.x - pointer.x;
              const dyp = groundY - pointer.y;
              if (Math.hypot(dxp, dyp) < 85 && v.yOffset === 0) {
                v.vy = -4.8;
                v.targetX = Math.max(40, Math.min(w - 40, v.x + (dxp >= 0 ? 130 : -130)));
              }
            }

            const vx = Math.round(v.x);
            const legSwing = Math.round(Math.sin(v.phase) * 4);
            const vy = Math.round(groundY + v.yOffset - Math.abs(Math.sin(v.phase)) * 3);
            vCtx.globalAlpha = 0.96;
            if (isDark) {
              // Tall Enderman (approx 24x72)
              vCtx.fillStyle = "#0e0b16";
              vCtx.fillRect(vx - 10, vy - 56, 20, 20);
              vCtx.fillRect(vx - 8, vy - 36, 16, 24);
              vCtx.fillRect(vx - 12, vy - 36, 4, 28);
              vCtx.fillRect(vx + 8, vy - 36, 4, 28);
              vCtx.fillRect(vx - 6, vy - 12 + legSwing, 4, 24);
              vCtx.fillRect(vx + 2, vy - 12 - legSwing, 4, 24);
              vCtx.fillStyle = "#e879f9";
              vCtx.fillRect(vx + (v.dir > 0 ? 1 : -8), vy - 48, 7, 3);
            } else {
              // Full-scale Pixel Minecraft Villager (approx 28x64)
              vCtx.fillStyle = "#d6a57a";
              vCtx.fillRect(vx - 10, vy - 54, 20, 22);
              vCtx.fillStyle = "#451a03";
              vCtx.fillRect(vx - 8, vy - 47, 16, 3);
              vCtx.fillStyle = "#ffffff";
              vCtx.fillRect(vx - 7, vy - 44, 5, 4);
              vCtx.fillRect(vx + 2, vy - 44, 5, 4);
              vCtx.fillStyle = "#15803d";
              vCtx.fillRect(vx - 5, vy - 44, 3, 4);
              vCtx.fillRect(vx + 3, vy - 44, 3, 4);
              vCtx.fillStyle = "#b47d54";
              vCtx.fillRect(vx + (v.dir > 0 ? 2 : -8), vy - 40, 6, 9);
              vCtx.fillStyle = "#78350f";
              vCtx.fillRect(vx - 12, vy - 32, 24, 26);
              vCtx.fillStyle = "#16a34a";
              vCtx.fillRect(vx - 5, vy - 32, 10, 26);
              vCtx.fillStyle = "#92400e";
              vCtx.fillRect(vx - 14, vy - 24, 28, 9);
              vCtx.fillStyle = "#292524";
              vCtx.fillRect(vx - 9, vy - 6 + legSwing, 7, 14);
              vCtx.fillRect(vx + 2, vy - 6 - legSwing, 7, 14);
            }
            vCtx.globalAlpha = 1;

            if (v.thought && time < v.thoughtUntil) {
              vCtx.font = 'bold 11px "Silkscreen", monospace';
              const padX = 8;
              const textW = vCtx.measureText(v.thought).width;
              const boxW = Math.min(w - 20, textW + padX * 2);
              const boxH = 24;
              const boxX = Math.round(Math.max(10, Math.min(w - boxW - 10, vx - boxW / 2)));
              const boxY = Math.round(vy - 88);

              vCtx.fillStyle = isDark ? "rgba(24, 10, 38, 0.96)" : "rgba(255, 253, 240, 0.97)";
              vCtx.fillRect(boxX, boxY, boxW, boxH);
              vCtx.strokeStyle = isDark ? "#e879f9" : "#27272a";
              vCtx.lineWidth = 2;
              vCtx.strokeRect(boxX, boxY, boxW, boxH);

              vCtx.fillStyle = isDark ? "#fae8ff" : "#18181b";
              vCtx.textBaseline = "middle";
              vCtx.fillText(v.thought, boxX + padX, boxY + boxH / 2 + 1, boxW - padX * 2);
            } else if (v.thought && time >= v.thoughtUntil) {
              v.thought = "";
            }
          }
        }

        // Click / teleport pixel bursts
        for (let i = burstParticles.length - 1; i >= 0; i--) {
          const p = burstParticles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08;
          p.life -= 0.025;
          if (p.life <= 0) {
            burstParticles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
          ctx.globalAlpha = 1;
        }
      }
    }

    if (!reduced) {
      requestAnimationFrame(renderFrame);
    }
  };

  if (!reducedMotionQuery.matches) {
    requestAnimationFrame(renderFrame);
  }

  /* ========================================================================
     5. Copy Email Buttons
     ======================================================================== */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy || RECIPIENT_EMAIL;
      const original = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied!";
      } catch {
        btn.textContent = value;
      }
      setTimeout(() => {
        btn.innerHTML = original;
      }, 2000);
    });
  });

  /* ========================================================================
     6. Dialog Invoker & Light-Dismiss Fallbacks
     ======================================================================== */
  const contactDialog = document.getElementById("contact-dialog");

  if (contactDialog) {
    if (!("commandForElement" in HTMLButtonElement.prototype)) {
      document.querySelectorAll('[command="show-modal"][commandfor]').forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = document.getElementById(btn.getAttribute("commandfor"));
          if (target && typeof target.showModal === "function") {
            target.showModal();
          }
        });
      });
    }

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      contactDialog.addEventListener("pointerdown", (e) => {
        pressedOutside = outside(e, contactDialog);
      });
      contactDialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, contactDialog)) {
          contactDialog.close();
        }
      });
    }

    contactDialog.addEventListener("close", () => {
      contactDialog.returnValue = "";
    });
  }

  /* ========================================================================
     7. Accessible Form Validation & Mail/Message Sending
     ======================================================================== */
  // Polite live region for screen-reader error announcements
  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) =>
      n.replaceWith(`${n.getAttribute("aria-label")}: `)
    );
    return copy.textContent.replace(/\s+/g, " ").trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const syncFieldAria = (el, announce = false, forceCheck = false) => {
    if (!el.matches?.("input, textarea")) return;
    let isInvalid = false;

    if (supportsUserInvalid && !forceCheck) {
      isInvalid = el.matches(":user-invalid");
      if (!isInvalid) el.classList.remove("user-invalid-fallback");
    } else {
      const state = dirtyState.get(el);
      if (forceCheck || (state && state.hasBlurred && state.hasInteracted)) {
        isInvalid = !el.validity.valid;
        el.classList.toggle("user-invalid-fallback", isInvalid);
        el.classList.toggle("user-valid-fallback", !isInvalid);
      }
    }

    if (isInvalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  document.querySelectorAll("form input, form textarea").forEach((el) => {
    el.setAttribute("aria-invalid", "false");
  });

  document.addEventListener(
    "blur",
    (e) => {
      const el = e.target;
      if (!el.matches?.("input, textarea")) return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(el, state);
      }
      syncFieldAria(el, true);
    },
    true
  );

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.matches?.("input, textarea")) return;
    if (!supportsUserInvalid) {
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
    }
    if (el.hasAttribute("aria-invalid")) {
      syncFieldAria(el, false);
    }
  });

  const buildMailtoHref = (name, email, subject, message) => {
    const body = `From: ${name} (${email})\n\n${message}`;
    return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const wireContactForm = (formEl, statusEl) => {
    if (!formEl || !statusEl) return;

    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();

      const fields = [...formEl.querySelectorAll("input, textarea")];
      let firstInvalid = null;

      fields.forEach((field) => {
        if (!field.validity.valid) {
          if (!firstInvalid) firstInvalid = field;
          if (!supportsUserInvalid) {
            dirtyState.set(field, { hasInteracted: true, hasBlurred: true });
          }
          announced.add(field);
          syncFieldAria(field, false, true);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        statusEl.textContent = "Please fix the highlighted fields above.";
        return;
      }

      const data = new FormData(formEl);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const subject = String(data.get("subject") || "Portfolio Contact").trim();
      const message = String(data.get("message") || "").trim();

      const submitBtn = formEl.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      statusEl.textContent = "Sending message...";

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            _subject: `[RITIKCRAFT Portfolio] ${subject}`,
            message
          })
        });

        if (!res.ok) throw new Error("Network response was not ok");

        statusEl.textContent = "Message sent! Ritik will reply to your email soon.";
        spawnBurstAtElement(submitBtn || formEl, 20);
        formEl.reset();
        fields.forEach((f) => {
          dirtyState.delete(f);
          f.classList.remove("user-invalid-fallback", "user-valid-fallback");
          f.setAttribute("aria-invalid", "false");
          linkError(f, false);
        });
      } catch {
        statusEl.textContent = "Opening your email app to send directly to ritik98588@gmail.com...";
        window.location.href = buildMailtoHref(name, email, subject, message);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  };

  wireContactForm(
    document.getElementById("contact-form"),
    document.getElementById("form-status")
  );
  wireContactForm(
    document.getElementById("modal-contact-form"),
    document.getElementById("modal-form-status")
  );

  const mailComposeBtn = document.getElementById("send-via-mail-btn");
  if (mailComposeBtn) {
    mailComposeBtn.addEventListener("click", () => {
      const name = document.getElementById("sender-name")?.value.trim() || "Visitor";
      const email = document.getElementById("sender-email")?.value.trim() || "";
      const subject = document.getElementById("sender-subject")?.value.trim() || "Portfolio Inquiry";
      const message = document.getElementById("sender-message")?.value.trim() || "";
      window.location.href = buildMailtoHref(name, email, subject, message);
    });
  }
})();
