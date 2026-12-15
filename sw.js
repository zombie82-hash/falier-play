// PROTOTYPE - NOT FOR PRODUCTION
// The service worker that makes the phone build an installable app (PWA, after play: "PWA로 만들어줘").
// It keeps the game's files on the phone, so a second visit opens at once and plays without a network.
//  - Its address carries the build's version (sw.js?v=<BUILD>, registered by index.html), so each build
//    gets its own cache and the old one is dropped when the new worker takes over.
//  - The page itself (index.html) is asked of the network first, so a new build is found at once;
//    without a network the kept copy opens.
//  - Every other file is served from the phone once it has been fetched (cache first). The core files
//    are fetched at install; a port's or an event's painting is kept the first time it is shown.
//  - Sound and music are left to the browser: audio asks for pieces of a file (range requests), which a
//    cache cannot answer well on every phone. Without a network the game simply plays silent.
const V = new URL(self.location.href).searchParams.get('v') || 'dev';
const CACHE = 'falier-' + V;
const q = f => f + (V === 'dev' ? '' : '?v=' + V); // the scripts' addresses, as publish-falier.sh stamps them
const CORE = [
  './', 'manifest.webmanifest',
  ...['config.js', 'theme.js', 'ports.js', 'assets/world.js', 'assets/ports/list.js', 'assets/ships/ships.js',
    'assets/icons/icons.js', 'assets/title/title.js', 'assets/crest/crest.js', 'assets/goods/goods.js',
    'assets/goods/gear.js', 'assets/mapart.js', 'sea.js', 'lang/ko.js', 'lang/en.js'].map(q),
  'vendor/fonts/FalierSans-Regular.woff2', 'vendor/fonts/FalierSans-SemiBold.woff2', 'vendor/fonts/FalierSans-Bold.woff2',
  'vendor/fonts/FalierSerif-Bold.woff2', 'vendor/fonts/FalierSerif-ExtraBold.woff2',
  'assets/appicon/icon-192.png', 'assets/appicon/icon-512.png',
];

self.addEventListener('install', e => {
  // each file on its own, so one missing file does not stop the rest from being kept
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('falier-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const isAudio = u => /\/assets\/(music|sfx)\//.test(u.pathname) || /\.(m4a|mp3|ogg|wav)$/.test(u.pathname);

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin || r.headers.has('range') || isAudio(u)) return;
  if (r.mode === 'navigate') {
    // the page: the network first (a new build is seen at once), the kept copy when offline
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)); }
      return res;
    }).catch(() => caches.match('./', { cacheName: CACHE }).then(m => m || caches.match(r))));
    return;
  }
  // everything else: the phone's copy first; fetched and kept the first time
  e.respondWith(caches.open(CACHE).then(c => c.match(r).then(m => m || fetch(r).then(res => {
    if (res.ok && res.status === 200) c.put(r, res.clone());
    return res;
  }))));
});
