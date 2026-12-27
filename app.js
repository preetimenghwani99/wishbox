'use strict';
/* Someday: everything is kept in this phone's own storage. Nothing is sent anywhere. */

const KEY = 'someday.v1';
const COLORS = [ // [tile, ink]
  ['#F0997B', '#4A1B0C'], ['#5DCAA5', '#04342C'], ['#FAC775', '#412402'], ['#AFA9EC', '#26215C'],
  ['#85B7EB', '#042C53'], ['#ED93B1', '#4B1528'], ['#C0DD97', '#173404'], ['#F5C4B3', '#4A1B0C'],
];
const ICONS = {
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500V20"/>',
  pin: '<path d="M12 21c4.500-4.500 7-8 7-11a7 7 0 1 0-14 0c0 3 2.500 6.500 7 11z"/><circle cx="12" cy="10" r="2.500"/>',
  cup: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.500h1a2.500 2.500 0 0 1 0 5h-1.200M8 3v2.500M12.500 3v2.500"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',
  film: '<path d="M4 10h16v9.500H4zM4 10l-.6-3.500L18.800 3.500l.7 3.400L4 10M8.500 5.500l2.300 3.100M13.500 4.500l2.300 3.100"/>',
  music: '<circle cx="7" cy="17.500" r="2.800"/><circle cx="17" cy="15.500" r="2.800"/><path d="M9.800 17.500V6l10-2v11.500"/>',
  dance: '<circle cx="13.500" cy="4.500" r="2"/><path d="M5 7l4.500 2.500L13 9l3.500 2.500L20 9M13 9l-1.500 5.500 4 2.500-.5 4.500M11.500 14.500L10 18l-4 2"/>',
  tv: '<rect x="3.500" y="7" width="17" height="12" rx="2"/><path d="M8.500 3l3.500 4 3.500-4"/>',
  pot: '<path d="M5 10h14v6a3.500 3.500 0 0 1-3.500 3.500h-7A3.500 3.500 0 0 1 5 16zM2.500 12H5M19 12h2.500M4 7h16M12 7V4.500"/>',
  gift: '<path d="M4 11h16v9H4zM3 7.500h18V11H3zM12 7.500V20M12 7.500C9 7.500 7 6 8 4.300 9.200 2.500 12 4 12 7.500zm0 0c3 0 5-1.500 4-3.200C14.800 2.500 12 4 12 7.500z"/>',
  bulb: '<path d="M9 17.500c0-2.500-3-4-3-7.500a6 6 0 0 1 12 0c0 3.500-3 5-3 7.500zM10 21h4"/>',
  plane: '<path d="M21 3L3 10.500l6.500 3L12.500 20 21 3zM9.500 13.500L21 3"/>',
  bag: '<path d="M5 8h14l1 12.500H4zM8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>',
  quote: '<path d="M4 5h16v11h-8l-4.500 4v-4H4zM8 9h8M8 12h5"/>',
  heart: '<path d="M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z"/>',
  star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
};
const UI = {
  plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M14.500 5l-7 7 7 7"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>', link: '<path d="M13 5h6v6M19 5l-9 9M10 6H5v13h13v-5"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01" stroke-width="3"/>',
};
const T = (id, name, icon, color, noun, detail, todo, done, types = [], areas = false) => ({ id, name, icon, color, noun, detail, todo, done, types, areas });
const AREAS = ['Banashankari', 'Basavanagudi', 'Bellandur', 'BTM Layout', 'Church Street', 'Domlur', 'Electronic City', 'Frazer Town', 'Hebbal', 'HSR Layout', 'Indiranagar', 'Jayanagar', 'JP Nagar', 'Kalyan Nagar', 'Kammanahalli', 'Koramangala', 'Malleshwaram', 'Marathahalli', 'MG Road', 'Rajajinagar', 'Sadashivanagar', 'Sarjapur Road', 'Ulsoor', 'Whitefield', 'Yelahanka'];
const CITY = 'Bangalore';
const START = [
  T('books', 'Books', 'book', 0, 'a book', 'Author', 'to read', 'Read', ['Psychology', 'Fiction', 'Non-fiction', 'Audiobooks']),
  T('food', 'Restaurants and cafes', 'cup', 2, 'a restaurant or cafe', 'What to order', 'to try', 'Tried',
    ['Cafes', 'North Indian', 'South Indian', 'Pan Asian', 'Italian', 'Chinese', 'Mexican', 'Middle Eastern', 'Continental', 'Desserts', 'Live music'], true),
  T('podcasts', 'Podcasts', 'mic', 3, 'a podcast', 'Host or episode', 'to hear', 'Listened'),
  T('movies', 'Movies', 'film', 4, 'a movie', 'Where to watch', 'to watch', 'Watched',
    ['Feel-good', 'Comedy', 'Romance', 'Action', 'Thriller and mystery', 'Drama', 'Sci-fi and fantasy', 'Horror', 'Animation', 'True stories and documentaries']),
  T('dance', 'Dance moves', 'dance', 6, 'a dance move', 'Song', 'to learn', 'Learned',
    ['Semi-classical', 'Bollywood', 'Contemporary', 'Classical', 'Hip-hop', 'Folk', 'Salsa']),
];
const IDEAS = [
  T('shows', 'Shows', 'tv', 7, 'a show', 'Where to watch', 'to watch', 'Watched'),
  T('recipes', 'Recipes', 'pot', 2, 'a recipe', 'Cuisine or source', 'to cook', 'Cooked'),
  T('gifts', 'Gift ideas', 'gift', 5, 'a gift idea', 'Who is it for?', 'to give', 'Given'),
  T('skills', 'Skills', 'bulb', 4, 'a skill', 'How to learn it', 'to learn', 'Learned'),
  T('trips', 'Trips', 'plane', 1, 'a trip', 'When', 'to take', 'Done'),
  T('wishlist', 'Wishlist', 'bag', 0, 'something you want', 'Price or shop', 'to buy', 'Bought'),
  T('quotes', 'Quotes', 'quote', 3, 'a quote', 'Who said it', 'saved', 'Done'),
];
// Used only to suggest a list when a shared post comes with some words.
const HINTS = [
  ['podcasts', /podcast|podcasts\.apple|spotify\.com\/(episode|show)/i],
  ['movies', /imdb\.com|letterboxd|\b(movie|film|cinema)\b/i],
  ['shows', /\b(web ?series|tv show|season \d)\b/i],
  ['books', /goodreads|\b(books?|novel|author)\b/i],
  ['recipes', /\b(recipes?|ingredients)\b/i],
  ['food', /maps\.app|google\.[a-z.]+\/maps|zomato|swiggy|\b(cafes?|café|restaurants?|coffee|brunch|bakery|food)\b/i],
  ['dance', /\b(dance|choreo\w*|dancer)\b/i],
];

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), sheet = $('#sheet'), toastEl = $('#toast');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const paint = l => `--c:${COLORS[l.color][0]};--ink:${COLORS[l.color][1]}`;
const safeLink = s => { try { const u = new URL(s); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch { return ''; } };

const isMap = link => /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.|maps\.apple\.com|(www\.)?google\.[a-z.]+\/maps)/i.test(link);
const mapSearch = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
// A saved location if there is one, otherwise a Google Maps search for the name.
const mapFor = i => i.map || mapSearch([i.title, i.area, CITY].filter(Boolean).join(', '));

