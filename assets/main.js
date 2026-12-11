// KinoGlow Website — Natural Scroll-Opening MacBook Pro + Interactive Preview + 6-Language Switcher
(() => {
  // 1. Mobile nav toggle
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const navLinks = document.querySelector("[data-nav-links]");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const expanded = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!expanded));
      navLinks.classList.toggle("open");
    });
  }

  // 2. 6-Language Globe Switcher (EN, NL, DE, FR, ES, IT — zero cookies/localStorage)
  const dict = window.KINOGLOW_I18N || {};
  const supported = Object.keys(dict);
  const langBtn = document.querySelector("[data-lang-btn]");
  const langMenu = document.querySelector("[data-lang-menu]");
  const langCodeEl = document.querySelector("[data-lang-code]");
  const langOptions = document.querySelectorAll("[data-lang-choice]");

  const detectInitialLang = () => {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get("lang") || "").toLowerCase().slice(0, 2);
    if (supported.includes(fromQuery)) return fromQuery;
    const navLang = (navigator.language || "en").toLowerCase().slice(0, 2);
    if (supported.includes(navLang)) return navLang;
    return "en";
  };

  const applyLanguage = (lang, updateURL = false) => {
    const t = dict[lang] || dict.en;
    if (!t) return;
    document.documentElement.lang = lang;
    if (langCodeEl) langCodeEl.textContent = t.code || lang.toUpperCase();

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (t[key]) el.textContent = t[key];
    });

    langOptions.forEach((opt) => {
      opt.classList.toggle("active", opt.dataset.langChoice === lang);
    });

    // Preserve ?lang= across internal navigation links without using cookies/localStorage
    document.querySelectorAll('a[href^="/"]').forEach((a) => {
      const raw = a.getAttribute("href");
      if (!raw || raw.startsWith("/assets/") || raw.startsWith("/.well-known/")) return;
      const url = new URL(raw, window.location.origin);
      if (lang === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", lang);
      a.setAttribute("href", url.pathname + url.search + url.hash);
    });

    if (updateURL && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      if (lang === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    }
  };

  if (supported.length) {
    applyLanguage(detectInitialLang(), false);
  }

  if (langBtn && langMenu) {
    const closeMenu = () => {
      langMenu.classList.remove("open");
      langBtn.setAttribute("aria-expanded", "false");
    };

    langBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = langMenu.classList.toggle("open");
      langBtn.setAttribute("aria-expanded", String(open));
    });

    langOptions.forEach((opt) => {
      opt.addEventListener("click", () => {
        applyLanguage(opt.dataset.langChoice, true);
        closeMenu();
      });
    });

    document.addEventListener("click", (e) => {
      if (!langMenu.contains(e.target) && !langBtn.contains(e.target)) closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // 3. Cinema OLED Television Boot Splash + Chime Audio + Reveal into Interactive App
  const tvStage = document.querySelector("[data-tv-stage]");
  const tvScreen = document.querySelector("[data-tv-screen]");
  const tvBoot = document.querySelector("[data-tv-boot]");
  const tvLed = document.querySelector("[data-tv-led]");
  const tvReplayBtn = document.querySelector("[data-tv-replay]");
  const tvSoundBtn = document.querySelector("[data-tv-sound]");
  const tvSoundIcon = document.querySelector("[data-tv-sound-icon]");
  const tvSoundLabel = document.querySelector("[data-tv-sound-label]");

  if (tvStage && tvScreen && tvBoot) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bootAudio = new Audio("/assets/kinoglow_boot_chime.m4a");
    const revealAudio = new Audio("/assets/kinoglow_reveal_chime.m4a");
    bootAudio.volume = 0.48;
    revealAudio.volume = 0.42;
    bootAudio.preload = "auto";
    revealAudio.preload = "auto";

    let soundEnabled = true;
    let bootTimers = [];
    let hasAutoBooted = false;

    const clearBootTimers = () => {
      bootTimers.forEach((id) => clearTimeout(id));
      bootTimers = [];
    };

    const updateSoundUI = (blockedByAutoplay = false) => {
      if (!tvSoundBtn) return;
      tvSoundBtn.setAttribute("aria-pressed", String(soundEnabled));
      tvSoundBtn.classList.toggle("pulse-sound", blockedByAutoplay && soundEnabled);
      if (tvSoundIcon) tvSoundIcon.textContent = soundEnabled ? "🔊" : "🔇";
      if (tvSoundLabel) {
        const lang = document.documentElement.lang || "en";
        const t = dict[lang] || dict.en || {};
        if (blockedByAutoplay && soundEnabled) {
          tvSoundLabel.textContent = t["tv.enable_sound"] || "Play with Sound";
        } else {
          tvSoundLabel.textContent = soundEnabled ? (t["tv.sound_on"] || "Sound On") : (t["tv.sound_off"] || "Sound Off");
        }
      }
    };

    const tryPlayAudio = (audioEl, isBoot) => {
      if (!soundEnabled) return;
      try {
        audioEl.currentTime = 0;
        const p = audioEl.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            if (isBoot) updateSoundUI(true);
          });
        }
      } catch {
        if (isBoot) updateSoundUI(true);
      }
    };

    const runTVBootSequence = (fromUserGesture = false) => {
      clearBootTimers();
      if (prefersReduced) {
        if (tvLed) tvLed.classList.add("on");
        tvScreen.classList.add("is-ready");
        return;
      }

      tvScreen.classList.remove("is-ready");
      tvBoot.classList.remove("boot-active", "boot-ignited", "boot-wordmark");
      if (tvLed) tvLed.classList.remove("on");
      if (fromUserGesture) updateSoundUI(false);

      void tvBoot.offsetWidth;

      bootTimers.push(setTimeout(() => {
        if (tvLed) tvLed.classList.add("on");
        tvBoot.classList.add("boot-active");
      }, 90));

      bootTimers.push(setTimeout(() => {
        tvBoot.classList.add("boot-ignited");
        tryPlayAudio(bootAudio, true);
      }, 520));

      bootTimers.push(setTimeout(() => {
        tvBoot.classList.add("boot-wordmark");
      }, 760));

      bootTimers.push(setTimeout(() => {
        tryPlayAudio(revealAudio, false);
        tvScreen.classList.add("is-ready");
      }, 2250));
    };

    if ("IntersectionObserver" in window && !prefersReduced) {
      const tvObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasAutoBooted) {
              hasAutoBooted = true;
              runTVBootSequence(false);
              tvObserver.unobserve(tvStage);
            }
          });
        },
        { threshold: 0.08 }
      );
      tvObserver.observe(tvStage);
    } else {
      hasAutoBooted = true;
      runTVBootSequence(false);
    }

    if (tvReplayBtn) {
      tvReplayBtn.addEventListener("click", () => {
        hasAutoBooted = true;
        runTVBootSequence(true);
      });
    }

    if (tvSoundBtn) {
      tvSoundBtn.addEventListener("click", () => {
        if (tvSoundBtn.classList.contains("pulse-sound")) {
          soundEnabled = true;
          updateSoundUI(false);
          runTVBootSequence(true);
          return;
        }
        soundEnabled = !soundEnabled;
        if (!soundEnabled) {
          bootAudio.pause();
          revealAudio.pause();
        }
        updateSoundUI(false);
      });
    }
  }

  // 4. Interactive KinoGlow Sidebar Tabs
  const tabs = document.querySelectorAll("[data-app-tab]");
  const panels = document.querySelectorAll("[data-app-panel]");
  const activateTab = (name) => {
    tabs.forEach((t) => t.classList.toggle("active", t.dataset.appTab === name));
    panels.forEach((p) => p.classList.toggle("active", p.dataset.appPanel === name));
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.appTab));
  });

  // 5. Interactive Channel Switcher + Play/Pause + 2x2 Multi-Screen
  const stageEl = document.querySelector("[data-cinema-canvas]");
  const chTitle = document.querySelector("[data-ch-title]");
  const chDesc = document.querySelector("[data-ch-desc]");
  const chQuality = document.querySelector("[data-ch-quality]");
  const chProgress = document.querySelector("[data-ch-progress]");
  const channelBtns = document.querySelectorAll("[data-channel-btn]");
  const playBtn = document.querySelector("[data-play-toggle]");
  const quadBtn = document.querySelector("[data-quad-toggle]");

  let isPlaying = true;
  let progressPct = 62;
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? "❚❚" : "▶";
      playBtn.setAttribute("aria-label", isPlaying ? "Pause preview" : "Play preview");
    });
  }

  // Gentle live progress ticker inside the MacBook preview player
  if (chProgress && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      if (!isPlaying) return;
      progressPct = progressPct >= 96 ? 12 : progressPct + 0.35;
      chProgress.style.width = `${progressPct.toFixed(1)}%`;
    }, 900);
  }

  if (quadBtn && stageEl) {
    quadBtn.addEventListener("click", () => {
      const active = stageEl.classList.toggle("quad-mode");
      quadBtn.classList.toggle("active", active);
      activateTab("live");
    });
  }

  channelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      channelBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (stageEl) stageEl.classList.remove("quad-mode");
      if (quadBtn) quadBtn.classList.remove("active");
      if (chTitle) chTitle.textContent = btn.dataset.title || "";
      if (chDesc) chDesc.textContent = btn.dataset.desc || "";
      if (chQuality) chQuality.textContent = btn.dataset.quality || "4K HDR";
      progressPct = parseFloat(btn.dataset.progress || "58") || 58;
      if (chProgress) chProgress.style.width = `${progressPct}%`;
    });
  });

  document.querySelectorAll("[data-play-item]").forEach((el) => {
    el.addEventListener("click", () => {
      activateTab("live");
      if (stageEl) stageEl.classList.remove("quad-mode");
      if (quadBtn) quadBtn.classList.remove("active");
      if (chTitle) chTitle.textContent = el.dataset.playItem || "";
      if (chDesc) chDesc.textContent = el.dataset.playSub || "Playing in 4K HDR with surround sound.";
      if (chQuality) chQuality.textContent = el.dataset.playQuality || "4K HDR";
      progressPct = 38;
      if (chProgress) chProgress.style.width = "38%";
    });
  });

  // 6. Interactive KinoGlow Color Theme Switcher
  const themeButtons = document.querySelectorAll("[data-theme-btn]");
  const tvThemeStage = document.querySelector("[data-tv-stage]");
  const badgeEl = document.querySelector("[data-theme-name]");
  if (themeButtons.length && tvThemeStage) {
    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        themeButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        tvThemeStage.style.setProperty("--accent-1", btn.dataset.c1);
        tvThemeStage.style.setProperty("--accent-2", btn.dataset.c2);
        if (badgeEl && btn.dataset.label) badgeEl.textContent = btn.dataset.label;
      });
    });
  }

  // 7. Auto-detected International Currency Display (Apple App Store equalized tiers)
  const currencyBtns = document.querySelectorAll("[data-currency-btn]");
  const priceEls = document.querySelectorAll("[data-price-key]");
  const CURRENCIES = {
    USD: { monthly: "$2.49", yearly: "$19.99", lifetime: "$29.99" },
    EUR: { monthly: "€2.49", yearly: "€19.99", lifetime: "€29.99" },
    GBP: { monthly: "£1.99", yearly: "£17.99", lifetime: "£24.99" },
  };

  const detectCurrency = () => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const nav = (navigator.language || "").toUpperCase();
      if (tz === "Europe/London" || nav.endsWith("-GB")) return "GBP";
      if (tz.startsWith("Europe/") || ["NL", "DE", "FR", "ES", "IT"].some((c) => nav.startsWith(c))) return "EUR";
      return "USD";
    } catch {
      return "USD";
    }
  };

  const applyCurrency = (code, animate = false) => {
    const map = CURRENCIES[code] || CURRENCIES.USD;
    priceEls.forEach((el) => {
      const k = el.dataset.priceKey;
      if (map[k]) {
        el.textContent = map[k];
        if (animate) {
          el.classList.remove("price-pop");
          void el.offsetWidth;
          el.classList.add("price-pop");
        }
      }
    });
    currencyBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.currencyBtn === code);
    });
  };

  if (priceEls.length) {
    applyCurrency(detectCurrency(), false);
    currencyBtns.forEach((btn) => {
      btn.addEventListener("click", () => applyCurrency(btn.dataset.currencyBtn, true));
    });
  }

  // 8. Apple-style Scroll Reveals (IntersectionObserver)
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("in-view"));
    }
  }

  // 9. Cursor-tracking Frosted Glass Spotlight on Cards
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // 10. Click-to-copy color swatches on /press
  document.querySelectorAll("[data-copy-hex]").forEach((card) => {
    card.addEventListener("click", async () => {
      const hex = card.dataset.copyHex;
      const hexLabel = card.querySelector(".swatch-hex");
      if (!hex || !navigator.clipboard) return;
      try {
        await navigator.clipboard.writeText(hex);
        if (hexLabel) {
          const orig = hexLabel.textContent;
          hexLabel.textContent = "Copied!";
          setTimeout(() => { hexLabel.textContent = orig; }, 1200);
        }
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    });
  });
})();
