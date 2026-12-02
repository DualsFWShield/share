const CACHE_NAME = 'aethershare-v7';
const ASSETS = [
    './',
    './index.html',
    './style.css',
    './dfws-adapter.css',
    './dfws-bridge.js',
    './script.js',
    './nfc.js',
    './features.js',
    './p2p.js',
    './qrstream.js',
    './manifest.json',
    './lib/jsQR.min.js',
    './lib/peerjs.min.js',
    './lib/qrcode.min.js'
];

self.addEventListener('install', (event) => {
    // Force the waiting service worker to become the active service worker.
    self.skipWaiting();
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(ASSETS))
    );
});

self.addEventListener('activate', (event) => {
    // Tell the active service worker to take control of the page immediately.
    event.waitUntil(self.clients.claim());
    
    // Clear old caches
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Network-first strategy for forced updates
self.addEventListener('fetch', (event) => {
    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                // If we get a valid response from the network, cache it and return it
                const isDfws = event.request.url.startsWith('https://ui.dualsfwshield.be/DFWS-Core/');
                if (networkResponse && networkResponse.status === 200 && (networkResponse.type === 'basic' || isDfws)) {
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseToCache);
                    });
                }
                return networkResponse;
            })
            .catch(() => {
                // If network fails (offline), return from cache
                return caches.match(event.request);
            })
    );
});
