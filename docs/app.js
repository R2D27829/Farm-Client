(() => {
  'use strict';

  const API = 'https://farmclient-api.farmclient.workers.dev';
  const IS_EN = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // --- Popover polyfill only if missing (MWG navbar) ---
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
  }

  // --- UI accent switch (Новый / Классика) ---
  const uiBtns = $$('.ui-switch button[data-ui]');
  function setUi(mode) {
    const m = mode === 'classic' ? 'classic' : 'new';
    document.documentElement.dataset.ui = m;
    uiBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ui === m)));
    try { localStorage.setItem('fc_site_ui', m); } catch {}
  }
  try {
    const saved = localStorage.getItem('fc_site_ui');
    if (saved) setUi(saved);
  } catch {}
  uiBtns.forEach((b) => b.addEventListener('click', () => setUi(b.dataset.ui)));

  // --- Responsive single-tree navbar (MWG navbar) ---
  const header = $('#site-header');
  const inner = $('#header-inner');
  const menu = $('#site-menu');
  let lastHeaderW = 0;

  function measureNav() {
    if (!header || !inner || !menu) return;
    const wasOpen = menu.matches(':popover-open');
    header.classList.add('is-measuring');
    header.classList.add('is-wide');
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
  }

  if (header && 'ResizeObserver' in window) {
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width ?? 0;
      const isWide = header.classList.contains('is-wide');
      if (isWide || w > lastHeaderW) measureNav();
      lastHeaderW = w;
    });
    ro.observe(header);
    ro.observe(menu);
  }
  measureNav();
  if (document.fonts?.ready) document.fonts.ready.then(measureNav);

  // Close mobile popover when clicking an anchor link
  menu?.addEventListener('click', (e) => {
    if (e.target.closest('a') && !header.classList.contains('is-wide') && typeof menu.hidePopover === 'function') {
      try { menu.hidePopover(); } catch {}
    }
  });

  // --- Hero interactive stage chips (cross-fade swap) ---
  const heroChips = $$('.hero-modules .mod-chip');
  const heroImg = $('#hero-stage-img');
  const heroLabel = $('#hero-stage-label');
  let heroSwapGen = 0;
  heroChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      heroChips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      if (heroLabel && chip.dataset.stageLabel) heroLabel.textContent = chip.dataset.stageLabel;
      if (heroImg && chip.dataset.stageImg) {
        const gen = ++heroSwapGen;
        const nextSrc = chip.dataset.stageImg;
        if (heroImg.getAttribute('src') === nextSrc) return;
        heroImg.classList.add('is-swapping');
        const next = new Image();
        next.onload = () => {
          if (gen !== heroSwapGen) return;
          heroImg.src = nextSrc;
          requestAnimationFrame(() => heroImg.classList.remove('is-swapping'));
        };
        next.onerror = () => { if (gen === heroSwapGen) heroImg.classList.remove('is-swapping'); };
        next.src = nextSrc;
      }
    });
  });

  // --- Before / After comparison slider ---
  const compareBox = $('#compare-box');
  const compareRange = $('#compare-range');
  if (compareBox && compareRange) {
    const syncCompare = () => compareBox.style.setProperty('--pos', compareRange.value + '%');
    const markUsed = () => compareBox.classList.add('is-interacted');
    compareRange.addEventListener('input', () => { syncCompare(); markUsed(); });
    compareRange.addEventListener('pointerdown', markUsed, { once: true });
    syncCompare();
  }

  // --- Subtle scroll reveal ---
  const rvItems = $$('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const rvio = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          rvio.unobserve(e.target);
        }
      }
    }, { threshold: 0.08 });
    rvItems.forEach((el) => rvio.observe(el));
  } else {
    rvItems.forEach((el) => el.classList.add('in'));
  }

  // --- Active section highlight via aria-current (MWG) ---
  const navLinks = $$('#site-menu a[href^="#"]');
  const sections = navLinks.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const a of navLinks) {
          a.setAttribute('aria-current', a.getAttribute('href') === '#' + entry.target.id ? 'true' : 'false');
        }
      }
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  // --- Style preview tablist (keyboard accessible) ---
  const STYLES = [
    { file: 'style-gold', label: 'КЛАССИКА', caption: 'Фирменное золото Farm Client, тёмные панели и спокойный контраст.' },
    { file: 'style-minimal', label: 'МИНИМАЛИЗМ', caption: 'Тихий монохром, чистая сетка и минимум визуального шума.' },
    { file: 'style-apple', label: 'ЯБЛОЧНАЯ', caption: 'Прохладные светло-синие акценты и сдержанная прозрачность.' },
    { file: 'style-ocean', label: 'ОКЕАН', caption: 'Глубокий сине-сланцевый фон и мягкие стальные акценты.' },
  ];
  const tabs = $$('#style-tabs button[role="tab"]');
  const styleImg = $('#style-img');
  const styleBar = $('#style-bar-label');
  const styleCaption = $('#style-caption');
  const stylePanel = $('#style-panel');
  let styleIdx = 0;
  let styleGen = 0;

  function selectStyle(idx, focusTab = false) {
    styleIdx = (idx + STYLES.length) % STYLES.length;
    const item = STYLES[styleIdx];
    const gen = ++styleGen;
    tabs.forEach((t, k) => {
      const active = k === styleIdx;
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
      if (active && focusTab) t.focus();
    });
    if (stylePanel) stylePanel.setAttribute('aria-labelledby', 'tab-' + styleIdx);
    if (styleBar) styleBar.textContent = 'ТЕМА: ' + item.label;
    if (styleCaption) styleCaption.textContent = item.caption;
    if (styleImg) {
      styleImg.classList.add('is-loading');
      const next = new Image();
      next.onload = () => {
        if (gen !== styleGen) return;
        styleImg.src = next.src;
        styleImg.alt = 'Превью темы «' + item.label + '» в лаунчере Farm Client';
        styleImg.classList.remove('is-loading');
      };
      next.onerror = () => {
        if (gen === styleGen) styleImg.classList.remove('is-loading');
      };
      next.src = 'img/' + item.file + '.webp';
    }
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectStyle(idx));
  });
  $('#style-tabs')?.addEventListener('keydown', (e) => {
    let next = styleIdx;
    if (e.key === 'ArrowRight') next++;
    else if (e.key === 'ArrowLeft') next--;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = STYLES.length - 1;
    else return;
    e.preventDefault();
    selectStyle(next, true);
  });
  STYLES.forEach((s) => { new Image().src = 'img/' + s.file + '.webp'; });

  // --- Pricing (loads real funpay-prices.json) ---
  function dayLabel(n) {
    if (n === 0) return 'навсегда';
    const mod10 = n % 10;
    const mod100 = n % 100;
    const word = mod10 === 1 && mod100 !== 11 ? 'день' : (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'дня' : 'дней');
    return '/ ' + n + ' ' + word;
  }

  function checkIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'ico ico-sm');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'm5 12 4 4L19 6');
    svg.append(p);
    return svg;
  }

  async function loadPricing() {
    const grid = $('#plans-grid');
    if (!grid) return;
    try {
      const res = await fetch('funpay-prices.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('prices');
      const data = await res.json();
      const plans = (Array.isArray(data.plans) ? data.plans : []).filter(
        (p) => p && Number.isFinite(Number(p.price)) && Number(p.price) > 0 && !p.off
      );
      for (const p of plans) {
        const card = document.createElement('article');
        card.className = 'plan-card' + (p.id === 'forever' ? ' is-featured' : '');

        const top = document.createElement('div');
        top.className = 'plan-top';
        const h3 = document.createElement('h3');
        h3.textContent = p.title || p.id;
        top.append(h3);
        if (p.id === 'forever') {
          const tag = document.createElement('span');
          tag.className = 'plan-tag';
          tag.textContent = 'Выбор';
          top.append(tag);
        }

        const price = document.createElement('div');
        price.className = 'plan-price';
        price.textContent = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(Number(p.price)) + ' ₽';

        const term = document.createElement('div');
        term.className = 'plan-term';
        term.textContent = dayLabel(Number(p.days));

        const ul = document.createElement('ul');
        ul.className = 'plan-list';
        for (const text of [
          'Все модули Farm Client',
          'Обновления и облачные конфиги',
          p.hwid === false ? 'Без привязки к ПК' : 'Привязка к твоему ПК',
        ]) {
          const li = document.createElement('li');
          li.append(checkIcon(), document.createTextNode(text));
          ul.append(li);
        }

        const a = document.createElement('a');
        a.className = 'btn' + (p.id === 'forever' ? ' btn-primary' : '');
        a.href = /^https:\/\/funpay\.com\/lots\/offer\?id=\d+$/.test(p.url || '') ? p.url : 'https://funpay.com/users/21841334/';
        a.referrerPolicy = 'no-referrer';
        a.textContent = 'Купить на FunPay';

        card.append(top, price, term, ul, a);
        grid.append(card);
      }
    } catch {
      // Trial card remains visible even if JSON cannot load over file://
    }
  }
  loadPricing();

  // --- Downloads (loads real versions.json) ---
  const OS_META = [
    { key: 'windows', label: 'Windows', sub: 'x64 · ARM64 · Legacy', icon: '<path d="M3 4l8-1v8H3zm10-1l8-1v9h-8zM3 13h8v8l-8-1zm10 0h8v9l-8-1z"/>' },
    { key: 'linux', label: 'Linux', sub: 'x64 · ARM64 AppImage', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>' },
    { key: 'mac', label: 'macOS', sub: 'Apple Silicon · Intel DMG', icon: '<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M8 21h8m-4-5v5"/>' },
    { key: 'android', label: 'Android', sub: 'Компаньон (.apk)', icon: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 18h4"/>' },
  ];

  function detectPlatform(name) {
    if (/\.apk$/i.test(name)) return 'android';
    if (/\.exe$/i.test(name)) return 'windows';
    if (/\.(AppImage|deb|rpm)$/i.test(name)) return 'linux';
    if (/\.(dmg|pkg)$/i.test(name)) return 'mac';
    return null;
  }
  function detectArch(name) {
    if (/arm64|aarch64/i.test(name)) return 'ARM64';
    if (/x86_64|x64|amd64/i.test(name)) return 'x64';
    if (/x86/i.test(name)) return 'x86';
    return '';
  }
  function fmtMb(bytes) {
    return Math.round((Number(bytes) || 0) / 1048576) + (IS_EN ? ' MB' : ' МБ');
  }
  function allowedUrl(u) {
    try {
      const url = new URL(u);
      return url.protocol === 'https:' && url.hostname === 'github.com' && url.pathname.startsWith('/R2D27829/Farm-Client/releases/download/');
    } catch { return false; }
  }

  function detectUserOs(hintArch) {
    const ua = navigator.userAgent || '';
    const plt = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const comb = plt + ' ' + ua;
    const isIpad = /MacIntel/i.test(plt) && (navigator.maxTouchPoints || 0) > 1;
    let os = 'windows';
    if (/Android/i.test(ua)) os = 'android';
    else if (isIpad || /iPhone|iPad|iPod/i.test(ua)) os = 'ios';
    else if (/Mac/i.test(comb)) os = 'mac';
    else if (/Linux|X11|CrOS/i.test(comb)) os = 'linux';

    const a = String(hintArch || '').toLowerCase();
    let arch = '';
    if (a === 'arm' || a === 'arm64' || /arm64|aarch64|apple silicon/i.test(comb)) arch = 'ARM64';
    else if (a === 'x86' || a === 'x86_64' || /x86_64|win64|wow64|amd64|x64/i.test(comb)) arch = 'x64';
    return { os, arch };
  }

  function updateHeroDownload(assets, hintArch) {
    const btn = $('#hero-dl');
    const lbl = $('#hero-dl-label');
    const meta = $('#hero-dl-meta');
    if (!btn || !lbl) return;

    const { os, arch } = detectUserOs(hintArch);
    const pick = (list) => {
      if (!list.length) return null;
      const latestVer = list[0].ver;
      const latest = list.filter((x) => x.ver === latestVer);
      if (arch) {
        const match = latest.find((x) => !/legacy/i.test(x.name) && x.arch === arch);
        if (match) return match;
      }
      return latest.find((x) => !/legacy/i.test(x.name) && x.arch === 'x64')
        || latest.find((x) => !/legacy/i.test(x.name))
        || latest[0];
    };

    const byOs = (key) => assets.filter((x) => x.p === key);

    if (os === 'ios') {
      btn.href = '#downloads';
      lbl.textContent = IS_EN ? 'Choose platform' : 'Выбрать систему';
      if (meta) meta.textContent = IS_EN ? 'iOS not supported · Windows · macOS · Linux · Android' : 'iOS не поддерживается · Windows · macOS · Linux · Android';
      return;
    }

    if (os === 'android') {
      const a = pick(byOs('android'));
      if (a) {
        btn.href = a.url;
        lbl.textContent = IS_EN ? 'Download for Android' : 'Скачать для Android';
        if (meta) meta.textContent = `Farm Client v${a.ver} · APK · ${fmtMb(a.size)}`;
        return;
      }
    }

    if (os === 'linux') {
      const a = pick(byOs('linux'));
      if (a) {
        btn.href = a.url;
        lbl.textContent = (IS_EN ? 'Download for Linux' : 'Скачать для Linux') + (a.arch ? ' ' + a.arch : '');
        if (meta) meta.textContent = `Farm Client v${a.ver} · AppImage · ${a.arch || 'Linux'} · ${fmtMb(a.size)}`;
        return;
      }
    }

    if (os === 'mac') {
      const macList = byOs('mac');
      if (macList.length && arch) {
        const latestVer = macList[0].ver;
        const a = macList.find((x) => x.ver === latestVer && x.arch === arch);
        if (a) {
          btn.href = a.url;
          lbl.textContent = (IS_EN ? 'Download for macOS' : 'Скачать для macOS') + ` (${arch === 'ARM64' ? 'Apple Silicon' : 'Intel'})`;
          if (meta) meta.textContent = `Farm Client v${a.ver} · DMG · ${arch} · ${fmtMb(a.size)}`;
          return;
        }
      }
      btn.href = '#downloads';
      lbl.textContent = IS_EN ? 'Choose macOS build' : 'Выбрать сборку macOS';
      if (meta) meta.textContent = macList.length ? `Farm Client v${macList[0].ver} · Intel x64 ${IS_EN ? 'and' : 'и'} Apple Silicon ARM64` : 'Windows · macOS · Linux · Android';
      return;
    }

    // Windows: v1.41.1+ is a full standalone installer with bundled addons
    const winAll = byOs('windows');
    const latestWinVer = winAll[0]?.ver || '';
    const winPool = latestWinVer === '1.38.0'
      ? winAll.filter((x) => x.ver !== '1.38.0')
      : winAll;
    const a = pick(winPool.length ? winPool : winAll);
    if (a) {
      btn.href = a.url;
      lbl.textContent = (IS_EN ? 'Download for Windows' : 'Установить для Windows') + (a.arch ? ' ' + a.arch : '');
      if (meta) {
        meta.textContent = `Farm Client v${a.ver} · ${a.arch || 'x64'} · ${fmtMb(a.size)}`;
      }
    }
  }

  function renderDownloads(releases) {
    const grid = $('#dl-grid');
    if (grid) grid.textContent = '';

    const stable = (Array.isArray(releases) ? releases : [])
      .filter((r) => r && !r.draft && !r.prerelease && !/(alpha|beta|rc|preview)/i.test(r.tag_name || ''))
      .sort((a, b) => Date.parse(b.published_at || 0) - Date.parse(a.published_at || 0));

    const assets = [];
    for (const r of stable) {
      const ver = String(r.tag_name || '').replace(/^v/, '');
      for (const a of (r.assets || [])) {
        const p = detectPlatform(a.name || '');
        if (!p || !allowedUrl(a.browser_download_url)) continue;
        assets.push({ p, ver, name: a.name, arch: detectArch(a.name), size: a.size, url: a.browser_download_url });
      }
    }

    // Immediately detect OS for hero CTA, then refine with high-entropy arch if available
    updateHeroDownload(assets, '');
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      navigator.userAgentData.getHighEntropyValues(['architecture']).then((hv) => {
        if (hv && hv.architecture) updateHeroDownload(assets, hv.architecture);
      }).catch(() => {});
    }

    if (!grid) return;

    for (const meta of OS_META) {
      const group = assets.filter((x) => x.p === meta.key);
      const latestVer = group[0]?.ver || '—';
      const latest = group.filter((x) => x.ver === latestVer);

      const card = document.createElement('article');
      card.className = 'dl-card';

      const head = document.createElement('div');
      head.className = 'dl-os';
      const icoWrap = document.createElement('span');
      icoWrap.className = 'bento-icon';
      icoWrap.setAttribute('aria-hidden', 'true');
      icoWrap.innerHTML = `<svg class="ico ico-sm" viewBox="0 0 24 24">${meta.icon}</svg>`;
      const titleBox = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.textContent = meta.label;
      const small = document.createElement('small');
      small.textContent = 'v' + latestVer + ' · ' + meta.sub;
      titleBox.append(h3, small);
      head.append(icoWrap, titleBox);

      const desc = document.createElement('p');
      desc.className = 'dl-meta';
      desc.textContent = latest.length
        ? (IS_EN ? 'Latest build · ' : 'Актуальная сборка · ') + fmtMb(latest[0].size)
        : (IS_EN ? 'Build not published yet' : 'Сборка пока не опубликована');

      const actions = document.createElement('div');
      actions.className = 'dl-actions';
      for (const item of latest.slice(0, 2)) {
        const a = document.createElement('a');
        a.className = 'btn btn-sm' + (meta.key === 'windows' && item.arch === 'x64' && !/legacy/i.test(item.name) ? ' btn-primary' : '');
        a.href = item.url;
        const lbl = (/legacy/i.test(item.name) ? 'Legacy ' : '') + (item.arch || meta.label) + ' · ' + (IS_EN ? 'Download' : 'Скачать');
        const sp1 = document.createElement('span');
        sp1.textContent = lbl;
        const sp2 = document.createElement('span');
        sp2.className = 'mono';
        sp2.textContent = fmtMb(item.size);
        a.append(sp1, sp2);
        actions.append(a);
      }
      if (meta.key === 'windows' && latestVer === '1.38.0') {
        const fresh = group.find((x) => x.ver === '1.37.1' && x.arch === 'x64' && !/legacy/i.test(x.name));
        if (fresh) {
          const a = document.createElement('a');
          a.className = 'btn btn-sm btn-ghost';
          a.href = fresh.url;
          const sp1 = document.createElement('span');
          sp1.textContent = 'База 1.37.1 · x64';
          const sp2 = document.createElement('span');
          sp2.className = 'mono';
          sp2.textContent = fmtMb(fresh.size);
          a.append(sp1, sp2);
          actions.append(a);
        }
      }

      card.append(head, desc, actions);
      grid.append(card);
    }
  }

  fetch('versions.json').then((r) => r.json()).then(renderDownloads).catch(() => {
    const grid = $('#dl-grid');
    if (grid) {
      grid.innerHTML = '<a class="btn" href="https://github.com/R2D27829/Farm-Client/releases">Открыть релизы на GitHub ↗</a>';
    }
  });

  // --- News (merges news.json + live API) ---
  async function loadNews() {
    const grid = $('#news-grid');
    if (!grid) return;
    const [localRes, apiRes] = await Promise.all([
      fetch('news.json').then((r) => r.json()).catch(() => []),
      fetch(API + '/api/news').then((r) => r.json()).catch(() => []),
    ]);
    const seen = new Set();
    const list = [...(Array.isArray(apiRes) ? apiRes : []), ...(Array.isArray(localRes) ? localRes : [])]
      .filter((x) => {
        if (!x || x.hide) return false;
        const k = String(x.title || '').toLowerCase();
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((a, b) => (!!b.pinned - !!a.pinned) || String(b.date || '').localeCompare(String(a.date || '')))
      .slice(0, 3);

    grid.textContent = '';
    for (const item of list) {
      const card = document.createElement('article');
      card.className = 'news-card';
      const meta = document.createElement('div');
      meta.className = 'news-meta';
      const tag = document.createElement('span');
      tag.textContent = item.tag || 'Новость';
      const date = document.createElement('span');
      date.textContent = item.date || '';
      meta.append(tag, date);
      const h3 = document.createElement('h3');
      h3.textContent = item.title || '';
      const p = document.createElement('p');
      p.textContent = item.text || '';
      card.append(meta, h3, p);
      if (item.url) {
        const a = document.createElement('a');
        a.href = item.url;
        a.textContent = 'Подробнее →';
        card.append(a);
      }
      grid.append(card);
    }
  }
  loadNews();

  // =====================================================================
  // v2.2 — Living Depth, Parallax Snowfall, Tilt, Spotlight & Count-Up
  // =====================================================================
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  // --- Header scroll polish ---
  if (header) {
    const syncHeaderScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
    window.addEventListener('scroll', syncHeaderScroll, { passive: true });
    syncHeaderScroll();
  }

  // --- Scroll-progress fallback (when native animation-timeline: scroll() unavailable) ---
  const scrollProgressEl = $('#scroll-progress');
  if (scrollProgressEl && !prefersReduced && !CSS.supports('animation-timeline', 'scroll()')) {
    const syncProgress = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressEl.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / max))})`;
    };
    window.addEventListener('scroll', syncProgress, { passive: true });
    syncProgress();
  }

  // --- Stats count-up once visible ---
  const statEls = $$('.stat-cell b[data-count]');
  if (statEls.length && !prefersReduced && 'IntersectionObserver' in window) {
    const countIO = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        countIO.unobserve(el);
        const target = Number(el.dataset.count) || 0;
        const suffix = el.dataset.suffix || '';
        const t0 = performance.now();
        const dur = target >= 50 ? 780 : 520;
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.round(target * eased);
          el.textContent = (p >= 1 ? target : val) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.45 });
    statEls.forEach((el) => countIO.observe(el));
  }

  // --- Pause/Play toggle for snow & ambient effects (WCAG 2.2.2) ---
  const fxToggle = $('#fx-toggle');
  const fxLabel = $('#fx-toggle-label');
  let fxEnabled = !prefersReduced;
  try {
    const savedFx = localStorage.getItem('fc_site_fx');
    if (savedFx === 'off') fxEnabled = false;
    else if (savedFx === 'on' && !prefersReduced) fxEnabled = true;
  } catch {}

  let startSnow = () => {};
  let stopSnow = () => {};
  let spawnBurst = () => {};

  function applyFxState(persist = false) {
    document.documentElement.dataset.fx = fxEnabled ? 'on' : 'off';
    if (fxLabel) {
      const txt = fxEnabled ? (IS_EN ? 'Snow · pause' : 'Снег · пауза') : (IS_EN ? 'Snow · on' : 'Снег · вкл');
      fxLabel.textContent = txt;
      if (fxToggle) fxToggle.setAttribute('aria-label', txt);
    }
    if (fxEnabled) startSnow();
    else stopSnow();
    if (persist) {
      try { localStorage.setItem('fc_site_fx', fxEnabled ? 'on' : 'off'); } catch {}
    }
  }

  if (fxToggle) {
    fxToggle.addEventListener('click', () => {
      fxEnabled = !fxEnabled;
      applyFxState(true);
      if (fxEnabled) {
        const r = fxToggle.getBoundingClientRect();
        spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 18);
      }
    });
  }

  // Subtle easter egg burst when clicking the version pill
  $('.version-pill')?.addEventListener('click', (e) => {
    if (!fxEnabled) return;
    const r = e.currentTarget.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 20);
  });

  // --- Ambient cursor glow & card specular spotlight ---
  const cursorGlow = $('#cursor-glow');
  const heroFrame = $('#hero-frame');
  let glowX = -400, glowY = -400, glowTx = -400, glowTy = -400, glowRaf = 0;
  let tiltRx = 0, tiltRy = 0, tiltTrx = 0, tiltTry = 0;

  if (finePointer && !prefersReduced) {
    const animatePointerFX = () => {
      glowRaf = 0;
      let keepGoing = false;
      if (cursorGlow && fxEnabled) {
        const dx = glowTx - glowX;
        const dy = glowTy - glowY;
        glowX += dx * 0.14;
        glowY += dy * 0.14;
        cursorGlow.style.transform = `translate3d(${glowX.toFixed(1)}px, ${glowY.toFixed(1)}px, 0)`;
        if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) keepGoing = true;
      }
      if (heroFrame) {
        const drx = tiltTrx - tiltRx;
        const dry = tiltTry - tiltRy;
        tiltRx += drx * 0.12;
        tiltRy += dry * 0.12;
        heroFrame.style.setProperty('--rx', `${tiltRx.toFixed(2)}deg`);
        heroFrame.style.setProperty('--ry', `${tiltRy.toFixed(2)}deg`);
        if (Math.abs(drx) > 0.02 || Math.abs(dry) > 0.02) keepGoing = true;
      }
      if (keepGoing) glowRaf = requestAnimationFrame(animatePointerFX);
    };

    const kickPointerFX = () => { if (!glowRaf) glowRaf = requestAnimationFrame(animatePointerFX); };

    window.addEventListener('pointermove', (e) => {
      glowTx = e.clientX;
      glowTy = e.clientY;
      if (cursorGlow && fxEnabled) {
        cursorGlow.classList.add('is-active');
        kickPointerFX();
      }
      const card = e.target.closest('.bento-card, .plan-card, .dl-card, .news-card, .step-card, .extra-item, .final-cta');
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(0)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(0)}px`);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => cursorGlow?.classList.remove('is-active'));

    if (heroFrame) {
      heroFrame.addEventListener('pointermove', (e) => {
        if (!fxEnabled || e.target.closest('.hero-modules')) {
          tiltTrx = 0;
          tiltTry = 0;
          heroFrame.style.setProperty('--glare', '0');
          kickPointerFX();
          return;
        }
        const r = heroFrame.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        tiltTry = (px - 0.5) * 4.4;
        tiltTrx = (0.5 - py) * 3.4;
        heroFrame.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        heroFrame.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        heroFrame.style.setProperty('--glare', '1');
        kickPointerFX();
      }, { passive: true });

      heroFrame.addEventListener('pointerleave', () => {
        tiltTrx = 0;
        tiltTry = 0;
        heroFrame.style.setProperty('--glare', '0');
        kickPointerFX();
      });
    }
  }

  // --- 3-layer Parallax Snowfall Canvas (+ subtle warm-gold Farm Client motes) ---
  const snowCanvas = $('#snow-canvas');
  if (snowCanvas && snowCanvas.getContext) {
    const ctx = snowCanvas.getContext('2d', { alpha: true });
    let vw = 0, vh = 0, dpr = 1;
    let flakes = [];
    let sparks = [];
    let snowRaf = 0;
    let lastTs = 0;
    let windTarget = 0, wind = 0;
    let lastScrollY = window.scrollY;

    // Pre-rendered soft bokeh sprites for near snow & gold motes (zero per-frame blur)
    function makeSprite(rgb, size = 32) {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d');
      const mid = size / 2;
      const grad = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
      grad.addColorStop(0, `rgba(${rgb}, 0.95)`);
      grad.addColorStop(0.35, `rgba(${rgb}, 0.45)`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    }
    const snowSprite = makeSprite('232, 238, 248', 32);
    const goldSprite = makeSprite('228, 186, 98', 32);

    function makeFlake(randomY = true) {
      const r = Math.random();
      const layer = r < 0.56 ? 0 : (r < 0.88 ? 1 : 2);
      const isGold = layer < 2 && Math.random() < 0.11;
      const radius = layer === 0 ? 0.8 + Math.random() * 0.7 : (layer === 1 ? 1.5 + Math.random() * 1.1 : 3.2 + Math.random() * 2.4);
      const speedY = layer === 0 ? 14 + Math.random() * 14 : (layer === 1 ? 26 + Math.random() * 20 : 44 + Math.random() * 24);
      const alpha = isGold
        ? (0.22 + Math.random() * 0.24)
        : (layer === 0 ? 0.14 + Math.random() * 0.16 : (layer === 1 ? 0.24 + Math.random() * 0.22 : 0.17 + Math.random() * 0.17));
      return {
        x: Math.random() * vw,
        y: randomY ? Math.random() * vh : -16,
        layer,
        isGold,
        radius,
        speedY,
        swayAmp: 6 + Math.random() * (layer === 2 ? 24 : 14),
        swayFreq: 0.4 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        parallax: layer === 0 ? 0.14 : (layer === 1 ? 0.36 : 0.68),
        alpha,
      };
    }

    function resizeSnow() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      vw = window.innerWidth;
      vh = window.innerHeight;
      snowCanvas.width = Math.floor(vw * dpr);
      snowCanvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(42, Math.min(115, Math.round((vw * vh) / 14500)));
      if (!flakes.length) {
        flakes = Array.from({ length: count }, () => makeFlake(true));
      } else if (flakes.length < count) {
        while (flakes.length < count) flakes.push(makeFlake(true));
      } else {
        flakes.length = count;
      }
    }

    spawnBurst = (x, y, count = 18) => {
      if (!fxEnabled) return;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 45 + Math.random() * 115;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.55,
          size: 2.2 + Math.random() * 3.4,
          isGold: Math.random() < 0.55,
        });
      }
      if (!snowRaf) {
        lastTs = performance.now();
        snowRaf = requestAnimationFrame(drawSnow);
      }
    };

    function drawSnow(ts) {
      if (!fxEnabled || document.hidden) {
        snowRaf = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const t = ts * 0.001;

      const sy = window.scrollY;
      const dScroll = Math.max(-90, Math.min(90, sy - lastScrollY));
      lastScrollY = sy;

      wind += (windTarget - wind) * 0.04;
      ctx.clearRect(0, 0, vw, vh);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt - dScroll * f.parallax;
        f.x += (wind * (f.layer + 1) * 0.45 + Math.sin(t * f.swayFreq + f.phase) * f.swayAmp) * dt;

        if (f.y > vh + 18) { f.y = -14; f.x = Math.random() * vw; }
        else if (f.y < -20) { f.y = vh + 12; f.x = Math.random() * vw; }
        if (f.x > vw + 18) f.x = -14;
        else if (f.x < -18) f.x = vw + 14;

        ctx.globalAlpha = f.alpha;
        if (f.layer === 2 || f.isGold) {
          const s = f.radius * (f.layer === 2 ? 3.2 : 3.8);
          ctx.drawImage(f.isGold ? goldSprite : snowSprite, f.x - s / 2, f.y - s / 2, s, s);
        } else {
          ctx.fillStyle = '#e9eef7';
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Delicate burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) { sparks.splice(i, 1); continue; }
        p.vy += 120 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const k = 1 - p.life / p.maxLife;
        ctx.globalAlpha = k * 0.9;
        const s = p.size * (2.6 + k);
        ctx.drawImage(p.isGold ? goldSprite : snowSprite, p.x - s / 2, p.y - s / 2, s, s);
      }

      ctx.globalAlpha = 1;
      snowRaf = requestAnimationFrame(drawSnow);
    }

    startSnow = () => {
      if (!vw) resizeSnow();
      lastScrollY = window.scrollY;
      if (!snowRaf && !document.hidden) {
        lastTs = performance.now();
        snowRaf = requestAnimationFrame(drawSnow);
      }
    };
    stopSnow = () => {
      if (snowRaf) { cancelAnimationFrame(snowRaf); snowRaf = 0; }
      sparks = [];
      ctx.clearRect(0, 0, vw, vh);
    };

    window.addEventListener('resize', resizeSnow, { passive: true });
    if (finePointer) {
      window.addEventListener('pointermove', (e) => {
        windTarget = ((e.clientX / Math.max(1, vw)) - 0.5) * 42;
      }, { passive: true });
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (snowRaf) { cancelAnimationFrame(snowRaf); snowRaf = 0; } }
      else if (fxEnabled) startSnow();
    });

    resizeSnow();
  }

  applyFxState(false);
})();
