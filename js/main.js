// Starts everything: the hero floor, the chapter figures (each loaded only when
// its chapter is near), the project list from GitHub, and the small things
// (the bar, the point on the line, the cursor).

import { CONFIG } from './config.js';
import { mountHero } from './hero.js';
import { loadRepos, toProjects, toStack } from './github.js';

const root = document.documentElement;
const still = root.classList.contains('still');
const query = new URLSearchParams(location.search);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ───────────── Hero ─────────────
const heroSection = document.querySelector('[data-hero]');
const hero = mountHero(heroSection, { still });

// ───────────── Chapter figures ─────────────
// Each figure module exports mount(element, note) and returns { render(p), resize() }.
// p runs from 0 (nothing drawn) to 1 (finished) and comes straight from the
// scroll position, so every figure can be scrolled backwards.
const FIGURES = {
  point: () => import('./figures/point.js'),
  laying: () => import('./figures/panel.js').then((m) => ({ mount: m.mountLaying })),
  glazing: () => import('./figures/panel.js').then((m) => ({ mount: m.mountGlazing })),
  plate: () => import('./figures/plate.js'),
  mirrors: () => import('./figures/mirrors.js'),
  lattice: () => import('./figures/lattice.js'),
};

const chapters = [...document.querySelectorAll('.chapter')].map((el) => ({
  el,
  pin: el.querySelector('.chapter__pin'),
  box: el.querySelector('.figure'),
  note: el.querySelector('[data-note]'),
  kind: el.dataset.figure,
  figure: null, loading: false, near: false, p: -1,
}));

function progressOf(chapter) {
  if (still) return 1;
  const vh = window.innerHeight;
  if (window.innerWidth >= 900) {
    // Pinned: drawn while the stage holds still.
    const r = chapter.pin.getBoundingClientRect();
    return clamp((vh * 0.3 - r.top) / (r.height - vh * 0.95));
  }
  // Not pinned: drawn as the figure travels up the screen.
  const r = chapter.box.getBoundingClientRect();
  return clamp((vh * 0.95 - r.top) / (vh * 0.8));
}

function renderChapters() {
  for (const chapter of chapters) {
    if (!chapter.near || !chapter.figure) continue;
    const p = progressOf(chapter);
    if (Math.abs(p - chapter.p) < 0.0004) continue;
    chapter.p = p;
    chapter.figure.render(p);
  }
}

async function loadFigure(chapter) {
  if (chapter.figure || chapter.loading) return;
  chapter.loading = true;
  try {
    const module = await FIGURES[chapter.kind]();
    chapter.figure = await module.mount(chapter.box, chapter.note, { still });
    chapter.p = -1;
    renderChapters();
  } catch (error) {
    console.error(`Figure "${chapter.kind}" could not be drawn.`, error);
    chapter.note.textContent = 'This figure could not be drawn here.';
  }
}

const nearby = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const chapter = chapters.find((c) => c.el === entry.target);
    chapter.near = entry.isIntersecting;
    if (entry.isIntersecting) loadFigure(chapter);
  }
}, { rootMargin: '90% 0px 90% 0px' });
chapters.forEach((chapter) => nearby.observe(chapter.el));

// ───────────── One scroll handler for everything ─────────────
const bar = document.querySelector('[data-bar]');
const plumb = document.querySelector('[data-plumb]');
const work = document.getElementById('work');
const lastBand = document.querySelector('.band--last');
let ticking = false;

function onFrame() {
  ticking = false;
  const vh = window.innerHeight;
  bar.classList.toggle('is-on', heroSection.getBoundingClientRect().bottom < vh * 0.25);
  const on = work.getBoundingClientRect().top < vh * 0.5 && lastBand.getBoundingClientRect().bottom - 64 > vh * 0.5;
  plumb.classList.toggle('is-on', on);
  renderChapters();
}
function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }
window.addEventListener('scroll', requestFrame, { passive: true });
window.addEventListener('resize', () => {
  for (const chapter of chapters) { chapter.figure?.resize?.(); chapter.p = -1; }
  requestFrame();
});
onFrame();

// ───────────── All projects and skills, from GitHub ─────────────
const statusBox = document.querySelector('[data-status]');
const schedule = document.querySelector('[data-schedule]');
const bill = document.querySelector('[data-bill]');

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text; // text from GitHub is never added as HTML
  return node;
}

const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function timeAgo(at) {
  const minutes = Math.round((at - Date.now()) / 60000);
  if (Math.abs(minutes) < 1) return 'just now';
  if (Math.abs(minutes) < 60) return RELATIVE.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return RELATIVE.format(hours, 'hour');
  return RELATIVE.format(Math.round(hours / 24), 'day');
}

