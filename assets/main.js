// KinoGlow Website — Zero-dependency interactive helpers
(() => {
  // Mobile nav toggle
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const navLinks = document.querySelector("[data-nav-links]");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const expanded = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!expanded));
      navLinks.classList.toggle("open");
    });
  }

  // Interactive KinoGlow Color Theme preview in the macOS window showcase
  const themeButtons = document.querySelectorAll("[data-theme-btn]");
  const windowEl = document.querySelector("[data-mac-window]");
  const badgeEl = document.querySelector("[data-theme-name]");
  if (themeButtons.length && windowEl) {
    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        themeButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const c1 = btn.dataset.c1;
        const c2 = btn.dataset.c2;
        const label = btn.dataset.label;
        windowEl.style.setProperty("--accent-1", c1);
        windowEl.style.setProperty("--accent-2", c2);
        if (badgeEl && label) badgeEl.textContent = label;
      });
    });
  }

  // Click-to-copy color swatches on /press
  const swatches = document.querySelectorAll("[data-copy-hex]");
  swatches.forEach((card) => {
    card.addEventListener("click", async () => {
      const hex = card.dataset.copyHex;
      const hexLabel = card.querySelector(".swatch-hex");
      if (!hex || !navigator.clipboard) return;
      try {
        await navigator.clipboard.writeText(hex);
        if (hexLabel) {
          const orig = hexLabel.textContent;
          hexLabel.textContent = "Copied!";
          setTimeout(() => {
            hexLabel.textContent = orig;
          }, 1200);
        }
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    });
  });
})();
