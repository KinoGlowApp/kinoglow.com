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

  // 3. Natural Scroll-Driven 3D MacBook Pro Opening (zero sticky scroll trap)
  const stage = document.querySelector("[data-macbook-stage]");
  const scrollHint = document.querySelector("[data-open-now]");
  if (stage) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = () => window.innerWidth <= 720;

    let current = prefersReduced || isSmall() ? 1 : 0.16;
    let target = current;
    let rafId = null;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const computeTarget = () => {
      if (prefersReduced || isSmall()) return 1;
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Opens smoothly as the MacBook enters from the bottom and reaches 100% open at comfortable reading position
      const start = vh * 0.86;
      const end = vh * 0.22;
      const raw = (start - rect.top) / (start - end);
      const clamped = Math.max(0.12, Math.min(1, raw));
      return easeOutCubic(clamped);
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.002) {
        current = target;
        stage.style.setProperty("--open", current.toFixed(4));
        rafId = null;
        return;
      }
      current += diff * 0.18;
      stage.style.setProperty("--open", current.toFixed(4));
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = computeTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    stage.style.setProperty("--open", current.toFixed(4));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    if (scrollHint) {
      scrollHint.addEventListener("click", () => {
        const y = stage.getBoundingClientRect().top + window.scrollY - Math.round((window.innerHeight || 800) * 0.16);
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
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
  const macStage = document.querySelector("[data-macbook-stage]");
  const badgeEl = document.querySelector("[data-theme-name]");
  if (themeButtons.length && macStage) {
    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        themeButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        macStage.style.setProperty("--accent-1", btn.dataset.c1);
        macStage.style.setProperty("--accent-2", btn.dataset.c2);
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

  // 10. Subtle 3D Magnetic Tilt on the Hero KinoGlow Emblem
  const heroWrap = document.querySelector("[data-hero-emblem]");
  const heroFrame = document.querySelector("[data-hero-frame]");
  if (heroWrap && heroFrame && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroWrap.addEventListener("pointermove", (e) => {
      const r = heroWrap.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      heroFrame.style.transform = `rotateY(${(x * 12).toFixed(1)}deg) rotateX(${(-y * 12).toFixed(1)}deg) scale(1.04)`;
    });
    heroWrap.addEventListener("pointerleave", () => {
      heroFrame.style.transform = "rotateY(0deg) rotateX(0deg) scale(1)";
    });
  }

  // 11. Click-to-copy color swatches on /press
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
