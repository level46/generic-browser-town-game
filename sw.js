// Keeps the files of the game, so it can be played offline. Online everything comes fresh from the network. Other apps may live on the same address, so this only touches its own caches (gbtg-*).
// Raise the version with every change to the files.
const CACHE = 'gbtg-v2';
const ASSETS = [
  './play.html', './style.css', './slotboard.ttf', './logo.svg', './manifest.webmanifest', './icons/icon.svg', './icons/tab.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './vendor/three.module.js', './vendor/three.core.js', './data/town.json', './data/town.bin', './data/ground.png', './src/body.js', './src/controls.js', './src/daily.js', './src/english.js', './src/figures.js', './src/fx.js', './src/input.js', './src/install.js', './src/lang.js', './src/main.js', './src/manga.js', './src/money.js', './src/quests.js', './src/reader.js', './src/road.js', './src/rooms.js', './src/scene.js', './src/shapes.js', './src/sound.js', './src/stars.js', './src/story.js', './src/things.js', './src/town.js', './src/traffic.js', './src/ui.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('gbtg-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const app = req.mode === 'navigate' && url.pathname.endsWith('/play.html');
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req, req.mode === 'navigate' ? undefined : { cache: 'no-cache' });
      if (res.ok && !res.redirected && res.type === 'basic' && (app || req.mode !== 'navigate')) cache.put(app ? './play.html' : req, res.clone());
      return res;
    } catch (err) {
      const kept = await cache.match(req.mode === 'navigate' ? './play.html' : req, { ignoreSearch: true });
      if (kept) return kept;
      throw err;
    }
  })());
});
