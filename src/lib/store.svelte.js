import { readData, writeData } from './github.js';

const AUTH_KEY = 'poetry-owner';

// Runes only work in files named .svelte.js, and you can't export a reassigned $state,
// so everything gets stuffed into one object. Stores were fine. Nobody asked for this.
export const app = $state({
  data: null,
  error: '',
  route: { id: null },
  auth: null,
  sha: null,
  dirty: false,
  saving: false,
  notice: '',
});

export async function load() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/poems.json?t=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    app.data = await res.json();
  } catch (e) {
    app.error = `Could not load the poems (${e.message}).`;
    return;
  }
  const saved = localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
  if (saved) {
    try { await signIn(JSON.parse(saved), !!localStorage.getItem(AUTH_KEY)); } catch { signOut(); }
  }
}

export function readHash() {
  const [, , id] = window.location.hash.split('/');
  app.route = { id: id ? decodeURIComponent(id) : null };
}
export const href = (id) => `#/c${id ? '/' + encodeURIComponent(id) : ''}`;
export const go = (id) => { window.location.hash = href(id); };

export const character = (id) => app.data.characters.find((c) => c.id === id);
export const session = (id) => app.data.sessions.find((s) => s.id === id);

export function poemsOfCharacter(id) {
  const order = app.data.sessions.map((s) => s.id);
  return app.data.poems
    .filter((p) => p.character === id)
    .sort((a, b) => order.indexOf(a.session) - order.indexOf(b.session));
}
export const poemCountOfSession = (id) => app.data.poems.filter((p) => p.session === id).length;

export async function signIn(auth, remember) {
  const { data, sha } = await readData(auth);
  app.data = data;
  app.sha = sha;
  app.auth = auth;
  app.dirty = false;
  sessionStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(AUTH_KEY);
  (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, JSON.stringify(auth));
}

export function signOut() {
  app.auth = null;
  app.sha = null;
  app.dirty = false;
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(AUTH_KEY);
}

export async function publish() {
  if (!app.auth || !app.dirty || app.saving) return;
  app.saving = true;
  app.notice = '';
  try {
    app.sha = await writeData(app.auth, $state.snapshot(app.data), app.sha, 'Update poems from the website');
    app.dirty = false;
    app.notice = 'Published. The public site updates in a minute or two.';
  } catch (e) {
    app.notice = e.message;
  } finally {
    app.saving = false;
  }
}

const today = () => new Date().toLocaleDateString('en-CA');

function slug(text, taken) {
  const base = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
  return id;
}

function changed(characterId) {
  const c = characterId && character(characterId);
  if (c) c.updated = today();
  app.dirty = true;
  app.notice = '';
}

export function savePoem(poem, { character: who, session: where, text }) {
  if (poem) {
    Object.assign(poem, { character: who, session: where, text });
  } else {
    const id = slug(`${who}--${where}`, app.data.poems.map((p) => p.id));
    app.data.poems.push({ id, character: who, session: where, text });
  }
  changed(who);
}

export function deletePoem(poem) {
  app.data.poems = app.data.poems.filter((p) => p.id !== poem.id);
  changed(poem.character);
}

export function saveCharacter(existing, { name, opinion, change }) {
  if (existing) {
    Object.assign(existing, { name, opinion, change });
    changed(existing.id);
    return existing.id;
  }
  const id = slug(name, app.data.characters.map((c) => c.id));
  app.data.characters.push({ id, name, opinion, change, updated: today() });
  changed();
  return id;
}

export function deleteCharacter(c) {
  app.data.poems = app.data.poems.filter((p) => p.character !== c.id);
  app.data.characters = app.data.characters.filter((x) => x.id !== c.id);
  changed();
}

export function addSession(title) {
  const id = slug(title, app.data.sessions.map((s) => s.id));
  app.data.sessions.push({ id, title });
  changed();
  return id;
}

export function saveSessions(list) {
  const taken = list.map((s) => s.id).filter(Boolean);
  const next = list.map((s) => {
    if (s.id) return { id: s.id, title: s.title };
    const id = slug(s.title, taken);
    taken.push(id);
    return { id, title: s.title };
  });
  const kept = next.map((s) => s.id);
  app.data.sessions = next;
  app.data.poems = app.data.poems.filter((p) => kept.includes(p.session));
  changed();
}

export function saveSite({ title, subtitle, note }) {
  Object.assign(app.data, { title, subtitle, note });
  changed();
}
