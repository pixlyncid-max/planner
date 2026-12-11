const CACHE_VERSION = 'planner-shell-v1';
const SHELL_ASSETS = [
    '/offline',
    '/manifest.webmanifest',
    '/icons/logo.svg',
    '/icons/icon-180.png',
    '/icons/icon-192.png',
    '/icons/icon-512.png',
    '/pixel/logo-calendar.png',
];

const STATIC_PREFIXES = ['/build/', '/icons/', '/pixel/'];

const USER_DATA_PREFIXES = [
    '/dashboard',
    '/konten',
    '/contents',
    '/calendar',
    '/tugas',
    '/tasks',
    '/report',
    '/reports',
    '/pengaturan',
    '/akun',
    '/pilar-konten',
    '/template',
    '/tim',
    '/team',
    '/pemberitahuan',
    '/data/',
    '/admin',
    '/api',
];

function isStaticAsset(pathname) {
    if (pathname === '/manifest.webmanifest' || pathname === '/offline') {
        return true;
    }

    return STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isUserDataRequest(request, url) {
    if (request.headers.has('X-Inertia') || request.headers.get('X-Requested-With') === 'XMLHttpRequest') {
        return true;
    }

    return USER_DATA_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_VERSION)
            .then((cache) => cache.addAll(SHELL_ASSETS))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_VERSION)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) {
        return;
    }

    // Never cache user data responses or Inertia XHR payloads.
    if (isUserDataRequest(request, url)) {
        if (request.mode === 'navigate') {
            event.respondWith(
                fetch(request).catch(async () => {
                    const cachedOffline = await caches.match('/offline');
                    return cachedOffline || Response.error();
                }),
            );
        }
        return;
    }

    // Static app-shell assets: cache-first, falling back to network.
    if (isStaticAsset(url.pathname)) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) {
                    return cached;
                }
                return fetch(request).then((response) => {
                    if (response && response.status === 200 && response.type === 'basic') {
                        const cacheControl = (response.headers.get('Cache-Control') || '').toLowerCase();
                        if (!cacheControl.includes('no-store') && !cacheControl.includes('private')) {
                            const clone = response.clone();
                            caches.open(CACHE_VERSION).then((cache) => cache.put(request, clone));
                        }
                    }
                    return response;
                });
            }),
        );
        return;
    }

    // Other navigations: network-first with offline fallback.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(async () => {
                const cachedOffline = await caches.match('/offline');
                return cachedOffline || Response.error();
            }),
        );
    }
});
