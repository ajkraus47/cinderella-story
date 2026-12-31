/* Offline player for the family app.
   Every game address carries its version (g/garden@1a2b3c/…), so a game that is open keeps
   exactly the files it started with, even while a newer version is being put next to it. */
const SCOPE = new URL('./', self.location).pathname;
const SHELL = 'gg-shell-1', FILES = 'gg-files', STATE = 'gg-state';
const MARK = '<!--family-app-shell-->';
const maps = new Map();

async function keepShell() {
  const res = await fetch(new Request(SCOPE, { cache: 'no-cache' }));
  // A hotel or café sign-in page also answers "200 OK". Only ever keep our own page.
  if (!res.ok || res.redirected || !(await res.clone().text()).includes(MARK)) throw new Error('not the app');
  await (await caches.open(SHELL)).put(SCOPE, res.clone());
  return res;
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(keepShell());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gg-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'keep-shell' && e.ports[0]) {
    e.waitUntil(keepShell().then(() => e.ports[0].postMessage(true), () => e.ports[0].postMessage(false)));
  }
});

async function state(name) {
  const hit = await (await caches.open(STATE)).match(SCOPE + 's/' + name);
  return hit ? hit.json() : null;
}

async function mapOf(tag) {
  if (!maps.has(tag)) {
    const m = await state('map/' + tag);
    if (!m) return null;
    maps.set(tag, m);
  }
  return maps.get(tag);
}

function cut(blob, type, range) {
  const head = { 'content-type': type, 'accept-ranges': 'bytes', 'cache-control': 'no-store' };
  // Safari only plays sound from a server that answers byte ranges, so this has to be exact.
  const m = /^bytes=(\d*)-(\d*)$/.exec(range || '');
  if (!m || (!m[1] && !m[2])) {
    head['content-length'] = String(blob.size);
    return new Response(blob, { status: 200, headers: head });
  }
  const from = m[1] ? Number(m[1]) : Math.max(0, blob.size - Number(m[2]));
  const to = m[1] && m[2] ? Math.min(Number(m[2]), blob.size - 1) : blob.size - 1;
  if (from > to || from >= blob.size) {
    return new Response(null, { status: 416, headers: { 'content-range': `bytes */${blob.size}` } });
  }
  head['content-range'] = `bytes ${from}-${to}/${blob.size}`;
  head['content-length'] = String(to - from + 1);
  return new Response(blob.slice(from, to + 1, type), { status: 206, headers: head });
}

async function game(path, req) {
  const slash = path.indexOf('/');
  const tag = slash < 0 ? path : path.slice(0, slash);
  let rest = slash < 0 ? '' : path.slice(slash + 1);
  if (!tag.includes('@')) {
    // One game may link to another without knowing its version.
    const now = (await state('now')) || {};
    if (!now[tag]) return new Response('Not here yet', { status: 404 });
    return Response.redirect(`${SCOPE}g/${tag}@${now[tag]}/${rest}`, 302);
  }
  if (rest === '' || rest.endsWith('/')) rest += 'index.html';
  const map = await mapOf(tag);
  const entry = map && map[decodeURIComponent(rest)];
  const hit = entry && (await (await caches.open(FILES)).match(SCOPE + 'f/' + entry[0]));
  if (!hit) {
    for (const c of await self.clients.matchAll()) c.postMessage({ missing: tag + '/' + rest });
    return new Response('Not found', { status: 404 });
  }
  return cut(await hit.blob(), entry[1], req.headers.get('range'));
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE)) return;
  const path = url.pathname.slice(SCOPE.length);
  if (path.startsWith('g/')) e.respondWith(game(path.slice(2), e.request));
  else if (path === '' || path === 'index.html') {
    e.respondWith((async () => {
      const kept = await (await caches.open(SHELL)).match(SCOPE);
      const fresh = keepShell();
      if (!kept) return fresh.catch(() => fetch(e.request));
      e.waitUntil(fresh.catch(() => {}));
      return kept;
    })());
  }
});
