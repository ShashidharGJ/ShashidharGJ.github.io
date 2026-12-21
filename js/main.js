/* =========================================================
   Shashidhar G J · Portfolio

   Renders projects (data/projects.json) and résumé sections
   (data/resume.json), draws each project's cover art as an
   SVG, and runs the small interactions. No dependencies.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* Dates. Jobs and projects can carry `start` / `end` (YYYY-MM-DD) so the page
     changes on its own: before `start` a role shows as upcoming, after `end`
     "Present" becomes the end month. In the HTML, [data-from] shows from that
     date and [data-until] hides from that date. */
  const TODAY = new Date().toLocaleDateString('en-CA');
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = iso => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
  const isUpcoming = x => !!x.start && TODAY < x.start;
  const hasEnded = x => !!x.end && TODAY > x.end;
  const periodOf = x => (isUpcoming(x) ? `From ${monthLabel(x.start)}` : hasEnded(x) && x.period ? x.period.replace('Present', monthLabel(x.end)) : (x.period || ''));
  $$('[data-from]').forEach(el => { el.hidden = TODAY < el.dataset.from; });
  $$('[data-until]').forEach(el => { el.hidden = TODAY >= el.dataset.until; });

  const esc = (s = '') => String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const icon = (id, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

  /* =========================================================
     THEME (the saved choice is applied in <head> before paint)
     ========================================================= */
  const themeBtn = $('#theme-toggle');
  const metaTheme = $('meta[name="theme-color"]');
  const syncThemeUI = () => {
    const dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    metaTheme.setAttribute('content', dark ? '#111213' : '#f7f7f8');
  };
  syncThemeUI();
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* private mode */ }
    syncThemeUI();
  });


  /* =========================================================
     NAV: mobile menu, scrolled state, scroll spy
     ========================================================= */
  const nav = $('#nav');
  const burger = $('#nav-burger');
  const links = $('#nav-links');
  const setMenu = open => {
    links.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const navLinks = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${en.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });
  }

  /* =========================================================
     HERO: pixel word types in, artefacts drift on scroll
     ========================================================= */
  const pixel = $('#hero-pixel');
  if (pixel && !reduced) {
    const word = pixel.textContent;
    pixel.innerHTML = `<span class="sr">${esc(word)}</span>` + [...word].map(c => `<span class="ch" aria-hidden="true">${esc(c)}</span>`).join('');
    const chars = $$('.ch', pixel);
    let i = 0;
    const tick = () => {
      if (i > 0) chars[i - 1].classList.remove('caret');
      chars[i].classList.add('on', 'caret');
      i += 1;
      if (i < chars.length) setTimeout(tick, 95 + Math.random() * 60);
      else setTimeout(() => chars[i - 1].classList.remove('caret'), 2600);
    };
    setTimeout(tick, 650);
  }

  const arts = $$('.art[data-depth]');
  const clockPill = $('.clock');
  const wide = window.matchMedia('(min-width: 1221px)');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 8);
    clockPill.classList.toggle('is-on', y > window.innerHeight * 0.7);
    if (!reduced && wide.matches) {
      arts.forEach(el => { el.style.translate = `0 ${(-y * parseFloat(el.dataset.depth)).toFixed(1)}px`; });
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  wide.addEventListener?.('change', () => { if (!wide.matches) arts.forEach(el => { el.style.translate = ''; }); onScroll(); });
  onScroll();

  /* Marquee: duplicate the track once so translateX(-50%) loops seamlessly. */
  const track = $('.marquee__track');
  if (track) {
    [...track.children].forEach(li => {
      const c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
  }

  /* =========================================================
     REVEALS
     ========================================================= */
  let revealIO = null;
  const reveal = els => {
    if (reduced || !revealIO) { els.forEach(el => el.classList.add('is-in')); return; }
    els.forEach(el => revealIO.observe(el));
  };
  if ('IntersectionObserver' in window && !reduced) {
    revealIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        revealIO.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  }
  /* Stagger siblings that share a parent. */
  $$('[data-reveal]').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
    el.style.setProperty('--rd', `${Math.min(sibs.indexOf(el), 5) * 80}ms`);
  });
  reveal($$('[data-reveal]'));

  /* =========================================================
     CLOCK, YEAR, COPY EMAIL, TOAST
     ========================================================= */
  $('#year').textContent = new Date().getFullYear();
  const clock = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
  const setClock = () => { clock.textContent = fmt.format(new Date()); };
  setClock();
  setInterval(setClock, 20000);

  const toastEl = $('#toast');
  let toastTimer;
  const toast = msg => {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2200);
  };

  const copyBtn = $('#copy-email');
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.classList.add('is-copied');
      toast('Email copied to clipboard');
      setTimeout(() => copyBtn.classList.remove('is-copied'), 2200);
    } catch (e) {
      window.location.href = `mailto:${email}`;
    }
  });

  /* =========================================================
     COVER ART
     Each project has a `cover` key. The art is drawn from a
     seeded random generator so it looks the same on every visit.
     viewBox is 240 x 290.
     ========================================================= */
  const seeded = str => {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  let uid = 0;
  const SANS = 'font-family="Overused Grotesk, sans-serif"';
  const MONO = 'font-family="IBM Plex Mono, monospace"';
  const PIX = 'font-family="Departure Mono, monospace"';
  const SERIF = 'font-family="Georgia, Times New Roman, serif"';

  const frame = (bg, inner, mark = 'rgba(0,0,0,.55)') => {
    const id = `n${uid++}`;
    return `<svg viewBox="0 0 240 290" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <defs><filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0"/></filter></defs>
      <rect width="240" height="290" fill="${bg}"/>
      ${inner}
      <text x="18" y="276" ${MONO} font-size="8.5" letter-spacing="1.5" fill="${mark}">SGJ</text>
      <rect width="240" height="290" filter="url(#${id})" opacity=".22"/>
      <rect x=".75" y=".75" width="238.5" height="288.5" rx="7" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="1.5"/>
    </svg>`;
  };

  const covers = {
    /* Open-source repos: owner/name, a CI line and a contribution-style grid. */
    repo(seed) {
      const r = seeded(seed); const name = String(seed); const ink = '#1d1d1d';
      let cells = '';
      for (let row = 0; row < 7; row++) for (let col = 0; col < 22; col++) {
        const v = r();
        if (v < 0.62) cells += `<rect x="${14 + col * 9.6}" y="${176 + row * 9.6}" width="8" height="8" rx="1.6" fill="${ink}" opacity="${(0.08 + v * 0.9).toFixed(2)}"/>`;
      }
      const fs = name.length > 12 ? 24 : name.length > 9 ? 28 : 34;
      return frame('#f3f0e8', `
        <text x="18" y="38" ${MONO} font-size="9" letter-spacing="1.6" fill="rgba(0,0,0,.55)">SHASHIDHARGJ /</text>
        <text x="18" y="82" ${SANS} font-weight="600" font-size="${fs}" letter-spacing="-1.2" fill="${ink}">${esc(name)}</text>
        <text x="18" y="112" ${MONO} font-size="9.5" fill="#1f9d5c">✓ tests passing · MIT</text>
        <rect x="18" y="128" width="118" height="1" fill="rgba(0,0,0,.2)"/>
        ${cells}`);
    },
    /* 207 checks = a 23 x 9 grid; a few fail, a few need review. */
    checks(seed) {
      const r = seeded(seed); const ink = '#25301a';
      let cells = '';
      for (let row = 0; row < 9; row++) for (let col = 0; col < 23; col++) {
        const v = r();
        const fill = v < 0.05 ? '#c8432b' : v < 0.15 ? '#f2c94c' : ink;
        const op = fill === ink ? (0.55 + r() * 0.35).toFixed(2) : '1';
        cells += `<rect x="${(15 + col * 9.15).toFixed(2)}" y="${(146 + row * 9.15).toFixed(2)}" width="7.4" height="7.4" rx="1" fill="${fill}" opacity="${op}"/>`;
      }
      return frame('#8e9b78', `
        <text x="18" y="50" ${SANS} font-weight="600" font-size="33" letter-spacing="-1.4" fill="${ink}">Website</text>
        <text x="18" y="84" ${SANS} font-weight="600" font-size="33" letter-spacing="-1.4" fill="${ink}">audit</text>
        <text x="18" y="112" ${MONO} font-size="9" letter-spacing="2" fill="${ink}" opacity=".75">15 SECTIONS</text>
        ${cells}
        <text x="222" y="246" ${PIX} font-size="13" text-anchor="end" fill="${ink}">207/207</text>`, 'rgba(37,48,26,.7)');
    },

    /* Many candidate keywords converge onto fewer pages. */
    fanin(seed) {
      const r = seeded(seed); const ink = '#163f86';
      const mids = Array.from({ length: 9 }, (_, i) => ({ x: 26 + i * 23.5, y: 206 }));
      const ends = [{ x: 64, y: 252 }, { x: 120, y: 252 }, { x: 176, y: 252 }];
      let lines = ''; let dots = '';
      for (let i = 0; i < 90; i++) {
        const x = 14 + r() * 212; const y = 112 + r() * 54;
        const m = mids.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
        lines += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${m.x}" y2="${m.y}" stroke="${ink}" stroke-width=".55" opacity=".38"/>`;
        dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="${ink}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
      }
      mids.forEach(m => {
        const e = ends.reduce((a, b) => (Math.abs(b.x - m.x) < Math.abs(a.x - m.x) ? b : a));
        lines += `<line x1="${m.x}" y1="${m.y}" x2="${e.x}" y2="${e.y}" stroke="${ink}" stroke-width=".9" opacity=".6"/>`;
        dots += `<circle cx="${m.x}" cy="${m.y}" r="3" fill="${ink}"/>`;
      });
      ends.forEach(e => { dots += `<rect x="${e.x - 5}" y="${e.y - 5}" width="10" height="10" rx="1.5" fill="#f4f8ff" stroke="${ink}" stroke-width="1.4"/>`; });
      return frame('#9db7d8', `
        <text x="18" y="60" ${SERIF} font-style="italic" font-size="42" letter-spacing="-1" fill="${ink}">Halcyon</text>
        <text x="20" y="84" ${MONO} font-size="9" letter-spacing="2" fill="${ink}" opacity=".8">KEYWORD MAP · 400K URLS</text>
        ${lines}${dots}`, 'rgba(22,63,134,.7)');
    },

    /* Pages with retrieved passages highlighted. */
    retrieval(seed) {
      const r = seeded(seed); const ink = '#2d1650';
      const page = (x, y, rot, hi) => {
        let ls = '';
        for (let k = 0; k < 11; k++) {
          const w = 50 + r() * 46; const hl = hi.includes(k);
          ls += `<rect x="${x + 12}" y="${y + 18 + k * 9.5}" width="${w.toFixed(1)}" height="${hl ? 6 : 3}" rx="1" fill="${hl ? '#f6e05e' : ink}" opacity="${hl ? 1 : 0.22}"/>`;
        }
        return `<g transform="rotate(${rot} ${x + 60} ${y + 70})"><rect x="${x}" y="${y}" width="120" height="140" rx="4" fill="#f3ecfa" stroke="${ink}" stroke-opacity=".5"/>${ls}</g>`;
      };
      return frame('#a780d4', `
        ${page(22, 30, -8, [])}${page(54, 22, 2, [3])}${page(86, 36, 9, [1, 6, 7])}
        <rect x="40" y="196" width="128" height="26" rx="3" fill="#2d1650" opacity=".88"/>
        <text x="52" y="214" ${PIX} font-size="13" fill="#f3ecfa">bm25 + faiss</text>
        <rect x="92" y="230" width="110" height="26" rx="3" fill="#2d1650" opacity=".88"/>
        <text x="104" y="248" ${PIX} font-size="13" fill="#f6e05e">grounded</text>`, 'rgba(45,22,80,.75)');
    },

    /* Six tools on one platform. */
    tiles() {
      const ink = '#2a2306';
      const glyphs = [
        (x, y) => `<rect x="${x + 12}" y="${y + 26}" width="7" height="12" fill="${ink}"/><rect x="${x + 23}" y="${y + 18}" width="7" height="20" fill="${ink}"/><rect x="${x + 34}" y="${y + 10}" width="7" height="28" fill="${ink}"/>`,
        (x, y) => `<circle cx="${x + 25}" cy="${y + 22}" r="10" fill="none" stroke="${ink}" stroke-width="2"/><line x1="${x + 32}" y1="${y + 29}" x2="${x + 40}" y2="${y + 37}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
        (x, y) => [0, 1, 2, 3].map(k => `<rect x="${x + 10}" y="${y + 10 + k * 7.5}" width="${[34, 24, 30, 18][k]}" height="3.4" rx="1" fill="${ink}"/>`).join(''),
        (x, y) => `<path d="M${x + 10} ${y + 34} L${x + 20} ${y + 22} L${x + 28} ${y + 28} L${x + 42} ${y + 12}" fill="none" stroke="${ink}" stroke-width="2.2"/>`,
        (x, y) => [0, 1, 2].map(a => [0, 1, 2].map(b => `<rect x="${x + 12 + a * 10}" y="${y + 9 + b * 10}" width="7" height="7" fill="${ink}" opacity="${(a + b) % 2 ? 0.35 : 1}"/>`).join('')).join(''),
        (x, y) => `<path d="M${x + 12} ${y + 24} h24 M${x + 28} ${y + 16} l8 8 -8 8" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
      ];
      let t = '';
      for (let i = 0; i < 6; i++) {
        const x = 20 + (i % 3) * 68; const y = 148 + Math.floor(i / 3) * 56;
        t += `<rect x="${x}" y="${y}" width="60" height="48" rx="4" fill="#fff6c8" stroke="${ink}" stroke-width="1.3"/>${glyphs[i](x + 4, y)}`;
      }
      return frame('#f2cf45', `
        <text x="18" y="56" ${SERIF} font-size="40" letter-spacing="-1" fill="${ink}">SEO Suite</text>
        <text x="20" y="104" ${PIX} font-size="34" fill="${ink}">V2</text>
        <path d="M18 116 C 34 108, 48 124, 64 114 S 92 110, 100 116" fill="none" stroke="#d1352b" stroke-width="3" stroke-linecap="round"/>
        ${t}`, 'rgba(42,35,6,.7)');
    },

    /* Overlapping posterior densities. */
    posterior(seed) {
      const r = seeded(seed); const light = '#fff1ec';
      let curves = '';
      for (let k = 0; k < 5; k++) {
        const mu = 50 + r() * 140; const sd = 12 + r() * 24; const h = 40 + r() * 70;
        let d = `M14 236`;
        for (let x = 14; x <= 226; x += 3) d += ` L${x} ${(236 - h * Math.exp(-((x - mu) ** 2) / (2 * sd * sd))).toFixed(1)}`;
        d += ' L226 236 Z';
        curves += `<path d="${d}" fill="${light}" fill-opacity=".16" stroke="${light}" stroke-width="1.3"/>`;
      }
      let ticks = '';
      for (let x = 14; x <= 226; x += 21.2) ticks += `<line x1="${x.toFixed(1)}" y1="236" x2="${x.toFixed(1)}" y2="241" stroke="${light}" stroke-width="1"/>`;
      return frame('#d9827a', `
        <text x="18" y="58" ${SERIF} font-style="italic" font-size="38" letter-spacing="-.5" fill="${light}">Marketing</text>
        <text x="18" y="96" ${SERIF} font-style="italic" font-size="38" letter-spacing="-.5" fill="${light}">mix</text>
        <text x="20" y="120" ${MONO} font-size="9" letter-spacing="2" fill="${light}" opacity=".85">POSTERIOR · MCMC</text>
        ${curves}
        <line x1="14" y1="236" x2="226" y2="236" stroke="${light}" stroke-width="1.4"/>${ticks}`, 'rgba(255,241,236,.8)');
    },

    /* A conversation that ends in a report. */
    chat() {
      const cream = '#fff0e0'; const ink = '#3b1503';
      const bars = [18, 30, 22, 38, 28, 44].map((h, i) => `<rect x="${108 + i * 15}" y="${234 - h}" width="9" height="${h}" fill="${cream}"/>`).join('');
      return frame('#e8731f', `
        <text x="120" y="56" ${SERIF} font-weight="700" font-size="30" letter-spacing="3" text-anchor="middle" fill="${cream}">REPORT</text>
        <text x="120" y="80" ${SERIF} font-style="italic" font-size="20" text-anchor="middle" fill="${cream}">~ on demand ~</text>
        <rect x="20" y="104" width="150" height="40" rx="12" fill="${cream}"/>
        <rect x="34" y="117" width="96" height="4" rx="2" fill="${ink}" opacity=".5"/><rect x="34" y="127" width="68" height="4" rx="2" fill="${ink}" opacity=".3"/>
        <path d="M30 144 l-6 10 l14 -10z" fill="${cream}"/>
        <rect x="88" y="160" width="134" height="88" rx="12" fill="${ink}" opacity=".9"/>
        <path d="M206 248 l8 10 l-2 -10z" fill="${ink}" opacity=".9"/>
        <rect x="100" y="172" width="70" height="4" rx="2" fill="${cream}" opacity=".7"/>
        ${bars}`, 'rgba(255,240,224,.8)');
    },

    /* Observed series vs counterfactual after an intervention. */
    causal(seed) {
      const r = seeded(seed); const light = '#d9fbf7'; const ink = '#063b3d';
      const cut = 150; let obs = []; let cf = []; let v = 0;
      for (let x = 14; x <= 226; x += 6) {
        v += (r() - 0.5) * 7; v = Math.max(-14, Math.min(14, v));
        const base = 214 + v; const lift = x > cut ? (x - cut) * 0.42 : 0;
        obs.push(`${x},${(base - lift).toFixed(1)}`);
        if (x >= cut) cf.push(`${x},${base.toFixed(1)}`);
      }
      const band = `M${cf.join(' L')} L${obs.filter(p => +p.split(',')[0] >= cut).reverse().join(' L')} Z`;
      let grid = '';
      for (let y = 160; y <= 250; y += 18) grid += `<line x1="14" y1="${y}" x2="226" y2="${y}" stroke="${ink}" stroke-opacity=".2" stroke-width=".8"/>`;
      return frame('#1fa6a8', `
        <text x="18" y="56" ${PIX} font-size="34" fill="${light}">CAUSAL</text>
        <text x="18" y="92" ${PIX} font-size="34" fill="${light}">IMPACT</text>
        <text x="20" y="116" ${MONO} font-size="9" letter-spacing="2" fill="${light}" opacity=".85">~1,500 TARGET URLS</text>
        ${grid}
        <path d="${band}" fill="${light}" fill-opacity=".22"/>
        <polyline points="${cf.join(' ')}" fill="none" stroke="${ink}" stroke-width="1.6" stroke-dasharray="4 3"/>
        <polyline points="${obs.join(' ')}" fill="none" stroke="${light}" stroke-width="2"/>
        <line x1="${cut}" y1="146" x2="${cut}" y2="254" stroke="${light}" stroke-width="1.2" stroke-dasharray="2 3"/>`, 'rgba(217,251,247,.8)');
    },

    /* A supervisor routing to three specialist agents and their tools. */
    tree() {
      const light = '#f2f2f2';
      const cols = ['#ff6b6b', '#ffd166', '#4ecdc4'];
      const agents = [{ x: 44, l: 'perf' }, { x: 120, l: 'index' }, { x: 196, l: 'schema' }];
      const tools = [['psi', 'crux'], ['robots', 'sitemap'], ['render', 'json-ld']];
      let g = '';
      agents.forEach((a, i) => {
        g += `<line x1="120" y1="152" x2="${a.x}" y2="186" stroke="${cols[i]}" stroke-width="1.4"/>`;
        tools[i].forEach((t, j) => {
          const tx = a.x + (j ? 18 : -18);
          for (let k = -2; k <= 2; k++) g += `<line x1="${a.x}" y1="200" x2="${tx + k * 3}" y2="246" stroke="${cols[i]}" stroke-width=".7" opacity=".55"/>`;
          g += `<text x="${tx}" y="258" ${MONO} font-size="7.5" text-anchor="middle" fill="${cols[i]}">${t}</text>`;
        });
        g += `<rect x="${a.x - 26}" y="186" width="52" height="16" rx="8" fill="#1c1c1e" stroke="${cols[i]}" stroke-width="1.2"/><text x="${a.x}" y="197.5" ${MONO} font-size="8.5" text-anchor="middle" fill="${light}">${a.l}</text>`;
      });
      return frame('#1c1c1e', `
        <text x="18" y="54" ${SANS} font-weight="600" font-size="31" letter-spacing="-1.2" fill="${light}">Diagnosis</text>
        <text x="18" y="88" ${SANS} font-weight="600" font-size="31" letter-spacing="-1.2" fill="${light}">agent</text>
        <rect x="80" y="134" width="80" height="20" rx="4" fill="${light}"/>
        <text x="120" y="148" ${MONO} font-size="9" text-anchor="middle" fill="#1c1c1e">supervisor</text>
        ${g}`, 'rgba(242,242,242,.6)');
    },

    /* SQL in a terminal, with a block-pixel field underneath. */
    sql(seed) {
      const r = seeded(seed); const g = '#31d07a';
      let px = '';
      for (let row = 0; row < 11; row++) for (let col = 0; col < 26; col++) {
        if (r() < 0.1 + row * 0.07) px += `<rect x="${12 + col * 8.2}" y="${170 + row * 8.2}" width="7.2" height="7.2" fill="${g}" opacity="${(0.35 + r() * 0.65).toFixed(2)}"/>`;
      }
      return frame('#0e0f0e', `
        <text ${PIX} font-size="17" fill="${g}">
          <tspan x="18" y="44">SELECT</tspan><tspan x="34" y="66">answer,</tspan><tspan x="34" y="88">chart</tspan>
          <tspan x="18" y="110">FROM</tspan><tspan x="34" y="132">warehouse;</tspan>
        </text>
        <text x="18" y="156" ${MONO} font-size="8.5" fill="${g}" opacity=".6">-- dry run ok · under cost cap</text>
        ${px}`, 'rgba(49,208,122,.75)');
    },
  };
  const drawCover = (key, seed) => (covers[key] || covers.checks)(seed || key);

  /* Mini covers in the hero. */
  $$('.mini[data-cover]').forEach(el => { el.innerHTML = drawCover(el.dataset.cover, `hero-${el.dataset.cover}`); });

  /* =========================================================
     PROJECTS
     ========================================================= */
  const STATUS = {
    live: { label: 'In production', cls: 'tag--live' },
    shipped: { label: 'Shipped', cls: 'tag--shipped' },
    building: { label: 'Building', cls: 'tag--building' },
  };
  const statusTag = s => (STATUS[s] ? `<span class="tag ${STATUS[s].cls}"><i></i>${STATUS[s].label}</span>` : '');
  const shortOrg = o => (o === 'Brainlabs Digital' ? 'Brainlabs' : o);

  let projects = [];
  const grid = $('#work-grid');

  const chipFor = p => {
    if (p.metrics && p.metrics.length) return p.metrics.slice(0, 2).map(m => `<b>${esc(m.value)}</b> ${esc(m.short || m.label)}`).join(' · ');
    return (p.stack || []).slice(0, 3).map(esc).join(' · ');
  };

  const cardHTML = (p, i) => `
    <article class="card" data-color="${esc(p.color || 'sage')}" data-group="${esc(p.group || 'work')}" id="project-${esc(p.id)}" style="--i:${Math.min(i, 8) * 60}ms">
      <div class="cover"><div class="cover__face">${drawCover(p.cover, p.id)}</div></div>
      <div class="card__meta">${statusTag(p.status)}<span class="card__org">${esc(shortOrg(p.org || ''))}${periodOf(p) ? ` · ${esc(periodOf(p))}` : ''}</span></div>
      <h3 class="card__title">${esc(p.title)}</h3>
      ${p.highlights && p.highlights.length ? `<ul class="card__list">${p.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>` : `<p class="card__list">${esc(p.tagline || '')}</p>`}
      ${chipFor(p) ? `<p class="card__chip">${chipFor(p)}</p>` : ''}
      <div class="card__foot">
        <button type="button" class="card__open" data-open="${esc(p.id)}" aria-haspopup="dialog">Open<span class="sr">: ${esc(p.title)}</span></button>
        ${icon('i-arrow')}
      </div>
    </article>`;

  /* Open-source projects get a compact repo card; the theme drives the filter chips. */
  const THEMES = { agents: 'Agents', rag: 'RAG', guardrails: 'Guardrails', evals: 'Evals & testing', data: 'Data', 'fine-tuning': 'Fine-tuning' };

  const repoCardHTML = (p, i) => `
    <article class="repo" data-color="${esc(p.color || 'sage')}" data-group="${esc(p.group || 'personal')}" data-topic="${esc(p.theme || '')}" id="project-${esc(p.id)}" style="--i:${Math.min(i, 8) * 60}ms">
      <div class="repo__top">
        <span class="repo__theme"><i aria-hidden="true"></i>${esc(THEMES[p.theme] || 'Project')}</span>
        <span class="repo__when">${p.status === 'building' ? 'Building' : esc(p.period || '')}</span>
      </div>
      <h3 class="repo__title">${p.repo ? '<span class="repo__owner">ShashidharGJ/</span>' : ''}${esc(p.title)}</h3>
      ${p.tagline ? `<p class="repo__desc">${esc(p.tagline)}</p>` : ''}
      ${chipFor(p) ? `<p class="repo__chip">${chipFor(p)}</p>` : ''}
      <div class="repo__foot">
        <button type="button" class="repo__open" data-open="${esc(p.id)}" aria-haspopup="dialog">Details<span class="sr">: ${esc(p.title)}</span>${icon('i-arrow')}</button>
        ${p.repo ? `<a class="repo__gh" href="${esc(p.repo)}" target="_blank" rel="noopener">${icon('i-github')}<span>GitHub</span><span class="sr"> (${esc(p.title)})</span></a>` : statusTag(p.status)}
      </div>
    </article>`;

  let view = 'work';
  let theme = 'all';

  const applyView = (animate = true) => {
    const sw = $('#filters');
    sw.dataset.view = view;
    $$('button[data-filter]', sw).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === view)));
    $$('[data-note]').forEach(n => { n.hidden = n.dataset.note !== view; });
    $('#themes').hidden = view !== 'personal';
    let n = 0;
    $$('.card, .repo', grid).forEach(c => {
      const show = c.dataset.group === view && (view !== 'personal' || theme === 'all' || c.dataset.topic === theme);
      c.classList.toggle('is-hidden', !show);
      c.classList.remove('is-entering');
      if (show && animate && !reduced) { c.style.setProperty('--i', `${Math.min(n++, 8) * 50}ms`); void c.offsetWidth; c.classList.add('is-entering'); }
    });
  };

  const renderThemes = () => {
    const counts = {};
    projects.filter(p => p.group === 'personal').forEach(p => { counts[p.theme] = (counts[p.theme] || 0) + 1; });
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    $('#themes').innerHTML = [`<button type="button" data-topic="all" aria-pressed="true">All <span>${total}</span></button>`]
      .concat(Object.keys(THEMES).filter(k => counts[k]).map(k => `<button type="button" data-topic="${k}" aria-pressed="false">${THEMES[k]} <span>${counts[k]}</span></button>`))
      .join('');
  };

  const renderProjects = () => {
    if (!projects.length) {
      grid.innerHTML = '<p class="fallback">Projects are on their way. The <a href="assets/Shashidhar_GJ_Resume.pdf">résumé PDF</a> has the full list for now.</p>';
      return;
    }
    grid.innerHTML = projects.map((p, i) => (p.group === 'personal' ? repoCardHTML : cardHTML)(p, i)).join('');
    const counts = { work: 0, personal: 0 };
    projects.forEach(p => { counts[p.group || 'work'] = (counts[p.group || 'work'] || 0) + 1; });
    $$('[data-count]').forEach(el => { el.textContent = counts[el.dataset.count] || 0; });
    if (!counts.work || location.hash === '#open-source') view = 'personal';
    renderThemes();
    applyView(true);
  };

  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('button[data-filter]');
    if (!b || b.dataset.filter === view) return;
    view = b.dataset.filter;
    applyView();
    if (!drawer || !drawer.open) history.replaceState(null, '', view === 'personal' ? '#open-source' : '#work');
  });

  $('#themes').addEventListener('click', e => {
    const b = e.target.closest('button[data-topic]');
    if (!b) return;
    theme = b.dataset.topic;
    $$('#themes button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    applyView();
  });

  /* =========================================================
     DRAWER
     ========================================================= */
  const drawer = $('#drawer');
  const panel = $('#drawer-panel');
  let current = -1;
  let lastFocus = null;

  const poolOf = p => projects.filter(x => (x.group || 'work') === (p.group || 'work'));

  const drawerHTML = (p) => {
    const pool = poolOf(p);
    const j = pool.indexOf(p);
    const prev = pool[(j - 1 + pool.length) % pool.length];
    const next = pool[(j + 1) % pool.length];
    const links = [
      p.demo ? `<a class="btn btn--ink btn--sm" href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo ${icon('i-ext')}</a>` : '',
      p.repo ? `<a class="btn btn--outline btn--sm" href="${esc(p.repo)}" target="_blank" rel="noopener">${icon('i-github')} Code</a>` : '',
    ].join('');
    return `
      <div class="drawer__bar">
        <p class="eyebrow">${p.group === 'personal' ? 'Open source' : 'Brainlabs'} · ${String(j + 1).padStart(2, '0')} / ${String(pool.length).padStart(2, '0')}</p>
        <button type="button" class="icon-btn" data-close aria-label="Close project">${icon('i-x')}</button>
      </div>
      <div class="drawer__hero" data-color="${esc(p.color || 'sage')}">
        <div class="cover"><div class="cover__face">${drawCover(p.cover, p.id)}</div></div>
      </div>
      <div class="drawer__body">
        <div class="drawer__meta">${statusTag(p.status)}<span>${esc(p.org || '')}${periodOf(p) ? ` · ${esc(periodOf(p))}` : ''}</span></div>
        <h2 class="drawer__title" id="drawer-title">${esc(p.title)}</h2>
        ${p.tagline ? `<p class="drawer__lede">${esc(p.tagline)}</p>` : ''}
        ${p.metrics && p.metrics.length ? `<div class="metrics">${p.metrics.map(m => `<div class="metric"><span class="metric__v">${esc(m.value)}</span><span class="metric__l">${esc(m.label)}</span></div>`).join('')}</div>` : ''}
        ${p.details && p.details.length ? `<h3 class="eyebrow drawer__h">How it works</h3><ul class="drawer__list">${p.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
        ${p.stack && p.stack.length ? `<h3 class="eyebrow drawer__h">Stack</h3><ul class="chips">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
        ${links ? `<div class="drawer__links">${links}</div>` : ''}
        ${pool.length > 1 ? `<nav class="drawer__nav" aria-label="More projects">
          <button type="button" data-step="-1">${icon('i-arrow-l')}<span>${esc(prev.title)}</span></button>
          <button type="button" data-step="1"><span>${esc(next.title)}</span>${icon('i-arrow')}</button>
        </nav>` : ''}
      </div>`;
  };

  const openProject = (id, { push = true } = {}) => {
    const i = projects.findIndex(p => p.id === id);
    if (i < 0) return;
    current = i;
    if ((projects[i].group || 'work') !== view) { view = projects[i].group || 'work'; theme = 'all'; renderThemes(); applyView(false); }
    panel.innerHTML = drawerHTML(projects[i]);
    drawer.scrollTop = 0;
    if (!drawer.open) {
      lastFocus = document.activeElement;
      drawer.classList.remove('is-closing');
      drawer.showModal();
    }
    $('[data-close]', panel).focus();
    if (push) history.replaceState(null, '', `#project-${id}`);
  };

  const closeDrawer = () => {
    if (!drawer.open) return;
    const done = () => {
      drawer.classList.remove('is-closing');
      drawer.close();
    };
    if (reduced) done();
    else { drawer.classList.add('is-closing'); setTimeout(done, 230); }
  };

  drawer.addEventListener('close', () => {
    history.replaceState(null, '', '#work');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  });
  drawer.addEventListener('cancel', e => { e.preventDefault(); closeDrawer(); });
  drawer.addEventListener('click', e => {
    if (e.target === drawer) { closeDrawer(); return; }
    if (e.target.closest('[data-close]')) { closeDrawer(); return; }
    const step = e.target.closest('[data-step]');
    if (step) {
      const pool = poolOf(projects[current]);
      const j = pool.indexOf(projects[current]);
      openProject(pool[(j + Number(step.dataset.step) + pool.length) % pool.length].id);
    }
  });

  /* Any [data-open] on the page opens a project. */
  let pendingOpen = null;
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open]');
    if (!t || drawer.contains(t)) return;
    e.preventDefault();
    if (projects.length) openProject(t.dataset.open);
    else pendingOpen = t.dataset.open;
  });

  /* =========================================================
     RÉSUMÉ SECTIONS
     ========================================================= */
  /* Bold the figures in a bullet (207, ~12M, 0.96, 60x, 10+) without touching names like GA4 or V2. */
  const boldFigures = s => esc(s).replace(/(^|[^\w.])(~?\d[\d,.]*(?:k|M|x|\+)?)(?!\w)/g, '$1<b>$2</b>');

  const projectTitle = id => (projects.find(p => p.id === id) || {}).title;

  const renderExperience = list => {
    /* Jobs that haven't started yet stay off the page until their start date. */
    list = list.filter(co => !isUpcoming(co));
    $('#exp-list').innerHTML = list.map(co => {
      const roles = (co.roles || []).filter(r => !isUpcoming(r));
      const path = roles.length > 1
        ? `<ol class="co__path" aria-label="Role progression">${roles.slice().reverse().map(r => `<li><span>${esc(r.short || r.title.split(',')[0])}</span></li>`).join('')}</ol>`
        : '';
      return `
      <article class="co${isUpcoming(co) ? ' co--upcoming' : ''}" data-reveal>
        <header class="co__head">
          <div><h3 class="co__name">${esc(co.company)}</h3>${co.location ? `<p class="co__loc">${esc(co.location)}</p>` : ''}${path}</div>
          <p class="co__period">${esc(periodOf(co))}</p>
        </header>
        <div class="co__roles${roles.length < 2 ? ' co__roles--single' : ''}">
          ${roles.map((r, i) => {
            const upcoming = isUpcoming(r);
            const current = !!r.current && !upcoming && !hasEnded(r) && !hasEnded(co);
            const bullets = r.bullets || [];
            const links = (r.projects || []).filter(projectTitle);
            const tag = upcoming ? ` <span class="tag tag--next">Starting ${esc(monthLabel(r.start))}</span>` : current ? ' <span class="tag tag--now">Current</span>' : '';
            const count = bullets.length ? `<span class="role__count">${bullets.length} highlight${bullets.length === 1 ? '' : 's'}</span>` : '';
            const summary = `
              <span class="role__dot" aria-hidden="true"></span>
              <span class="role__title">${esc(r.title)}${tag}${count}</span>
              <span class="role__period">${esc(periodOf(r))}</span>`;
            const cls = `role${current ? ' role--current' : ''}${upcoming ? ' role--upcoming' : ''}`;
            if (!bullets.length && !links.length) return `<div class="${cls} role--static"><div class="role__row">${summary}<span></span></div></div>`;
            return `
          <details class="${cls}"${i === 0 || current ? ' open' : ''}>
            <summary>${summary}<span class="role__toggle" aria-hidden="true"></span></summary>
            ${bullets.length ? `<ul class="role__list">${bullets.map(b => `<li>${boldFigures(b)}</li>`).join('')}</ul>` : ''}
            ${links.length ? `<div class="role__projects"><span class="role__ph">Built in this role</span>${links.map(id => `<a class="role__proj" href="#project-${esc(id)}" data-open="${esc(id)}">${esc(projectTitle(id))}${icon('i-arrow')}</a>`).join('')}</div>` : ''}
          </details>`;
          }).join('')}
        </div>
      </article>`;
    }).join('');

    /* Keep the structured data in step with whichever role is current today. */
    const now = list.map(co => ({ co, r: (co.roles || []).find(r => r.current && !isUpcoming(r) && !hasEnded(r) && !hasEnded(co)) })).find(x => x.r);
    const ld = $('script[type="application/ld+json"]');
    if (now && ld) {
      try {
        const data = JSON.parse(ld.textContent);
        data.jobTitle = now.r.title;
        data.worksFor = { '@type': 'Organization', name: now.co.company };
        ld.textContent = JSON.stringify(data, null, 2);
      } catch (e) { /* leave the static block as is */ }
    }
  };

  /* Each skill group gets an icon cell. `icon` and `color` are optional in resume.json;
     without them the groups cycle through these defaults in order. */
  const SKILL_ICONS = ['spark', 'cloud', 'curve', 'db'];
  const SKILL_COLORS = ['lilac', 'sky', 'rose', 'sage', 'butter', 'teal', 'peach'];
  const renderSkills = groups => {
    $('#skills-grid').innerHTML = groups.map((g, i) => {
      const items = g.items || [];
      const ic = SKILL_ICONS.includes(g.icon) ? g.icon : SKILL_ICONS[i % SKILL_ICONS.length];
      const col = g.color || SKILL_COLORS[i % SKILL_COLORS.length];
      return `
      <div class="skill" data-reveal data-color="${esc(col)}">
        <div class="skill__head">
          <span class="skill__icon" aria-hidden="true">${icon(`i-${ic}`)}</span>
          <div class="skill__titles"><h3>${esc(g.group)}</h3>${g.note ? `<p class="skill__note">${esc(g.note)}</p>` : ''}</div>
          <span class="skill__n">${String(items.length).padStart(2, '0')}</span>
        </div>
        <ul class="chips">${items.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      </div>`;
    }).join('');
  };

  const renderEducation = (edu, certs) => {
    const items = edu.map(e => `
      <div class="edu" data-reveal>
        <div class="book" aria-hidden="true">
          <span class="book__big">B.E.</span>
          <span class="book__sub">Artificial Intelligence &amp; Machine Learning</span>
          <span class="book__foot">DSU · ${esc((e.date || '').split(' ').pop())}</span>
        </div>
        <div><p class="edu__degree">${esc(e.degree)}</p><p class="edu__school">${esc(e.school)}${e.location ? `, ${esc(e.location)}` : ''}</p></div>
        <p class="edu__date">${esc(e.date || '')}</p>
      </div>`);
    (certs || []).forEach(c => items.push(`
      <div class="edu" data-reveal>
        <div class="book" aria-hidden="true" style="background:#3b3b3f"><span class="book__big">Cert</span><span class="book__foot">${esc(c.issuer || '')}</span></div>
        <div><p class="edu__degree">${esc(c.name)}</p><p class="edu__school">${esc(c.issuer || '')}</p></div>
        <p class="edu__date">${esc(c.date || '')}</p>
      </div>`));
    $('#edu-list').innerHTML = items.join('');
  };

  /* =========================================================
     LOAD DATA
     ========================================================= */
  const getJSON = url => fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });

  const projectsReady = getJSON('data/projects.json')
    .then(list => {
      projects = (Array.isArray(list) ? list : []).filter(p => p && p.id && p.title);
      projects.sort((a, b) => (b.featured === true) - (a.featured === true));
      renderProjects();
      if (location.hash === '#open-source') $('#work').scrollIntoView();
      const fromHash = location.hash.startsWith('#project-') ? location.hash.slice(9) : null;
      const target = pendingOpen || fromHash;
      if (target) openProject(target, { push: !fromHash });
    })
    .catch(err => {
      console.error(err);
      grid.innerHTML = '<p class="fallback">Projects could not load. If you opened this file directly, serve the folder over HTTP (see README). The <a href="assets/Shashidhar_GJ_Resume.pdf">résumé PDF</a> has the full list.</p>';
    });

  Promise.all([getJSON('data/resume.json'), projectsReady])
    .then(([d]) => {
      renderExperience(d.experience || []);
      renderSkills(d.skills || []);
      renderEducation(d.education || [], d.certifications || []);
      reveal($$('#exp-list [data-reveal], #skills-grid [data-reveal], #edu-list [data-reveal]'));
    })
    .catch(err => {
      console.error(err);
      $('#exp-list').innerHTML = '<p class="fallback">Experience could not load. The <a href="assets/Shashidhar_GJ_Resume.pdf">résumé PDF</a> has the full history.</p>';
    });
})();
