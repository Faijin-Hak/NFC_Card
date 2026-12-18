// Keep this list in sync with the image paths in script.js.
const base = self.registration.scope;
const cacheName = 'digital-card:' + base + ':v1';
const files = [
    'index.html', 'style.css', 'script.js', 'assets/profile.jpg',
    'assets/photo1.JPG', 'assets/photo2.JPG', 'assets/photo3.JPG',
    'assets/photo4.JPG', 'assets/gcash.jpeg', 'assets/maribank.jpg'
].map(path => new URL(path, base).href);

async function saveSite() {
    const cache = await caches.open(cacheName);
    // addAll commits the whole set together. Revalidate via HTTP when online.
    await cache.addAll(files.map(url => new Request(url, {cache: 'no-cache'})));
}
self.addEventListener('install', event => {
    event.waitUntil(saveSite().then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    url.search = '';
    url.hash = '';
    const key = url.href === base ? files[0] : url.href;
    if (!files.includes(key)) return;
    event.respondWith(caches.open(cacheName).then(cache => cache.match(key))
        .catch(() => null).then(hit => hit || fetch(event.request)));
});

let refreshing;
async function refresh(client) {
    const cache = await caches.open(cacheName);
    const before = await Promise.all(files.map(url => cache.match(url)));
    try {
        await saveSite();
    } catch {
        client?.postMessage('incomplete');
        return;
    }
    for (const [i, old] of before.entries()) {
        const fresh = await cache.match(files[i]);
        const tag = fresh.headers.get('etag');
        if (tag && tag === old?.headers.get('etag')) continue;
        const a = new Uint8Array(await old?.arrayBuffer());
        const b = new Uint8Array(await fresh.arrayBuffer());
        if (a.length !== b.length || a.some((value, j) => value !== b[j])) {
            client?.postMessage('updated');
            break;
        }
    }
}
self.addEventListener('message', event => {
    if (event.data !== 'refresh') return;
    refreshing ||= refresh(event.source).finally(() => { refreshing = null; });
    event.waitUntil(refreshing);
});
