/* Farm Client — Unified OLED v2.3 Shell for all inner & localized pages.
   Provides window.FarmSite synchronously so fc.js FC.nav() never injects the legacy navbar.
   Does NOT touch user sessions, tokens, or API logic. */
(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const qLang = (params.get('lang') || '').toLowerCase();
  if (qLang === 'en' || qLang === 'ru') {
    try { localStorage.setItem('fc_site_lang', qLang); } catch {}
  }
  const nativeEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  let savedLang = '';
  try { savedLang = localStorage.getItem('fc_site_lang') || ''; } catch {}
  const isEn = nativeEn || qLang === 'en' || (qLang !== 'ru' && savedLang === 'en');
  if (isEn) document.documentElement.lang = 'en';

  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const home = isEn ? 'en.html' : 'index.html';
  const langToggleHref = file.includes('privacy')
    ? (isEn ? 'privacy.html?lang=ru' : 'privacy-en.html')
    : file.includes('terms')
      ? (isEn ? 'terms.html?lang=ru' : 'terms-en.html')
      : (file === 'en.html' || file === 'index.html' || !file)
        ? (isEn ? 'index.html?lang=ru' : 'en.html')
        : `${file}?lang=${isEn ? 'ru' : 'en'}`;

  const qEn = isEn ? '?lang=en' : '';
  const NAV_ITEMS = isEn
    ? [
        ['en.html', 'Home'],
        ['clans.html?lang=en', 'Clans'],
        ['gallery.html?lang=en', 'Gallery'],
        ['versions.html?lang=en', 'Versions'],
        ['chat.html?lang=en', 'Chat'],
        ['faq.html?lang=en', 'FAQ'],
        ['buy.html?lang=en', 'Pricing'],
        ['u.html?lang=en', 'Players'],
      ]
    : [
        ['index.html', 'Главная'],
        ['clans.html', 'Кланы'],
        ['gallery.html', 'Галерея'],
        ['versions.html', 'Версии'],
        ['chat.html', 'Чат'],
        ['faq.html', 'FAQ'],
        ['buy.html', 'Тарифы'],
        ['u.html', 'Игроки'],
      ];

  function createHeader() {
    if (document.getElementById('site-header')) return;
    document.querySelectorAll('.fc-site-header').forEach((el) => el.remove());

    const header = document.createElement('header');
    header.className = 'site-header is-wide';
    header.id = 'site-header';

    const linksHtml = NAV_ITEMS.map(([href, label]) => {
      const active = file === href.toLowerCase();
      return `<li><a href="${href}"${active ? ' aria-current="page"' : ''}>${label}</a></li>`;
    }).join('') + `<li class="nav-mobile-only"><a href="account.html"${file === 'account.html' ? ' aria-current="page"' : ''}>${isEn ? 'Account' : 'Кабинет'}</a></li>`;

    header.innerHTML = `
      <div class="header-inner" id="header-inner">
        <a class="site-logo" href="${home}">
          <img src="img/logo.png" alt="" width="22" height="22">
          <b>FARM <span class="logo-gold">CLIENT</span></b>
        </a>
        <nav class="site-nav" aria-label="${isEn ? 'Primary navigation' : 'Основная навигация'}">
          <button class="menu-button" type="button" popovertarget="site-menu" popovertargetaction="toggle" aria-controls="site-menu" aria-label="${isEn ? 'Menu' : 'Меню'}">
            <svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
            <span>${isEn ? 'Menu' : 'Меню'}</span>
          </button>
          <ul id="site-menu" class="site-menu">${linksHtml}</ul>
        </nav>
        <div class="header-actions">
          <a class="btn btn-ghost btn-sm" id="oled-lang-btn" href="${langToggleHref}" title="${isEn ? 'Русская версия' : 'English version'}">${isEn ? 'RU' : 'EN'}</a>
          <div class="ui-switch" role="group" aria-label="${isEn ? 'UI accent' : 'Акцент интерфейса'}">
            <button type="button" data-ui="new" aria-pressed="true">${isEn ? 'New' : 'Новый'}</button>
            <button type="button" data-ui="classic" aria-pressed="false">${isEn ? 'Classic' : 'Классика'}</button>
          </div>
          <a class="btn btn-ghost btn-sm" href="account.html${qEn}">${isEn ? 'Account' : 'Кабинет'}</a>
          <a class="btn btn-primary btn-sm" href="versions.html${qEn}">${isEn ? 'Download' : 'Скачать'}</a>
        </div>
      </div>
    `;
    document.body.prepend(header);
  }

  function createFooter() {
    if (document.getElementById('fc-oled-footer')) return;
    document.querySelectorAll('.fc-site-footer').forEach((el) => el.remove());

    const footer = document.createElement('footer');
    footer.className = 'fc-oled-footer';
    footer.id = 'fc-oled-footer';
    footer.innerHTML = isEn
      ? `
        <div class="oled-wrap">
          <div class="footer-grid">
            <div class="footer-about">
              <a class="site-logo" href="${home}"><img src="img/logo.png" alt="" width="22" height="22"><b>FARM <span class="logo-gold">CLIENT</span></b></a>
              <p>Minecraft launcher and Fabric mod: modpacks, FPS optimization, clans, messenger and Android companion.</p>
            </div>
            <div class="fcol">
              <h5>Product</h5>
              <a href="versions.html">All downloads</a>
              <a href="buy.html">License & pricing</a>
              <a href="emotes.html">Emotes & cosmetics</a>
              <a href="install.html">Installation</a>
              <a href="minecraft-versions.html">MC versions & Java</a>
            </div>
            <div class="fcol">
              <h5>Community</h5>
              <a href="account.html">Account</a>
              <a href="u.html">Players</a>
              <a href="clans.html">Clans</a>
              <a href="gallery.html">Gallery</a>
              <a href="chat.html">Messenger</a>
              <a href="community.html">Polls</a>
              <a href="play-with-friends.html">Play with friends</a>
            </div>
            <div class="fcol">
              <h5>Help & legal</h5>
              <a href="faq.html">FAQ & help</a>
              <a href="support.html">Support</a>
              <a href="devices.html">My devices</a>
              <a href="terms-en.html">Terms of use</a>
              <a href="privacy-en.html">Privacy policy</a>
              <a href="${langToggleHref}">Русский</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 Farm Client</span>
            <span>Not affiliated with Mojang or Microsoft</span>
          </div>
        </div>`
      : `
        <div class="oled-wrap">
          <div class="footer-grid">
            <div class="footer-about">
              <a class="site-logo" href="${home}"><img src="img/logo.png" alt="" width="22" height="22"><b>FARM <span class="logo-gold">CLIENT</span></b></a>
              <p>Лаунчер Minecraft и Fabric-мод: сборки, оптимизация FPS, кланы, мессенджер и Android-компаньон.</p>
            </div>
            <div class="fcol">
              <h5>Продукт</h5>
              <a href="index.html">Главная</a>
              <a href="versions.html">Все версии</a>
              <a href="buy.html">Тарифы и лицензия</a>
              <a href="emotes.html">Эмоции и косметика</a>
              <a href="install.html">Установка</a>
              <a href="minecraft-versions.html">Версии MC и Java</a>
            </div>
            <div class="fcol">
              <h5>Сообщество</h5>
              <a href="account.html">Кабинет</a>
              <a href="u.html">Игроки</a>
              <a href="clans.html">Кланы</a>
              <a href="gallery.html">Галерея</a>
              <a href="chat.html">Мессенджер</a>
              <a href="community.html">Опросы</a>
              <a href="play-with-friends.html">Игра с друзьями</a>
            </div>
            <div class="fcol">
              <h5>Помощь и документы</h5>
              <a href="faq.html">База знаний</a>
              <a href="support.html">Поддержка</a>
              <a href="devices.html">Устройства</a>
              <a href="terms.html">Условия использования</a>
              <a href="privacy.html">Конфиденциальность</a>
              <a href="${langToggleHref}">English</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 Farm Client</span>
            <span>Не связан с Mojang и Microsoft</span>
          </div>
        </div>`;
    document.body.append(footer);
  }

  function createChromeLayers() {
    if (!document.getElementById('scroll-progress')) {
      const sp = document.createElement('div');
      sp.id = 'scroll-progress';
      sp.setAttribute('aria-hidden', 'true');
      document.body.prepend(sp);
    }
    if (!document.querySelector('.bg-depth')) {
      const bg = document.createElement('div');
      bg.className = 'bg-depth';
      bg.setAttribute('aria-hidden', 'true');
      bg.innerHTML = '<div class="orb orb-gold"></div><div class="orb orb-slate"></div><div class="cursor-glow" id="cursor-glow"></div>';
      document.body.prepend(bg);
    }
    if (!document.getElementById('snow-canvas')) {
      const c = document.createElement('canvas');
      c.id = 'snow-canvas';
      c.setAttribute('aria-hidden', 'true');
      document.body.prepend(c);
    }
    if (!document.getElementById('fx-toggle')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fx-toggle' + (file === 'chat.html' ? ' is-raised' : '');
      btn.id = 'fx-toggle';
      btn.title = isEn ? 'Toggle snow and ambient effects' : 'Остановить или включить снег и фоновые эффекты';
      btn.setAttribute('aria-label', isEn ? 'Toggle snow' : 'Снег');
      btn.innerHTML = '<svg class="ico ico-sm fx-ico-snow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/></svg><span id="fx-toggle-label"></span>';
      document.body.append(btn);
    }
  }

  // Expose synchronously so fc.js FC.nav() uses our OLED shell instead of legacy nav
  window.FarmSite = {
    createNav: () => { createHeader(); },
    createFooter: () => { createFooter(); },
  };

  function boot() {
    createChromeLayers();
    createHeader();
    createFooter();

    // Hide legacy glowing backgrounds if any inline HTML included .glow
    document.querySelectorAll('.glow').forEach((g) => { g.style.display = 'none'; });

    // --- UI Accent Toggle (Новый / Классика) ---
    const uiBtns = [...document.querySelectorAll('.ui-switch button[data-ui]')];
    const setUi = (mode) => {
      const m = mode === 'classic' ? 'classic' : 'new';
      document.documentElement.dataset.ui = m;
      uiBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ui === m)));
      try { localStorage.setItem('fc_site_ui', m); } catch {}
    };
    try {
      const saved = localStorage.getItem('fc_site_ui');
      if (saved) setUi(saved);
    } catch {}
    uiBtns.forEach((b) => b.addEventListener('click', () => setUi(b.dataset.ui)));

    // --- Responsive single-tree navbar ---
    const header = document.getElementById('site-header');
    const inner = document.getElementById('header-inner');
    const menu = document.getElementById('site-menu');
    let lastW = 0;
    const measureNav = () => {
      if (!header || !inner || !menu) return;
      const wasOpen = menu.matches?.(':popover-open');
      header.classList.add('is-measuring', 'is-wide');
      menu.removeAttribute('popover');
      const wide = inner.scrollWidth <= inner.clientWidth;
      if (!wide) {
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
        if (wasOpen && typeof menu.showPopover === 'function') {
          try { menu.showPopover(); } catch {}
        }
      }
      requestAnimationFrame(() => header.classList.remove('is-measuring'));
    };
    if (header && 'ResizeObserver' in window) {
      const ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect?.width ?? 0;
        if (header.classList.contains('is-wide') || w > lastW) measureNav();
        lastW = w;
      });
      ro.observe(header);
      ro.observe(menu);
    }
    measureNav();
    if (document.fonts?.ready) document.fonts.ready.then(measureNav);
    menu?.addEventListener('click', (e) => {
      if (e.target.closest('a') && !header.classList.contains('is-wide') && typeof menu.hidePopover === 'function') {
        try { menu.hidePopover(); } catch {}
      }
    });

    // --- Header scroll state ---
    if (header) {
      const syncScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
      window.addEventListener('scroll', syncScroll, { passive: true });
      syncScroll();
    }

    const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(pointer: fine)').matches;

    // --- Scroll-progress JS fallback ---
    const sp = document.getElementById('scroll-progress');
    if (sp && !prefersReduced && !CSS.supports('animation-timeline', 'scroll()')) {
      const syncP = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        sp.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
      };
      window.addEventListener('scroll', syncP, { passive: true });
      syncP();
    }

    // --- Ambient effects toggle & snowfall ---
    const fxToggle = document.getElementById('fx-toggle');
    const fxLabel = document.getElementById('fx-toggle-label');
    let fxEnabled = !prefersReduced;
    try {
      const savedFx = localStorage.getItem('fc_site_fx');
      if (savedFx === 'off') fxEnabled = false;
      else if (savedFx === 'on' && !prefersReduced) fxEnabled = true;
    } catch {}

    let startSnow = () => {};
    let stopSnow = () => {};
    let spawnBurst = () => {};

    const applyFx = (persist = false) => {
      document.documentElement.dataset.fx = fxEnabled ? 'on' : 'off';
      if (fxLabel) {
        const txt = isEn
          ? (fxEnabled ? 'Snow · pause' : 'Snow · on')
          : (fxEnabled ? 'Снег · пауза' : 'Снег · вкл');
        fxLabel.textContent = txt;
        if (fxToggle) fxToggle.setAttribute('aria-label', txt);
      }
      if (fxEnabled) startSnow();
      else stopSnow();
      if (persist) {
        try { localStorage.setItem('fc_site_fx', fxEnabled ? 'on' : 'off'); } catch {}
      }
    };

    fxToggle?.addEventListener('click', () => {
      fxEnabled = !fxEnabled;
      applyFx(true);
      if (fxEnabled) {
        const r = fxToggle.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 16);
      }
    });

    // --- Subtle cursor glow + card spotlight ---
    const cursorGlow = document.getElementById('cursor-glow');
    if (finePointer && !prefersReduced) {
      let gx = -400, gy = -400, tx = -400, ty = -400, raf = 0;
      const step = () => {
        raf = 0;
        if (!cursorGlow || !fxEnabled) return;
        const dx = tx - gx, dy = ty - gy;
        gx += dx * 0.14;
        gy += dy * 0.14;
        cursorGlow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) raf = requestAnimationFrame(step);
      };
      window.addEventListener('pointermove', (e) => {
        tx = e.clientX; ty = e.clientY;
        if (cursorGlow && fxEnabled) {
          cursorGlow.classList.add('is-active');
          if (!raf) raf = requestAnimationFrame(step);
        }
        const card = e.target.closest?.('.card, .panel, .plan, .box, .tile, .faq-item, .promo-card, .dl-card, .ver-card, .fc-card, .item');
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
          card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
        }
      }, { passive: true });
      document.addEventListener('pointerleave', () => cursorGlow?.classList.remove('is-active'));
    }

    // --- 3-layer parallax snowfall canvas ---
    const canvas = document.getElementById('snow-canvas');
    if (canvas?.getContext) {
      const ctx = canvas.getContext('2d', { alpha: true });
      let vw = 0, vh = 0, flakes = [], sparks = [], snowRaf = 0, lastTs = 0;
      let windT = 0, wind = 0, lastY = window.scrollY;

      const makeSprite = (rgb) => {
        const c = document.createElement('canvas');
        c.width = c.height = 32;
        const g = c.getContext('2d');
        const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        gr.addColorStop(0, `rgba(${rgb}, 0.95)`);
        gr.addColorStop(0.35, `rgba(${rgb}, 0.45)`);
        gr.addColorStop(1, `rgba(${rgb}, 0)`);
        g.fillStyle = gr;
        g.fillRect(0, 0, 32, 32);
        return c;
      };
      const snowSp = makeSprite('232, 238, 248');
      const goldSp = makeSprite('228, 186, 98');

      const makeFlake = () => {
        const r = Math.random();
        const layer = r < 0.58 ? 0 : (r < 0.90 ? 1 : 2);
        const isGold = layer < 2 && Math.random() < 0.10;
        const radius = layer === 0 ? 0.8 + Math.random() * 0.65 : (layer === 1 ? 1.4 + Math.random() * 1.0 : 3.0 + Math.random() * 2.2);
        return {
          x: Math.random() * vw,
          y: Math.random() * vh,
          layer, isGold, radius,
          speedY: layer === 0 ? 13 + Math.random() * 12 : (layer === 1 ? 24 + Math.random() * 18 : 42 + Math.random() * 22),
          swayAmp: 6 + Math.random() * (layer === 2 ? 22 : 12),
          swayFreq: 0.4 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          parallax: layer === 0 ? 0.12 : (layer === 1 ? 0.30 : 0.58),
          alpha: isGold ? 0.22 + Math.random() * 0.22 : (layer === 0 ? 0.12 + Math.random() * 0.14 : (layer === 1 ? 0.22 + Math.random() * 0.20 : 0.14 + Math.random() * 0.16)),
        };
      };

      const resize = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        vw = window.innerWidth; vh = window.innerHeight;
        canvas.width = Math.floor(vw * dpr); canvas.height = Math.floor(vh * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.max(36, Math.min(96, Math.round((vw * vh) / 16500)));
        if (!flakes.length) flakes = Array.from({ length: n }, makeFlake);
        else if (flakes.length < n) while (flakes.length < n) flakes.push(makeFlake());
        else flakes.length = n;
      };

      spawnBurst = (x, y, count = 16) => {
        if (!fxEnabled) return;
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
          const spd = 40 + Math.random() * 105;
          sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 30, life: 0, max: 0.65 + Math.random() * 0.5, size: 2.2 + Math.random() * 3, isGold: Math.random() < 0.55 });
        }
        if (!snowRaf) { lastTs = performance.now(); snowRaf = requestAnimationFrame(draw); }
      };

      const draw = (ts) => {
        if (!fxEnabled || document.hidden) { snowRaf = 0; return; }
        const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;
        const t = ts * 0.001;
        const sy = window.scrollY;
        const dS = Math.max(-90, Math.min(90, sy - lastY));
        lastY = sy;
        wind += (windT - wind) * 0.04;
        ctx.clearRect(0, 0, vw, vh);
        for (const f of flakes) {
          f.y += f.speedY * dt - dS * f.parallax;
          f.x += (wind * (f.layer + 1) * 0.4 + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;
          if (f.y > vh + 18) { f.y = -14; f.x = Math.random() * vw; }
          else if (f.y < -20) { f.y = vh + 12; f.x = Math.random() * vw; }
          if (f.x > vw + 18) f.x = -14;
          else if (f.x < -18) f.x = vw + 14;
          ctx.globalAlpha = f.alpha;
          if (f.layer === 2 || f.isGold) {
            const s = f.radius * (f.layer === 2 ? 3.2 : 3.8);
            ctx.drawImage(f.isGold ? goldSp : snowSp, f.x - s / 2, f.y - s / 2, s, s);
          } else {
            ctx.fillStyle = '#e9eef7';
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.life += dt;
          if (p.life >= p.max) { sparks.splice(i, 1); continue; }
          p.vy += 120 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt;
          const k = 1 - p.life / p.max;
          ctx.globalAlpha = k * 0.9;
          const s = p.size * (2.6 + k);
          ctx.drawImage(p.isGold ? goldSp : snowSp, p.x - s / 2, p.y - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
        snowRaf = requestAnimationFrame(draw);
      };

      startSnow = () => {
        if (!vw) resize();
        lastY = window.scrollY;
        if (!snowRaf && !document.hidden) { lastTs = performance.now(); snowRaf = requestAnimationFrame(draw); }
      };
      stopSnow = () => {
        if (snowRaf) { cancelAnimationFrame(snowRaf); snowRaf = 0; }
        sparks = []; ctx.clearRect(0, 0, vw, vh);
      };
      window.addEventListener('resize', resize, { passive: true });
      if (finePointer) {
        window.addEventListener('pointermove', (e) => {
          windT = ((e.clientX / Math.max(1, vw)) - 0.5) * 36;
        }, { passive: true });
      }
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (snowRaf) { cancelAnimationFrame(snowRaf); snowRaf = 0; } }
        else if (fxEnabled) startSnow();
      });
      resize();
    }

    applyFx(false);

    if (isEn && !nativeEn) {
      const DICT = [
        ['Как в Clash Royale: лидер, соруководители, старейшины, общий чат, приглашения в мир и трофеи за часы в игре. То же самое — в лаунчере: Друзья → Клан.', 'Like Clash Royale: leader, co-leaders, elders, shared chat, world invites, and playtime trophies. Also available in the launcher: Friends → Clan.'],
        ['Те же чаты, что во вкладке «Друзья → Мессенджер» лаунчера: пиши по @нику Discord или Minecraft. Сообщения шифруются и идут через ntfy.sh, офлайн хранятся до 12 ч.', 'Same chats as Friends → Messenger in the launcher: message by @Discord or Minecraft username. Messages are encrypted via ntfy.sh and cached offline up to 12h.'],
        ['Актуальные и архивные выпуски для каждой системы. Выбирай нужную архитектуру; предварительные сборки отмечены отдельно.', 'Current and archived releases for each system. Pick your architecture; preview builds are marked separately.'],
        ['Темы лаунчера, конфиги мода и сборки от игроков. «Открыть в лаунчере» сразу ставит выбранное.', 'Launcher themes, mod configs, and community modpacks. "Open in launcher" applies your choice right away.'],
        ['Кислотно-зелёный неон на чёрном. Для ночных каток.', 'Acid-green neon on black. Built for night sessions.'],
        ['Нежно-розовая тема с тёплой тёмной подложкой.', 'Soft pink theme with a warm dark base.'],
        ['Лава и тёмный камень — огненная тема.', 'Lava and dark stone — a fiery theme.'],
        ['Поиск по названию или автору...', 'Search by name or author...'],
        ['Поиск по названию или автору…', 'Search by name or author…'],
        ['Открыть в лаунчере', 'Open in launcher'],
        ['Ник, Farm ID или ID ключа', 'Nick, Farm ID or key ID'],
        ['то же самое есть в лаунчере:', 'also available in the launcher:'],
        ['Вошёл как', 'Signed in as'],
        ['Разработчик', 'Developer'],
        ['Админ-панель', 'Admin Panel'],
        ['Статистика', 'Stats'],
        ['Промокоды', 'Promo codes'],
        ['Чат админов', 'Admin chat'],
        ['Ключи', 'Keys'],
        ['Коды', 'Codes'],
        ['Заказы', 'Orders'],
        ['Новости', 'News'],
        ['Опросы', 'Polls'],
        ['Галочки', 'Badges'],
        ['Журнал', 'Audit log'],
        ['Выдать ключ', 'Give key'],
        ['Отозвать ключ', 'Revoke key'],
        ['Сделать админом', 'Make admin'],
        ['Забанить', 'Ban'],
        ['Найти', 'Find'],
        ['Неон', 'Neon'],
        ['Сакура', 'Sakura'],
        ['Незер', 'Nether'],
        ['Энд', 'End'],
        ['Редстоун', 'Redstone'],
        ['Глубина', 'Deep Dark'],
        ['тема', 'theme'],
        ['КБ', 'KB'],
        ['Все версии Farm Client', 'All Farm Client Versions'],
        ['Опубликованный выпуск', 'Published release'],
        ['Описание релиза', 'Release notes'],
        ['установщик EXE', 'EXE installer'],
        ['устаревшая платформа', 'legacy platform'],
        ['Показывать предварительные', 'Show previews'],
        ['Все системы', 'All systems'],
        ['Версия или файл', 'Version or file'],
        ['Система', 'System'],
        ['Темы', 'Themes'],
        ['Конфиги', 'Configs'],
        ['Сборки', 'Modpacks'],
        ['Новые', 'Newest'],
        ['Популярные', 'Popular'],
        ['Личный', 'Personal'],
        ['Сообщение клану...', 'Message clan...'],
        ['Сообщение клану…', 'Message clan…'],
        ['Пока никто не откликнулся', 'No one has responded yet'],
        ['Просит помощи:', 'Requests help:'],
        ['Голосовое', 'Voice message'],
        ['События', 'Events'],
        ['Заявки', 'Requests'],
        ['Настройки', 'Settings'],
        ['Чат', 'Chat'],
        ['Впиши @ник друга сверху.', 'Enter a friend\'s @username above.'],
        ['Выбери чат слева', 'Select a chat on the left'],
        ['Переподключить', 'Reconnect'],
        ['на связи как ', 'online as '],
        ['Твой ник:', 'Your nick:'],
        ['@ник друга', '@friend_nick'],
        ['Все версии и сборки', 'All versions & builds'],
        ['Все версии', 'All versions'],
        ['Скачать Farm Client', 'Download Farm Client'],
        ['Тарифы и лицензия', 'Pricing & License'],
        ['Тарифы', 'Pricing'],
        ['Частые вопросы', 'Frequently Asked Questions'],
        ['Установка и обновление', 'Installation & Updates'],
        ['Поддержка', 'Support'],
        ['Галерея тем и сборок', 'Themes & Modpacks Gallery'],
        ['Галерея', 'Gallery'],
        ['Кланы', 'Clans'],
        ['Мессенджер', 'Messenger'],
        ['Игроки', 'Players'],
        ['Личный кабинет', 'Account'],
        ['Кабинет', 'Account'],
        ['Эмоции и косметика', 'Emotes & Cosmetics'],
        ['Игра с друзьями', 'Play with Friends'],
        ['Версии Minecraft и Java', 'Minecraft Versions & Java'],
        ['Мои устройства', 'My Devices'],
        ['Сообщество', 'Community'],
        ['Почта и пароль', 'Email & Password'],
        ['Вход по почте:', 'Email sign-in:'],
        ['подтверждена', 'verified'],
        ['Добавить почту или изменить пароль', 'Add email or change password'],
        ['мой профиль', 'my profile'],
        ['Лицензия', 'License'],
        ['админская', 'admin'],
        ['бессрочно', 'lifetime'],
        ['активна', 'active'],
        ['Приложение Farm Client', 'Farm Client App'],
        ['Sign in в приложении', 'Sign in to the app'],
        ['Получить код', 'Get code'],
        ['Пригласи друга', 'Invite a friend'],
        ['Публикации в галерее', 'Gallery publications'],
        ['Пока ничего не опубликовано.', 'Nothing published yet.'],
        ['Пока ничего.', 'Nothing yet.'],
        ['часов в игре', 'hours in game'],
        ['публикаций', 'publications'],
        ['лайков', 'likes'],
        ['приглашено друзей', 'friends invited'],
        ['с нами с', 'member since'],
        ['В лаунчере', 'In launcher'],
        ['Написать', 'Message'],
        ['Найти', 'Search'],
        ['По приглашению', 'Invite only'],
        ['Открытый', 'Open'],
        ['Закрытый', 'Closed'],
        ['Ты: Лидер', 'You: Leader'],
        ['Участники', 'Members'],
        ['Трофеи', 'Trophies'],
        ['Скачать', 'Download'],
        ['Обновить', 'Update'],
        ['Назад', 'Back'],
        ['Открыть', 'Open'],
        ['Войти', 'Sign in'],
        ['Выйти', 'Sign out'],
        ['Отправить', 'Send'],
        ['Создать', 'Create'],
        ['Сохранить', 'Save'],
        ['Удалить', 'Delete'],
        ['Навсегда', 'Lifetime'],
        ['30 дней', '30 days'],
        ['Пробный период', 'Free trial'],
        ['Бесплатно', 'Free'],
        ['Купить на FunPay', 'Buy on FunPay'],
        ['Главная', 'Home'],
      ];
      const trCache = (() => { try { return JSON.parse(localStorage.getItem('fc_tr_cache_v1') || '{}'); } catch { return {}; } })();
      const saveTrCache = () => {
        try {
          const keys = Object.keys(trCache);
          if (keys.length > 800) {
            for (const k of keys.slice(0, keys.length - 600)) delete trCache[k];
          }
          localStorage.setItem('fc_tr_cache_v1', JSON.stringify(trCache));
        } catch {}
      };
      const doneTextNodes = new WeakSet();
      let trInFlight = false;
      let trQueued = false;

      const translateOneEn = async (src) => {
        if (!src || trCache['en|' + src]) return;
        try {
          const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=ru&tl=en&dt=t&q=${encodeURIComponent(src)}`);
          if (!r.ok) return;
          const data = await r.json();
          const out = Array.isArray(data?.[0]) ? data[0].map((x) => x?.[0] || '').join('').trim() : '';
          if (out) trCache['en|' + src] = out;
        } catch {}
      };

      const fetchEnTranslations = async (texts) => {
        const missing = [...new Set(texts.filter((t) => t && !trCache['en|' + t]))];
        if (!missing.length) return;
        const SEP = '\n#####\n';
        let chunk = [];
        let chunkLen = 0;
        const chunks = [];
        for (const t of missing) {
          const clean = t.replace(/\s*\n+\s*/g, ' ');
          if (chunkLen + clean.length + SEP.length > 1400 && chunk.length) {
            chunks.push(chunk);
            chunk = [];
            chunkLen = 0;
          }
          chunk.push({ orig: t, clean });
          chunkLen += clean.length + SEP.length;
        }
        if (chunk.length) chunks.push(chunk);
        await Promise.all(chunks.map(async (batch) => {
          const joined = batch.map((x) => x.clean).join(SEP);
          try {
            const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=ru&tl=en&dt=t&q=${encodeURIComponent(joined)}`);
            if (r.ok) {
              const data = await r.json();
              const out = Array.isArray(data?.[0]) ? data[0].map((x) => x?.[0] || '').join('') : '';
              const parts = out.split(/\s*#{3,}\s*/);
              if (parts.length === batch.length) {
                batch.forEach((x, i) => {
                  const v = (parts[i] || '').trim();
                  if (v) trCache['en|' + x.orig] = v;
                });
                return;
              }
            }
          } catch {}
          for (let i = 0; i < batch.length; i += 8) {
            await Promise.all(batch.slice(i, i + 8).map((x) => translateOneEn(x.orig)));
          }
        }));
        saveTrCache();
      };

      const applyEn = async () => {
        for (const [ru, en] of DICT) {
          if (document.title.includes(ru)) document.title = document.title.replaceAll(ru, en);
        }
        const pendingPh = [];
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
          let ph = el.getAttribute('placeholder') || '';
          for (const [ru, en] of DICT) {
            if (ph.includes(ru)) ph = ph.replaceAll(ru, en);
          }
          el.setAttribute('placeholder', ph);
          if (/[А-Яа-яЁё]/.test(ph)) {
            const cached = trCache['en|' + ph.trim()];
            if (cached) el.setAttribute('placeholder', cached);
            else if (ph.trim().length <= 200) pendingPh.push({ el, src: ph.trim() });
          }
        });
        const pendingNodes = [];
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walk.nextNode())) {
          if (doneTextNodes.has(node)) continue;
          const p = node.parentElement;
          if (!p || /^(SCRIPT|STYLE|CODE|PRE|TEXTAREA)$/i.test(p.tagName) || p.closest('#site-header, #fc-oled-footer, [data-no-tr]')) continue;
          let txt = node.nodeValue;
          if (!/[А-Яа-яЁё]/.test(txt)) continue;
          let next = txt;
          for (const [ru, en] of DICT) {
            if (next.includes(ru)) next = next.replaceAll(ru, en);
          }
          if (next !== txt) node.nodeValue = next;
          const trimmed = next.trim();
          if (/[А-Яа-яЁё]/.test(trimmed) && trimmed.length <= 800) {
            const cached = trCache['en|' + trimmed];
            if (cached) {
              node.nodeValue = next.replace(trimmed, cached);
              doneTextNodes.add(node);
            } else {
              pendingNodes.push({ node, next, trimmed });
            }
          } else {
            doneTextNodes.add(node);
          }
        }
        if (/[А-Яа-яЁё]/.test(document.title) && document.title.trim().length <= 200) {
          const dt = document.title.trim();
          if (trCache['en|' + dt]) document.title = trCache['en|' + dt];
          else pendingPh.push({ el: null, src: dt, isTitle: true });
        }
        document.querySelectorAll('main a[href$=".html"]').forEach((a) => {
          const h = a.getAttribute('href');
          if (h && !/^(https?:|mailto:|#)/i.test(h) && !/(-en|en)\.html$/i.test(h)) {
            a.setAttribute('href', h + '?lang=en');
          }
        });
        if (!pendingNodes.length && !pendingPh.length) return;
        if (trInFlight) { trQueued = true; return; }
        trInFlight = true;
        try {
          await fetchEnTranslations([
            ...pendingPh.map((x) => x.src),
            ...pendingNodes.map((x) => x.trimmed),
          ]);
          for (const item of pendingPh) {
            const tr = trCache['en|' + item.src];
            if (!tr) continue;
            if (item.isTitle) document.title = tr;
            else if (item.el) item.el.setAttribute('placeholder', tr);
          }
          for (const item of pendingNodes) {
            const tr = trCache['en|' + item.trimmed];
            if (tr && item.node.nodeValue === item.next) {
              item.node.nodeValue = item.next.replace(item.trimmed, tr);
              doneTextNodes.add(item.node);
            }
          }
        } finally {
          trInFlight = false;
          if (trQueued) { trQueued = false; setTimeout(applyEn, 120); }
        }
      };
      applyEn();
      let tmr = 0;
      new MutationObserver(() => {
        clearTimeout(tmr);
        tmr = setTimeout(applyEn, 120);
      }).observe(document.body, { childList: true, subtree: true });
    }

    // --- Gallery auto-translate toggle for official & custom themes ---
    if (file === 'gallery.html') {
      const sortEl = document.getElementById('sort') || document.querySelector('main select');
      const bar = sortEl?.parentElement;
      if (bar && !document.getElementById('fc-gal-tr-btn')) {
        let autoTr = false;
        try {
          const s = localStorage.getItem('fc_gallery_autotranslate');
          autoTr = s ? s === 'on' : isEn;
        } catch { autoTr = isEn; }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'fc-gal-tr-btn';
        btn.className = 'btn btn-sm';
        btn.style.cssText = 'height:40px;padding:0 14px;border-radius:999px;white-space:nowrap;';
        const syncBtn = () => {
          btn.setAttribute('aria-pressed', String(autoTr));
          btn.textContent = isEn
            ? (autoTr ? 'Auto-translate: ON' : 'Auto-translate: OFF')
            : (autoTr ? 'Автоперевод: ВКЛ' : 'Автоперевод: ВЫКЛ');
        };
        const trCache = (() => { try { return JSON.parse(localStorage.getItem('fc_tr_cache_v1') || '{}'); } catch { return {}; } })();
        const saveCache = () => { try { localStorage.setItem('fc_tr_cache_v1', JSON.stringify(trCache)); } catch {} };
        const translateCards = async () => {
          if (!autoTr) return;
          const tl = isEn ? 'en' : 'ru';
          const nodes = [...document.querySelectorAll('#grid h3, #grid p, .card h3, .card p')];
          for (const el of nodes) {
            if (el.dataset.fcTrDone === tl) continue;
            const orig = el.dataset.fcOrig || el.textContent.trim();
            if (!orig || orig.length > 300) continue;
            const needs = tl === 'en' ? /[А-Яа-яЁё]/.test(orig) : /[A-Za-z]{3,}/.test(orig);
            if (!needs) continue;
            el.dataset.fcOrig = orig;
            const ck = tl + '|' + orig;
            if (trCache[ck]) { el.textContent = trCache[ck]; el.dataset.fcTrDone = tl; continue; }
            try {
              const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${tl}&dt=t&q=${encodeURIComponent(orig)}`);
              if (!r.ok) continue;
              const data = await r.json();
              const out = Array.isArray(data?.[0]) ? data[0].map((x) => x?.[0] || '').join('').trim() : '';
              if (out) { trCache[ck] = out; el.textContent = out; el.dataset.fcTrDone = tl; saveCache(); }
            } catch {}
          }
        };
        btn.onclick = () => {
          autoTr = !autoTr;
          try { localStorage.setItem('fc_gallery_autotranslate', autoTr ? 'on' : 'off'); } catch {}
          syncBtn();
          if (autoTr) translateCards();
          else document.querySelectorAll('[data-fc-orig]').forEach((el) => { el.textContent = el.dataset.fcOrig; delete el.dataset.fcTrDone; });
        };
        syncBtn();
        bar.append(btn);
        let gt = 0;
        new MutationObserver(() => { clearTimeout(gt); gt = setTimeout(translateCards, 120); }).observe(document.body, { childList: true, subtree: true });
        if (autoTr) setTimeout(translateCards, 300);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
