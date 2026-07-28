/* =========================================================
   Shashidhar G J — Portfolio

   All scroll work runs in one rAF loop; all pointer work writes
   CSS custom properties only, so nothing here triggers layout.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* =========================================================
     THEME
     ========================================================= */
  const stored = localStorage.getItem('theme');
  root.setAttribute('data-theme', stored || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));

  $('#theme-toggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  /* =========================================================
     SPLIT TEXT — wrap each word so it can slide up from a mask
     ========================================================= */
  const splitWords = el => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const outer = document.createElement('span');
      outer.className = 'word';
      const inner = document.createElement('span');
      inner.className = 'word__in';
      inner.textContent = w;
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      outer.style.transitionDelay = `${i * 65}ms`;
      inner.style.transitionDelay = `${i * 65}ms`;
    });
  };
  $$('[data-split]').forEach(splitWords);

  /* =========================================================
     ENTRANCE REVEALS
     ========================================================= */
  const showAll = () => {
    $$('[data-anim]').forEach(el => el.classList.add('is-in'));
    $$('.word').forEach(el => el.classList.add('is-in'));
  };

  let revealIO = null;
  if (reduced || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    revealIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Number(el.dataset.delay || 0);
        setTimeout(() => el.classList.add('is-in'), delay);
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    const watch = (scope = document) => {
      $$('[data-anim]:not(.is-in), .word:not(.is-in)', scope).forEach(el => revealIO.observe(el));
    };
    watch();
    // Hero is above the fold; play it immediately rather than on intersect.
    requestAnimationFrame(() => {
      $$('.hero [data-anim], .hero .word').forEach(el => {
        const delay = Number(el.dataset.delay || 0);
        setTimeout(() => el.classList.add('is-in'), delay + 60);
      });
    });
    window.__watchReveals = watch;
  }

  /* =========================================================
     COUNT UP
     ========================================================= */
  const countUp = el => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    if (reduced) { el.textContent = String(target); return; }
    const dur = 1100;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min((now - t0) / dur, 1);
      // easeOutExpo
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const countIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        countUp(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(el => countIO.observe(el));
  } else {
    $$('[data-count]').forEach(el => { el.textContent = el.dataset.count; });
  }

  /* =========================================================
     MOBILE NAV
     ========================================================= */
  const burger = $('#nav-burger');
  const links  = $('#nav-links');

  const closeMenu = () => {
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  };
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', e => { if (e.target.tagName === 'A') closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* =========================================================
     SCROLL SPY + SLIDING PILL
     ========================================================= */
  const navLinks = $$('a', links);
  const pill = $('#nav-pill');

  const movePill = target => {
    if (!target || !finePointer) return;
    pill.style.width = `${target.offsetWidth}px`;
    pill.style.transform = `translateX(${target.offsetLeft}px)`;
    pill.style.opacity = '1';
  };

  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        let active = null;
        navLinks.forEach(a => {
          const on = a.getAttribute('href') === `#${entry.target.id}`;
          a.classList.toggle('is-active', on);
          if (on) active = a;
        });
        movePill(active);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  // Hover preview follows the cursor, snaps back to the active link on exit
  if (finePointer) {
    navLinks.forEach(a => a.addEventListener('pointerenter', () => movePill(a)));
    links.addEventListener('pointerleave', () => movePill($('.is-active', links)));
    window.addEventListener('resize', () => movePill($('.is-active', links)), { passive: true });
  }

  /* =========================================================
     SINGLE SCROLL LOOP
     progress bar, nav state, hero parallax, timeline rail
     ========================================================= */
  const nav        = $('#nav');
  const bar        = $('#progress-bar');
  const heroInner  = $('#hero-inner');
  const heroEl     = $('.hero');
  const railFill   = $('#rail-fill');
  const timelineEl = $('.timeline');

  let ticking = false;

  const onFrame = () => {
    const y  = window.scrollY;
    const vh = window.innerHeight;

    // progress
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;

    // nav
    nav.classList.toggle('is-scrolled', y > 12);

    // hero parallax and fade
    if (heroInner && !reduced && y < vh) {
      const p = y / vh;
      heroInner.style.transform = `translate3d(0, ${y * 0.16}px, 0)`;
      heroInner.style.opacity = String(Math.max(1 - p * 1.35, 0));
    }

    // timeline rail fills as the list passes the middle of the viewport
    if (railFill && timelineEl) {
      const r = timelineEl.getBoundingClientRect();
      const p = (vh * 0.62 - r.top) / r.height;
      railFill.style.transform = `scaleY(${Math.min(Math.max(p, 0), 1)})`;
    }

    ticking = false;
  };

  const requestFrame = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onFrame);
  };

  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame, { passive: true });
  requestFrame();

  /* =========================================================
     POINTER EFFECTS — spotlight, tilt, magnetic
     Writes custom props / transforms only. Fine pointers only.
     ========================================================= */
  if (finePointer && !reduced) {

    // Hero spotlight
    if (heroEl) {
      heroEl.addEventListener('pointermove', e => {
        const r = heroEl.getBoundingClientRect();
        heroEl.style.setProperty('--mx', `${e.clientX - r.left}px`);
        heroEl.style.setProperty('--my', `${e.clientY - r.top}px`);
      }, { passive: true });
      heroEl.addEventListener('pointerenter', () => heroEl.classList.add('is-hovered'));
      heroEl.addEventListener('pointerleave', () => heroEl.classList.remove('is-hovered'));
    }

    // Card spotlights. Delegated so cards injected later are covered.
    document.addEventListener('pointermove', e => {
      const card = e.target.closest?.('[data-spotlight]');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });

    // Subtle 3D tilt
    const MAX_TILT = 5;
    const bindTilt = el => {
      el.addEventListener('pointerenter', () => el.classList.add('is-tilting'));
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width  - .5;
        const py = (e.clientY - r.top)  / r.height - .5;
        el.style.transform =
          `perspective(900px) rotateX(${-py * MAX_TILT}deg) rotateY(${px * MAX_TILT}deg) translateY(-4px)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        // Drop the fast transition first so the release eases back on the spring.
        el.classList.remove('is-tilting');
        el.style.transform = '';
      });
    };
    $$('[data-tilt]').forEach(bindTilt);
    window.__bindTilt = bindTilt;

    // Magnetic buttons
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointerenter', () => el.classList.add('is-magnetic'));
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .18;
        const y = (e.clientY - r.top - r.height / 2) * .3;
        el.style.transform = `translate(${x}px, ${y}px)`;
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-magnetic');
        el.style.transform = '';
      });
    });
  }

  /* =========================================================
     FOOTER YEAR
     ========================================================= */
  $('#year').textContent = new Date().getFullYear();

  /* =========================================================
     PROJECTS — rendered from data/projects.json
     Fields: title*, description*, tech[], org, period,
             image, repo, demo, featured
     ========================================================= */
  const grid = $('#projects-grid');

  const esc = str => String(str ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

  const emptyState = (title, body) => `
    <div class="projects__empty" data-anim="fade-up">
      <h3>${title}</h3>
      <p>${body}</p>
    </div>`;

  const icons = {
    repo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 22v-4.1a3.2 3.2 0 0 0-.9-2.5c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.7 4.7 0 0 0-.1-3.5s-1.5-.5-4.8 1.8a12 12 0 0 0-6 0C4.5 1.4 3 1.9 3 1.9a4.7 4.7 0 0 0-.1 3.5A5 5 0 0 0 1.5 8.9c0 5 3 6.2 6 6.5a3.2 3.2 0 0 0-.9 2.5V22M6.6 17.7c-3.8 1.4-3.8-2.4-5.6-2.9"/></svg>',
    demo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 19V7.8A1.8 1.8 0 0 1 5.8 6H11"/></svg>'
  };

  const card = (p, i) => {
    const tech = (p.tech || []).map(t => `<li>${esc(t)}</li>`).join('');
    const thumb = p.image
      ? `<img class="project__thumb" src="${esc(p.image)}" alt="${esc(p.title)} screenshot" loading="lazy">`
      : '';
    const badge = p.featured ? '<span class="project__badge">Featured</span>' : '';
    const meta = [p.org, p.period].filter(Boolean).map(esc).join('<span class="project__sep">·</span>');

    const links = [
      p.repo && `<a href="${esc(p.repo)}" target="_blank" rel="noopener">${icons.repo} Code</a>`,
      p.demo && `<a href="${esc(p.demo)}" target="_blank" rel="noopener">${icons.demo} Live demo</a>`
    ].filter(Boolean).join('');

    return `
      <article class="project${p.image ? '' : ' project--flat'}"
               data-spotlight data-tilt data-anim="fade-up" data-delay="${i * 90}">
        ${thumb}
        <div class="project__body">
          <div class="project__top">
            <h3 class="project__title">${esc(p.title)}</h3>
            ${badge}
          </div>
          ${meta ? `<p class="project__meta">${meta}</p>` : ''}
          <p class="project__desc">${esc(p.description)}</p>
          ${tech ? `<ul class="tags">${tech}</ul>` : ''}
          ${links ? `<div class="project__links">${links}</div>` : ''}
        </div>
      </article>`;
  };

  const hydrate = () => {
    if (window.__watchReveals) window.__watchReveals(grid);
    else $$('[data-anim]', grid).forEach(el => el.classList.add('is-in'));
    if (window.__bindTilt) $$('[data-tilt]', grid).forEach(window.__bindTilt);
  };

  fetch('data/projects.json', { cache: 'no-cache' })
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(projects => {
      if (!Array.isArray(projects) || projects.length === 0) {
        grid.innerHTML = emptyState(
          'Projects coming soon',
          'I am writing these up now. In the meantime, my work is on ' +
          '<a href="https://github.com/ShashidharJGowda" target="_blank" rel="noopener">GitHub</a>.'
        );
      } else {
        const sorted = [...projects].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        grid.innerHTML = sorted.map(card).join('');
      }
      hydrate();
    })
    .catch(err => {
      console.error('Could not load projects:', err);
      grid.innerHTML = emptyState(
        'Projects unavailable',
        'Could not load <code>data/projects.json</code>. If you are opening this from the ' +
        'filesystem, serve the folder over HTTP instead: <code>python3 -m http.server 8000</code>.'
      );
      hydrate();
    });
})();
