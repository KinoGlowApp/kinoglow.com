// KinoGlow Website — Scroll-opening MacBook Pro + Interactive KinoGlow App Preview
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

  // 2. Scroll-driven 3D MacBook Pro lid opening
  const stage = document.querySelector("[data-macbook-stage]");
  const scrollHint = document.querySelector("[data-open-now]");
  if (stage) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSmall = () => window.innerWidth <= 720;

    let current = prefersReduced || isSmall() ? 1 : 0.14;
    let target = current;
    let rafId = null;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const computeTarget = () => {
      if (prefersReduced || isSmall()) return 1;
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Starts gently ajar as it enters view, fully open by the time it pins
      const start = vh * 0.72;
      const end = 120;
      const raw = (start - rect.top) / (start - end);
      const clamped = Math.max(0.08, Math.min(1, raw));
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
      current += diff * 0.16;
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
        const y = stage.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      });
    }
  }

  // 3. Interactive KinoGlow Sidebar Tabs
  const tabs = document.querySelectorAll("[data-app-tab]");
  const panels = document.querySelectorAll("[data-app-panel]");
  const activateTab = (name) => {
    tabs.forEach((t) => t.classList.toggle("active", t.dataset.appTab === name));
    panels.forEach((p) => p.classList.toggle("active", p.dataset.appPanel === name));
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.appTab));
  });

  // 4. Interactive Channel Switcher + Play/Pause + 2x2 Multi-Screen
  const stageEl = document.querySelector("[data-cinema-canvas]");
  const chTitle = document.querySelector("[data-ch-title]");
  const chDesc = document.querySelector("[data-ch-desc]");
  const chQuality = document.querySelector("[data-ch-quality]");
  const chProgress = document.querySelector("[data-ch-progress]");
  const channelBtns = document.querySelectorAll("[data-channel-btn]");
  const playBtn = document.querySelector("[data-play-toggle]");
  const quadBtn = document.querySelector("[data-quad-toggle]");

  let isPlaying = true;
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? "❚❚" : "▶";
      playBtn.setAttribute("aria-label", isPlaying ? "Pause preview" : "Play preview");
    });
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
      if (chProgress) chProgress.style.width = btn.dataset.progress || "58%";
    });
  });

  // Clicking a Movie or Guide slot jumps into the Live Cinema stage
  document.querySelectorAll("[data-play-item]").forEach((el) => {
    el.addEventListener("click", () => {
      activateTab("live");
      if (stageEl) stageEl.classList.remove("quad-mode");
      if (quadBtn) quadBtn.classList.remove("active");
      if (chTitle) chTitle.textContent = el.dataset.playItem || "";
      if (chDesc) chDesc.textContent = el.dataset.playSub || "Playing in 4K HDR with surround sound.";
      if (chQuality) chQuality.textContent = el.dataset.playQuality || "4K HDR";
      if (chProgress) chProgress.style.width = "38%";
    });
  });

  // 5. Interactive KinoGlow Color Theme Switcher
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

  // 6. Click-to-copy color swatches on /press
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