/* ---------- Storage ---------- */
function clean(d) {
  if (!d || !Array.isArray(d.lists) || !Array.isArray(d.items)) return null;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const strs = (v, n) => Array.isArray(v) ? [...new Set(v.map(x => str(x, 40).trim()).filter(Boolean))].slice(0, n) : [];
  const okId = v => typeof v === 'string' && /^[\w-]{1,40}$/.test(v);
  const lists = d.lists.filter(l => l && okId(l.id) && str(l.name, 40).trim()).map(l => ({
    id: l.id, name: str(l.name, 40), icon: Object.hasOwn(ICONS, l.icon) ? l.icon : 'star',
    color: Number.isInteger(l.color) && COLORS[l.color] ? l.color : 0, noun: str(l.noun, 40) || 'something',
    detail: str(l.detail, 40) || 'Detail', todo: str(l.todo, 30) || 'saved', done: str(l.done, 30) || 'Done',
    types: strs(l.types, 40), areas: !!l.areas,
  }));
  const ids = new Set(lists.map(l => l.id));
  const items = d.items.filter(i => i && okId(i.id) && ids.has(i.list) && str(i.title, 300).trim()).map(i => ({
    id: i.id, list: i.list, title: str(i.title, 300), detail: str(i.detail, 300), note: str(i.note, 5000),
    types: strs(i.types, 40), area: str(i.area, 60), map: safeLink(i.map),
    link: safeLink(i.link), done: !!i.done, created: +i.created || 0, updated: +i.updated || 0,
  }));
  return { v: 1, lists, items };
}
function load() {
  const raw = localStorage.getItem(KEY);
  if (raw === null) return { v: 1, lists: START.map(l => ({ ...l })), items: [] };
  let d = null;
  try { d = clean(JSON.parse(raw)); } catch { /* handled below */ }
  if (d) return d;
  localStorage.setItem(KEY + '.damaged', raw); // never throw away data we could not read
  return { v: 1, lists: START.map(l => ({ ...l })), items: [] };
}
let state = load();
function commit(change, message) {
  const before = JSON.stringify(state);
  change();
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch {
    state = JSON.parse(before);
    render();
    toast('Could not save. Your phone storage may be full.');
    return false;
  }
  render();
  if (message) toast(message, () => { state = JSON.parse(before); localStorage.setItem(KEY, before); render(); });
  return true;
}
const listOf = id => state.lists.find(l => l.id === id);
const itemOf = id => state.items.find(i => i.id === id);
const openIn = id => state.items.filter(i => !i.done && (!id || i.list === id));