function showStatus({ source, at, error }, count) {
  statusBox.textContent = '';
  const repos = `${count} public ${count === 1 ? 'repository' : 'repositories'}`;
  if (!error) {
    statusBox.append(`${repos}, loaded from GitHub ${source === 'live' ? 'just now' : timeAgo(at)}.`);
    return;
  }
  if (error.kind === 'not-found') {
    statusBox.append(`GitHub has no account named “${CONFIG.username}”. Check the username in js/config.js.`);
    return;
  }
  let why = 'GitHub can’t be reached right now';
  if (error.kind === 'rate-limit') {
    const mins = error.resetAt ? Math.max(1, Math.round((error.resetAt - Date.now()) / 60000)) : null;
    why = `GitHub has paused requests from this network${mins ? ` for about ${mins} more ${mins === 1 ? 'minute' : 'minutes'}` : ''}`;
  }
  if (source === 'none') {
    statusBox.append(make('strong', '', `${why}.`), ' The projects are all on ');
    const link = make('a', '', 'github.com/Jameel7007');
    link.href = 'https://github.com/Jameel7007?tab=repositories';
    statusBox.append(link, '. ');
  } else {
    const saved = source === 'snapshot'
      ? `the list saved with this site${at ? ` on ${new Date(at).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}`
      : `the list this browser kept from ${timeAgo(at)}`;
    statusBox.append(make('strong', '', `${why}.`), ` Showing ${saved}: ${repos}. `);
  }
  const retry = make('button', 'textbutton', 'Try again');
  retry.type = 'button';
  retry.addEventListener('click', () => loadProjects(true));
  statusBox.append(retry);
}

function showSchedule(projects) {
  schedule.textContent = '';
  if (!projects.length) return;
  const table = make('table');
  const caption = make('caption', '', 'Public repositories');
  caption.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  const head = make('thead');
  const headRow = make('tr');
  for (const label of ['No.', 'Repository', 'What it is', 'Language', 'Stars', 'Live']) {
    const th = make('th', '', label); th.scope = 'col'; headRow.append(th);
  }
  head.append(headRow);
  const body = make('tbody');
  projects.forEach((project, index) => {
    const row = make('tr');
    row.append(make('td', 'n', String(index + 1).padStart(2, '0')));
    const name = make('td', 'name');
    const link = make('a', '', project.name); link.href = project.url;
    name.append(link);
    row.append(name);
    row.append(make('td', 'what', project.description || 'No description yet.'));
    row.append(make('td', 'lang', project.language || 'Notes'));
    const stars = make('td', 'stars', `★ ${project.stars}`);
    stars.setAttribute('aria-label', `${project.stars} ${project.stars === 1 ? 'star' : 'stars'}`);
    row.append(stars);
    const live = make('td', 'live');
    if (project.live) {
      const a = make('a', '', 'Live ↗'); a.href = project.live;
      a.setAttribute('aria-label', `${project.name}: live site`);
      live.append(a);
    }
    row.append(live);
    body.append(row);
  });
  table.append(caption, head, body);
  schedule.append(table);
}

function showBill(stack) {
  if (!stack.languages.length && !stack.tools.length) return; // keep the words already on the page
  bill.textContent = '';
  const rows = make('div', 'bill__rows');
  for (const language of stack.languages) {
    const row = make('div', 'bill__row');
    row.append(make('span', 'bill__name', language.name));
    const tiles = make('span', 'bill__tiles');
    tiles.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < language.count; i++) tiles.append(make('i'));
    row.append(tiles);
    row.append(make('span', 'bill__count mono', `${language.count} ${language.count === 1 ? 'repository' : 'repositories'}`));
    rows.append(row);
  }
  bill.append(rows);
  if (stack.tools.length) {
    bill.append(make('p', 'bill__sub mono', 'Libraries and tools'));
    const tools = make('p', 'bill__tools mono');
    stack.tools.forEach((tool, index) => {
      const item = make('span', '', tool.name);
      if (tool.count > 1) item.append(make('sup', '', `×${tool.count}`));
      tools.append(item);
      if (index < stack.tools.length - 1) tools.append(' · ');
    });
    bill.append(tools);
  }
}

async function loadProjects(force = false) {
  statusBox.textContent = 'Loading projects from GitHub…';
  // ?gh=rate-limit | offline | not-found | empty and &nofallback are for checking the messages.
  const result = await loadRepos(CONFIG.username, {
    cacheMinutes: CONFIG.cacheMinutes, force,
    simulate: query.get('gh'), noFallback: query.has('nofallback'),
  });
  const projects = toProjects(result.repos, CONFIG);
  showStatus(result, projects.length);
  showSchedule(projects);
  showBill(toStack(projects, CONFIG.extraSkills));
}
// The list is far down the page, so GitHub is only asked once the reader is
// getting near it (or follows a link straight to it). Nothing is fetched for a
// visitor who only looks at the top.
const projectsBand = document.getElementById('projects');
let asked = false;
const askOnce = () => {
  if (asked) return;
  asked = true;
  whenNear.disconnect();
  window.removeEventListener('keydown', onTab);
  loadProjects();
};
const whenNear = new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting)) askOnce();
}, { rootMargin: '250% 0px' });
// Someone moving through the page by keyboard can reach the list faster than
// scrolling would, so the first Tab asks straight away and its links are ready.
const onTab = (event) => { if (event.key === 'Tab') askOnce(); };
window.addEventListener('keydown', onTab);
whenNear.observe(projectsBand);
whenNear.observe(document.getElementById('skills'));

// ───────────── The cursor ─────────────
const cursor = document.querySelector('[data-cursor]');
if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let shown = false;
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    if (!shown) { shown = true; root.classList.add('has-cursor'); }
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    cursor.classList.remove('is-away');
    cursor.classList.toggle('is-link', Boolean(event.target.closest?.('a, button')));
  }, { passive: true });
  window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerleave', () => cursor.classList.add('is-away'));
  window.addEventListener('blur', () => cursor.classList.add('is-away'));
}

// For checking the page by hand or from a script: ?debug
if (query.has('debug')) window.__site = { hero, chapters, renderChapters };
