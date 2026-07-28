/* =========================================================
   Shashidhar G J — Portfolio
   Theme toggle, mobile nav, scroll spy, reveal, project cards.
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const stored = localStorage.getItem('theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  root.setAttribute('data-theme', stored || (prefersLight ? 'light' : 'dark'));

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  /* ---------- Mobile nav ---------- */
  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');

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

  /* ---------- Nav border on scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Scroll spy ---------- */
  const navLinks = [...links.querySelectorAll('a')];
  const sections = navLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a =>
          a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`)
        );
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(s => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealAll = () =>
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));

  const observeReveals = (scope = document) => {
    if (!('IntersectionObserver' in window)) return revealAll();
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });

    scope.querySelectorAll('.reveal:not(.is-visible)').forEach(el => io.observe(el));
  };
  observeReveals();

  /* ---------- Footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* =========================================================
     PROJECTS — rendered from data/projects.json
     Add a project by appending an object to that file. Fields:
       title*, description*, tech[], org, period, image, repo, demo, featured
     ========================================================= */
  const grid = document.getElementById('projects-grid');

  const esc = str => String(str ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );

  const emptyState = (title, body) => `
    <div class="projects__empty reveal">
      <h3>${title}</h3>
      <p>${body}</p>
    </div>`;

  const linkIcons = {
    repo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1.5-4-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-1-2.6c3-.3 6-1.5 6-6.6a5.2 5.2 0 0 0-1.4-3.6 4.9 4.9 0 0 0-.1-3.7s-1.6-.5-5 1.8a12.3 12.3 0 0 0-6 0C4 .6 2.4 1.1 2.4 1.1a4.9 4.9 0 0 0-.1 3.7A5.2 5.2 0 0 0 1 8.4c0 5 3 6.3 6 6.6a3.4 3.4 0 0 0-1 2.6V21" transform="translate(2 1.5)"/></svg>',
    demo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 19V7.8A1.8 1.8 0 0 1 5.8 6H11"/></svg>'
  };

  const card = p => {
    const tech = (p.tech || []).map(t => `<li>${esc(t)}</li>`).join('');
    const thumb = p.image
      ? `<img class="project__thumb" src="${esc(p.image)}" alt="${esc(p.title)} screenshot" loading="lazy">`
      : '';
    const badge = p.featured ? '<span class="project__badge">Featured</span>' : '';

    // Optional context line: "Brainlabs Digital · 2025 – Present"
    const meta = [p.org, p.period].filter(Boolean).map(esc).join('<span class="project__sep">·</span>');

    const links = [
      p.repo && `<a href="${esc(p.repo)}" target="_blank" rel="noopener">${linkIcons.repo} Code</a>`,
      p.demo && `<a href="${esc(p.demo)}" target="_blank" rel="noopener">${linkIcons.demo} Live demo</a>`
    ].filter(Boolean).join('');

    return `
      <article class="project reveal${p.featured ? ' project--featured' : ''}${p.image ? '' : ' project--flat'}">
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
        // Featured first, otherwise keep file order.
        const sorted = [...projects].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        grid.innerHTML = sorted.map(card).join('');
      }
      observeReveals(grid);
    })
    .catch(err => {
      console.error('Could not load projects:', err);
      grid.innerHTML = emptyState(
        'Projects unavailable',
        'Could not load <code>data/projects.json</code>. If you are viewing this from the ' +
        'local filesystem, serve the folder over HTTP instead: <code>python3 -m http.server 8000</code>.'
      );
      observeReveals(grid);
    });
})();
