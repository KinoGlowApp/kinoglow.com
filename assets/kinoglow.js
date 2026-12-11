/* KinoGlow interactive controls: app-frame switcher, currency switcher, and 6-language menu.
   Zero cookies, zero localStorage, zero tracking. */
(() => {
  const CHANNELS = {
    cinema: {
      badge: 'Live · 4K HDR',
      title: 'Cinema One',
      show: 'Alpine Horizon — Director’s Cut',
      meta: '20:00 – 22:15 · English & Dutch subtitles',
      progress: '64%',
      next: '22:15 · Night Express',
      audio: 'Dolby 5.1 · English',
      quality: '2160p · 50 fps',
    },
    sport: {
      badge: 'Live · 50 fps',
      title: 'Euro Sport',
      show: 'Champions Evening — Live Match',
      meta: '20:45 – 22:45 · Multi-language commentary',
      progress: '42%',
      next: '22:45 · Post-Match Analysis',
      audio: 'Stereo · Original',
      quality: '1080p · 50 fps',
    },
    nature: {
      badge: 'Live · 4K',
      title: 'Wild Earth',
      show: 'Northern Fjords in Winter',
      meta: '19:30 – 20:30 · Natural sound & narration',
      progress: '78%',
      next: '20:30 · Ocean Deep',
      audio: 'Surround · English',
      quality: '2160p · 60 fps',
    },
    news: {
      badge: 'Live · HD',
      title: 'World News',
      show: 'Evening Headlines & Global Desk',
      meta: '20:00 – 21:00 · Live captions available',
      progress: '51%',
      next: '21:00 · Business Today',
      audio: 'Stereo · English',
      quality: '1080p · 25 fps',
    },
    music: {
      badge: 'Live · Studio',
      title: 'Concert Hall',
      show: 'Amsterdam Philharmonie Live',
      meta: '20:15 – 22:00 · Uncompressed studio audio',
      progress: '35%',
      next: '22:00 · Late Jazz Sessions',
      audio: 'Lossless · Stereo',
      quality: '1080p · 50 fps',
    },
    science: {
      badge: 'Live · 4K',
      title: 'Horizon Doc',
      show: 'Inside the Deep Space Array',
      meta: '20:00 – 21:00 · Subtitles in 6 languages',
      progress: '58%',
      next: '21:00 · Bridges of Europe',
      audio: 'Dolby 5.1 · English',
      quality: '2160p · 50 fps',
    },
  };

  /* App-frame interactive views, channels, multi-screen toggle & accent swatches */
  const appEl = document.querySelector('[data-kg-app]');
  if (appEl) {
    const navBtns = appEl.querySelectorAll('[data-app-tab]');
    const views = appEl.querySelectorAll('[data-app-view]');
    const chBtns = appEl.querySelectorAll('[data-ch]');
    const layoutBtns = appEl.querySelectorAll('[data-layout]');
    const singleView = appEl.querySelector('[data-live-single]');
    const multiView = appEl.querySelector('[data-live-multi]');
    const swatches = appEl.querySelectorAll('[data-swatch]');

    const setTab = (tabId) => {
      navBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.appTab === tabId)));
      views.forEach((v) => { v.hidden = v.dataset.appView !== tabId; });
    };

    navBtns.forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.appTab));
    });

    chBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.ch;
        const data = CHANNELS[key];
        if (!data) return;
        chBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        setTab('live');
        if (singleView && multiView) {
          singleView.hidden = false;
          multiView.hidden = true;
          layoutBtns.forEach((lb) => lb.setAttribute('aria-pressed', String(lb.dataset.layout === 'single')));
        }
        const q = (sel) => appEl.querySelector(sel);
        if (q('[data-live-badge]')) q('[data-live-badge]').textContent = data.badge;
        if (q('[data-live-title]')) q('[data-live-title]').textContent = data.title;
        if (q('[data-live-show]')) q('[data-live-show]').textContent = data.show;
        if (q('[data-live-meta]')) q('[data-live-meta]').textContent = data.meta;
        if (q('[data-live-prog]')) q('[data-live-prog]').style.width = data.progress;
        if (q('[data-live-next]')) q('[data-live-next]').textContent = data.next;
        if (q('[data-live-audio]')) q('[data-live-audio]').textContent = data.audio;
        if (q('[data-live-quality]')) q('[data-live-quality]').textContent = data.quality;
      });
    });

    layoutBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.layout;
        layoutBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (singleView && multiView) {
          singleView.hidden = mode !== 'single';
          multiView.hidden = mode !== 'multi';
        }
      });
    });

    swatches.forEach((btn) => {
      btn.addEventListener('click', () => {
        swatches.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        appEl.style.setProperty('--kg-accent', btn.dataset.swatch);
      });
    });
  }

  /* Pricing currency switcher (equalized App Store Connect pricing tiers: USD, EUR, GBP) */
  const currTabs = document.querySelectorAll('[data-currency]');
  if (currTabs.length) {
    const applyCurrency = (code) => {
      currTabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.currency === code)));
      document.querySelectorAll('[data-price-usd]').forEach((el) => {
        const val = el.dataset['price' + code.charAt(0).toUpperCase() + code.slice(1).toLowerCase()];
        if (val) el.textContent = val;
      });
    };

    currTabs.forEach((tab) => {
      tab.addEventListener('click', () => applyCurrency(tab.dataset.currency));
    });

    // Respect explicit ?currency= param; otherwise pick gently from Intl timezone (no cookies/storage)
    const params = new URLSearchParams(window.location.search);
    const paramCurr = (params.get('currency') || '').toUpperCase();
    if (['USD', 'EUR', 'GBP'].includes(paramCurr)) {
      applyCurrency(paramCurr);
    } else {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        if (tz.startsWith('Europe/London')) applyCurrency('GBP');
        else if (tz.startsWith('Europe/')) applyCurrency('EUR');
        else applyCurrency('USD');
      } catch {
        applyCurrency('USD');
      }
    }
  }

  /* 6-Language globe menu toggle (zero cookies/localStorage; delegates translation to window.KinoGlowI18n) */
  const langBtn = document.querySelector('[data-lang-toggle]');
  const langMenu = document.querySelector('[data-lang-menu]');
  if (langBtn && langMenu) {
    const closeMenu = () => {
      langMenu.hidden = true;
      langBtn.setAttribute('aria-expanded', 'false');
    };
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = langMenu.hidden;
      langMenu.hidden = !open;
      langBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => {
      if (!langMenu.hidden && !langMenu.contains(e.target) && !langBtn.contains(e.target)) {
        closeMenu();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !langMenu.hidden) {
        closeMenu();
        langBtn.focus();
      }
    });
  }
})();