let toastTimer;
function toast(text, undo) {
  clearTimeout(toastTimer);
  toastEl.innerHTML = `<span>${esc(text)}</span>${undo ? '<button>Undo</button>' : ''}`;
  if (undo) $('button', toastEl).onclick = () => { toastEl.className = ''; undo(); };
  toastEl.className = 'show';
  toastTimer = setTimeout(() => { toastEl.className = ''; }, undo ? 6000 : 4000);
}

/* ---------- Screens ---------- */
const rowHtml = (i, showList) => {
  const l = listOf(i.list);
  const sub = [showList && l.name, l.areas && i.area, i.types.filter(t => l.types.includes(t)).join(', '), i.detail, i.note.split('\n')[0]].filter(Boolean).join(' · ');
  return `<div class="row ${i.done ? 'done' : ''}" style="${paint(l)}">
    <button class="check" data-do="toggle" data-id="${i.id}" aria-pressed="${i.done}" aria-label="${esc(l.done)}: ${esc(i.title)}"><span>${svg(UI.check)}</span></button>
    <button class="body" data-do="edit" data-id="${i.id}"><b>${esc(i.title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>
    ${i.link ? `<a class="icon-btn" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer" aria-label="Open link for ${esc(i.title)}">${svg(UI.link)}</a>` : ''}
    ${l.areas ? `<a class="icon-btn" href="${esc(mapFor(i))}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(i.title)} in Google Maps">${svg(ICONS.pin)}</a>` : ''}
  </div>`;
};
const route = () => location.hash.slice(1);

function render() {
  const r = route();
  if (r === 'search') return renderSearch();
  const l = listOf(r);
  if (l) return renderList(l);
  document.title = 'Someday';
  app.innerHTML = `
    <header><h1>Someday</h1>
      <button class="icon-btn" data-do="pick" aria-label="Pick something for me">${svg(UI.dice)}</button>
      <button class="icon-btn" data-do="go" data-id="search" aria-label="Search">${svg(UI.search)}</button>
      <button class="icon-btn" data-do="settings" aria-label="Backup and settings">${svg(UI.more)}</button></header>
    <div class="tiles">${state.lists.map(l => {
      const n = openIn(l.id).length;
      return `<button class="tile" style="${paint(l)}" data-do="go" data-id="${l.id}"><span class="name">${esc(l.name)}</span>
        <span class="foot"><span>${n ? `${n} ${esc(l.todo)}` : ''}</span>${svg(ICONS[l.icon])}</span></button>`;
    }).join('')}
      <button class="tile new" data-do="newlist"><span class="name">New list</span><span class="foot"><span></span>${svg(UI.plus)}</span></button></div>
    <div class="bar two"><button class="primary" data-do="add">${svg(UI.plus)}Save something</button>
      <button class="second" data-do="pastenew">Paste link</button></div>`;
}

const filters = {}; // what each list is currently narrowed to: { type, area }
const matches = (i, f) => (!f.type || i.types.includes(f.type)) && (!f.area || i.area === f.area);
function filterHtml(l, mine, f) {
  const areas = [...new Set(mine.map(i => i.area).filter(Boolean))].sort();
  return `${l.types.length ? `<div class="scroll" role="group" aria-label="Type" style="${paint(l)}">${['', ...l.types].map(t =>
    `<button class="chip" data-do="type" data-id="${l.id}" data-value="${esc(t)}" aria-pressed="${t === f.type}">${esc(t || 'All')}</button>`).join('')}</div>` : ''}
    ${l.areas && areas.length ? `<select class="area" data-area="${l.id}" aria-label="Filter by area"><option value="">All areas</option>${areas.map(a =>
      `<option ${a === f.area ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>` : ''}`;
}

function renderList(l) {
  document.title = l.name;
  const all = state.items.filter(i => i.list === l.id);
  const f = filters[l.id] ||= { type: '', area: '' };
  if (f.type && !l.types.includes(f.type)) f.type = '';
  if (f.area && !all.some(i => i.area === f.area)) f.area = '';
  const mine = all.filter(i => matches(i, f));
  const scrolled = $('.scroll', app)?.scrollLeft || 0;
  const open = mine.filter(i => !i.done).sort((a, b) => b.created - a.created);
  const done = mine.filter(i => i.done).sort((a, b) => b.updated - a.updated);
  const wasOpen = $('details', app)?.open, draft = $('.quick input', app)?.value || '';
  app.innerHTML = `
    <div class="banner" style="${paint(l)}"><header>
      <button class="icon-btn" data-do="back" aria-label="Back">${svg(UI.back)}</button><h1>${esc(l.name)}</h1>
      <button class="icon-btn" data-do="editlist" data-id="${l.id}" aria-label="Edit this list">${svg(UI.more)}</button></header>
      <div class="sub"><span>${open.length ? `${open.length} ${esc(l.todo)}` : ''}</span>
      ${open.length > 1 ? `<button class="pick" data-do="pick" data-id="${l.id}">Pick one for me</button>` : ''}</div></div>
    ${filterHtml(l, all, f)}
    <div class="grow" style="display:flex;flex-direction:column">
      ${open.map(i => rowHtml(i)).join('')}
      ${open.length ? '' : `<div class="empty" style="${paint(l)}">${svg(ICONS[l.icon])}<b>${done.length ? 'All done here' : f.type || f.area ? `Nothing in ${esc([f.type, f.area].filter(Boolean).join(', '))} yet` : 'Nothing saved yet'}</b><span>Type a name or paste a link below.</span></div>`}
      ${done.length ? `<details ${wasOpen ? 'open' : ''}><summary>${esc(l.done)} (${done.length})</summary>${done.map(i => rowHtml(i)).join('')}</details>` : ''}
    </div>
    <div class="bar"><form class="quick" style="${paint(l)}" data-form="quick" data-id="${l.id}">
      <input name="title" maxlength="2000" autocomplete="off" enterkeyhint="done" placeholder="Add ${esc(l.noun)}" aria-label="Add ${esc(l.noun)}">
      <button aria-label="Add">${svg(UI.plus)}</button></form></div>`;
  $('.quick input', app).value = draft;
  if ($('.scroll', app)) $('.scroll', app).scrollLeft = scrolled;
}

function renderSearch() {
  document.title = 'Search';
  const q = $('#q')?.value || '';
  app.innerHTML = `<header><button class="icon-btn" data-do="back" aria-label="Back">${svg(UI.back)}</button>
    <input id="q" type="search" placeholder="Search everything" aria-label="Search everything" autocomplete="off"></header><div id="results"></div>`;
  $('#q').value = q;
  $('#q').oninput = results;
  $('#q').focus();
  results();
}
function results() {
  const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = words.length ? state.items.filter(i => {
    const hay = [i.title, i.detail, i.note, i.link, i.area, ...i.types, listOf(i.list).name].join(' ').toLowerCase();
    return words.every(w => hay.includes(w));
  }) : [];
  $('#results').innerHTML = hits.map(i => rowHtml(i, true)).join('') || (words.length ? '<p class="soft">Nothing matches that.</p>' : '');
}

/* ---------- Bottom sheets ---------- */
function openSheet(title, html) {
  sheet.innerHTML = `<div class="sheet-head"><h2 id="sheet-title" tabindex="-1">${esc(title)}</h2><button class="icon-btn" data-do="close" aria-label="Close">${svg(UI.close)}</button></div>${html}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  $('#sheet-title').focus(); // keeps the keyboard down until a field is tapped
}
const press = btn => btn.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn));
const chosen = group => $(`[data-group=${group}] [aria-pressed=true]`, sheet)?.dataset.value;
const err = m => { const e = $('.error', sheet); e.textContent = m; if (m) e.scrollIntoView({ block: 'nearest' }); };

/* Pull the first web link out of pasted or shared words. */
function splitLink(text) {
  const m = text.match(/https?:\/\/[^\s<>"]+/i);
  if (!m) return { title: text.trim(), link: '' };
  const raw = m[0].replace(/[.,;!)]+$/, '');
  return { title: text.replace(raw, ' ').replace(/\s+/g, ' ').trim(), link: safeLink(raw) };
}
function linkName(link) {
  const u = new URL(link), host = u.hostname.replace(/^(www|m)\./, '');
  if (host === 'instagram.com') return /\/(reel|reels)\//.test(u.pathname) ? 'Instagram reel' : 'Instagram post';
  return 'Link from ' + host;
}
const suggest = text => HINTS.find(([id, re]) => listOf(id) && re.test(text))?.[0];

/* The parts of the form that depend on which list is chosen. */
function extraHtml(l, i) {
  if (!l) return '';
  const known = [...new Set([...AREAS, ...state.items.map(x => x.area), i.area].filter(Boolean))].sort((a, b) => a.localeCompare(b));
  return `${l.types.length ? `<div><div class="label">Type (pick any that fit)</div><div class="chips" data-group="types" style="${paint(l)}">${l.types.map(t =>
    `<button type="button" class="chip" data-do="tick" data-value="${esc(t)}" aria-pressed="${!!i.types?.includes(t)}">${esc(t)}</button>`).join('')}</div></div>` : ''}
    ${l.areas ? `<div><label>Area<select name="area"><option value="">Not set</option>${known.map(a =>
      `<option ${a === i.area ? 'selected' : ''}>${esc(a)}</option>`).join('')}<option value="+">Another area…</option></select></label>
      <input name="newarea" maxlength="60" autocomplete="off" placeholder="Area name" aria-label="Area name" hidden style="margin-top:8px"></div>
    <div><label for="map">Google Maps location</label><div class="with-btn"><input id="map" name="map" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="Paste a Google Maps link" value="${esc(i.map || '')}">
      <button type="button" class="second" data-do="paste" data-id="map">Paste</button></div>
      <div class="chips"><button type="button" class="chip" data-do="findmap">${svg(UI.search)}Find on Google Maps</button><button type="button" class="chip" data-do="here">${svg(ICONS.pin)}I'm here now</button></div></div>` : ''}
    <label>${esc(l.detail)}<input name="detail" maxlength="300" autocomplete="off" value="${esc(i.detail || '')}"></label>`;
}
const ticked = () => [...sheet.querySelectorAll('[data-group=types] [aria-pressed=true]')].map(b => b.dataset.value);
function formArea(f) {
  const a = f.elements.area;
  return a ? (a.value === '+' ? f.elements.newarea.value.trim() : a.value) : '';
}

function itemSheet(i, shared) {
  const isNew = !i.id;
  if (!state.lists.length) return listSheet();
  const l = listOf(i.list);
  openSheet(isNew ? (shared ? 'Where should this go?' : 'Save something') : 'Edit', `<form data-form="item" data-id="${i.id || ''}">
    <div><div class="label" id="lb">List</div><div class="chips" data-group="list" role="group" aria-labelledby="lb">${state.lists.map(x =>
      `<button type="button" class="chip" style="${paint(x)}" data-do="press" data-value="${x.id}" aria-pressed="${x.id === i.list}">${svg(ICONS[x.icon])}${esc(x.name)}</button>`).join('')}</div></div>
    <label>Name<input name="title" maxlength="300" autocomplete="off" placeholder="${shared ? 'Optional, e.g. the cafe name' : 'What is it?'}" value="${esc(i.title || '')}"></label>
    <div><label for="link">Link</label><div class="with-btn"><input id="link" name="link" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="Paste an Instagram or web link" value="${esc(i.link || '')}">
      <button type="button" class="second" data-do="paste" data-id="link">Paste</button></div></div>
    <div class="stack" id="extra">${extraHtml(l, i)}</div>
    <label>Note<textarea name="note" maxlength="5000">${esc(i.note || '')}</textarea></label>
    <p class="error" role="alert"></p>
    <button class="primary">Save</button>
    ${isNew ? '' : `<button type="button" class="danger" data-do="delitem" data-id="${i.id}">Delete</button>`}</form>`);
}

function listSheet(l) {
  const ideas = l ? [] : [...START, ...IDEAS].filter(x => !listOf(x.id));
  openSheet(l ? 'Edit list' : 'New list', `<form data-form="list" data-id="${l ? l.id : ''}">
    ${ideas.length ? `<div><div class="label">Tap an idea to add it</div><div class="chips">${ideas.map(x =>
      `<button type="button" class="chip" data-do="idea" data-id="${x.id}">${svg(ICONS[x.icon])}${esc(x.name)}</button>`).join('')}</div></div>` : ''}
    <label>${l ? 'Name' : 'Or make your own'}<input name="name" maxlength="40" autocomplete="off" placeholder="List name" value="${esc(l ? l.name : '')}"></label>
    <label>Types, separated by commas<textarea name="types" maxlength="1200" placeholder="Optional, e.g. Short, Long">${esc(l ? l.types.join(', ') : '')}</textarea></label>
    <div><div class="label">Colour</div><div class="chips" data-group="color">${COLORS.map((c, n) =>
      `<button type="button" class="swatch" style="--c:${c[0]};--ink:${c[1]}" data-do="press" data-value="${n}" aria-label="Colour ${n + 1}" aria-pressed="${n === (l ? l.color : state.lists.length % COLORS.length)}">${svg(UI.check)}</button>`).join('')}</div></div>
    <div><div class="label">Picture</div><div class="chips" data-group="icon">${Object.keys(ICONS).map(k =>
      `<button type="button" class="pic" data-do="press" data-value="${k}" aria-label="${k}" aria-pressed="${k === (l ? l.icon : 'star')}">${svg(ICONS[k])}</button>`).join('')}</div></div>
    <p class="error" role="alert"></p>
    <button class="primary">${l ? 'Save' : 'Create list'}</button>
    ${l ? `<button type="button" class="danger" data-do="dellist" data-id="${l.id}">Delete list</button>` : ''}</form>`);
}

function pickSheet(listId, notId) {
  const all = openIn(listId).filter(i => !listId || matches(i, filters[listId] || {}));
  if (!all.length) return toast('Save a few things first, then I can pick one.');
  const pool = all.length > 1 ? all.filter(i => i.id !== notId) : all;
  const i = pool[Math.floor(Math.random() * pool.length)], l = listOf(i.list);
  openSheet('How about this?', `<div class="stack"><div class="picked" style="${paint(l)}">${esc(i.title)}<small>${esc([l.name, i.area, i.detail].filter(Boolean).join(' · '))}</small></div>
    ${l.areas ? `<a class="second" href="${esc(mapFor(i))}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>` : ''}
    ${i.link ? `<a class="second" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">Open link</a>` : ''}
    ${all.length > 1 ? `<button class="primary" data-do="pick" data-id="${listId || ''}" data-not="${i.id}">Pick another</button>` : ''}</div>`);
}

function settingsSheet() {
  openSheet('Your data', `<div class="stack"><p class="soft">Everything is stored only on this phone. If you lose the phone, remove the app or clear its data, your lists go too. Save a backup file now and then.</p>
    <button class="primary" data-do="backup">Save a backup</button>
    <button class="second" data-do="restore">Restore from a backup</button>
    <input type="file" id="file" accept=".json,application/json" hidden></div>`);
  $('#file').onchange = e => e.target.files[0] && restore(e.target.files[0]);
}
async function backup() {
  const name = `someday-backup-${new Date().toLocaleDateString('en-CA')}.json`;
  const file = new File([JSON.stringify(state, null, 1)], name, { type: 'application/json' });
  if (navigator.maxTouchPoints && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function restore(file) {
  let d = null;
  try { d = clean(JSON.parse(await file.text())); } catch { /* handled below */ }
  sheet.close();
  if (!d) return toast('That file is not a Someday backup.');
  // Merge: nothing already on the phone is removed, and the newer copy of an item wins.
  commit(() => {
    for (const l of d.lists) if (!listOf(l.id)) state.lists.push(l);
    for (const i of d.items) {
      const mine = itemOf(i.id);
      if (!mine) state.items.push(i);
      else if (i.updated > mine.updated) Object.assign(mine, i);
    }
  }, 'Backup restored');
}

/* ---------- Actions ---------- */
let cameFromHome = false;
const actions = {
  go: id => { cameFromHome = true; location.hash = id; },
  back: () => { if (cameFromHome) { cameFromHome = false; history.back(); } else location.hash = ''; },
  close: () => sheet.close(),
  add: () => itemSheet({}),
  // iPhone route for Instagram: copy the link there, then one tap here.
  pastenew: async () => {
    let text = '';
    try { text = await navigator.clipboard.readText(); } catch { /* the form still opens */ }
    const { title, link } = splitLink(text);
    if (!link) {
      itemSheet({});
      return err('No link was pasted. Copy one first, or press and hold in the Link box and choose Paste.');
    }
    const list = suggest(text), map = isMap(link) && listOf(list)?.areas;
    itemSheet({ list, title: title.length > 80 ? '' : title, note: title.length > 80 ? title.slice(0, 5000) : '', link: map ? '' : link, map: map ? link : '' }, true);
  },
  type: (id, btn) => { filters[id].type = btn.dataset.value; render(); },
  tick: (_, btn) => btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true'),
  findmap: () => {
    const f = $('form', sheet), name = f.elements.title.value.trim();
    if (!name) return err('Type the name first, then I can look it up.');
    window.open(mapSearch([name, formArea(f), CITY].filter(Boolean).join(', ')), '_blank', 'noopener');
  },
  here: () => {
    if (!navigator.geolocation) return err('This phone does not share its location with the app.');
    err('Finding where you are…');
    navigator.geolocation.getCurrentPosition(p => {
      const box = $('[name=map]', sheet);
      if (!box) return;
      box.value = mapSearch(`${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`);
      err('');
    }, () => $('.error', sheet) && err('Could not get your location. Allow location for this app, or paste a Google Maps link.'), { enableHighAccuracy: true, timeout: 15000 });
  },
  edit: id => itemSheet(itemOf(id)),
  newlist: () => listSheet(),
  editlist: id => listSheet(listOf(id)),
  settings: settingsSheet,
  backup, restore: () => $('#file').click(),
  pick: (id, btn) => pickSheet(id, btn.dataset.not),
  press: (_, btn) => {
    press(btn);
    if (btn.parentElement.dataset.group === 'list') {
      const f = $('form', sheet), old = f.elements;
      $('#extra').innerHTML = extraHtml(listOf(btn.dataset.value), { types: ticked(), area: formArea(f), map: old.map?.value, detail: old.detail?.value });
    }
    err('');
  },
  paste: async box => {
    try {
      const got = splitLink(await navigator.clipboard.readText());
      if (!got.link) return err('There is no link copied yet. Copy one, then tap Paste.');
      $(`[name=${box}]`, sheet).value = got.link;
      err('');
    } catch { err('Press and hold in the box, then choose Paste.'); }
  },
  toggle: id => {
    const i = itemOf(id), l = listOf(i.list);
    commit(() => { i.done = !i.done; i.updated = Date.now(); }, i.done ? 'Moved back' : `${l.done}: ${i.title.slice(0, 40)}`);
  },
  delitem: id => { sheet.close(); commit(() => { state.items = state.items.filter(i => i.id !== id); }, 'Deleted'); },
  idea: id => { sheet.close(); commit(() => state.lists.push({ ...[...START, ...IDEAS].find(x => x.id === id) }), 'List added'); },
  dellist: id => {
    const l = listOf(id), n = state.items.filter(i => i.list === id).length;
    if (n && !confirm(`Delete "${l.name}" and the ${n} saved in it?`)) return;
    sheet.close();
    if (commit(() => {
      state.lists = state.lists.filter(x => x.id !== id);
      state.items = state.items.filter(i => i.list !== id);
    }, `${l.name} deleted`)) actions.back();
  },
};
document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-do]');
  if (b) actions[b.dataset.do](b.dataset.id, b);
});

document.addEventListener('change', e => {
  if (e.target.dataset.area) { filters[e.target.dataset.area].area = e.target.value; render(); }
  if (e.target.name === 'area') {
    const box = e.target.form.elements.newarea;
    box.hidden = e.target.value !== '+';
    if (!box.hidden) box.focus();
  }
});
document.addEventListener('touchstart', () => {}, { passive: true }); // lets iPhone show button presses

const newItem = f => ({ id: uid(), types: [], area: '', map: '', detail: '', note: '', link: '', done: false, created: Date.now(), updated: Date.now(), ...f });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, id = f.dataset.id, val = n => f.elements[n].value.trim();
  if (f.dataset.form === 'quick') {
    const { title, link } = splitLink(val('title'));
    if (!title && !link) return;
    const typed = f.elements.title.value, now = filters[id], l = listOf(id), map = l.areas && isMap(link);
    const data = { list: id, title: title.slice(0, 300), link: map ? '' : link, map: map ? link : '', types: now.type ? [now.type] : [], area: now.area };
    // With no type chosen yet, open the form so it can be sorted. Otherwise add it straight away.
    if (l.types.length && !now.type) return itemSheet(data);
    f.elements.title.value = '';
    if (!commit(() => state.items.push(newItem({ ...data, title: data.title || linkName(link) })))) $('.quick input').value = typed;
    $('.quick input').focus();
  } else if (f.dataset.form === 'item') {
    const readLink = s => s && (splitLink(s).link || (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) ? safeLink('https://' + s) : null));
    const link = readLink(val('link')), map = f.elements.map ? readLink(val('map')) : '';
    if (link === null || map === null) return err('That link does not look right. Check it or clear it.');
    const list = chosen('list'), title = val('title') || (link && linkName(link));
    if (!title && map) return err('Add the name of the place.');
    if (!title) return err('Add a name or a link.');
    if (!list) return err('Choose a list.');
    const data = { list, title, link, map, types: ticked(), area: formArea(f), detail: val('detail'), note: val('note') };
    const quick = $('.quick input', app);
    if (quick && !id) quick.value = '';
    const ok = commit(() => id ? Object.assign(itemOf(id), data, { updated: Date.now() }) : state.items.push(newItem(data)), id ? 'Saved' : `Saved to ${listOf(list).name}`);
    if (ok) sheet.close(); else err('Could not save. Your phone storage may be full.');
  } else if (f.dataset.form === 'list') {
    const name = val('name');
    if (!name) return err('Give your list a name.');
    const types = [...new Set(val('types').split(/[,\n]/).map(t => t.trim().slice(0, 40)).filter(Boolean))].slice(0, 40);
    const look = { name, types, color: Number(chosen('color')), icon: chosen('icon') };
    if (commit(() => id ? Object.assign(listOf(id), look) : state.lists.push({ ...T(uid(), '', '', 0, 'something', 'Detail', 'saved', 'Done'), ...look }), id ? 'Saved' : 'List added')) sheet.close();
    else err('Could not save. Your phone storage may be full.');
  }
});

window.addEventListener('hashchange', () => { if (sheet.open) sheet.close(); app.innerHTML = ''; render(); scrollTo(0, 0); });
window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); render(); } });

/* ---------- Start ---------- */
const shared = new URLSearchParams(location.search);
const words = ['title', 'text', 'url'].map(k => shared.get(k)).filter(Boolean).join(' ');
if (location.search) history.replaceState(null, '', location.pathname);
render();
if (words) {
  // Arrived from another app's Share menu (for example Instagram).
  const { title, link } = splitLink(words);
  const extra = title.replace(/https?:\/\/\S+/g, '').trim();
  const long = extra.length > 80;
  itemSheet({ list: suggest(words), title: long ? '' : extra, note: long ? extra.slice(0, 5000) : '', link }, true);
}
navigator.storage?.persist?.(); // ask the phone not to clear this data
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
