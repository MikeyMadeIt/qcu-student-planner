/* Kyusiyu Student Planner service worker.
   - Network-first for pages, scripts and styles so updates are never held back by the cache.
   - Cache-first only for images, icons and pinned CDN files.
   - Auth and admin pages and non-GET requests are never cached. */

const CACHE = 'kyusiyu-planner-v13';
const SUPABASE_SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
let supabaseSdkInFlight = null;
const PRECACHE = [
    'manifest.json',
    'assets/icons/icon-192.png',
    'assets/icons/icon-512.png',
    'assets/icons/favicon-16x16.png',
    'assets/icons/favicon-32x32.png',
    'assets/icons/favicon.ico',
    'assets/icons/apple-touch-icon.png',
    'assets/icons/icon-maskable-192.png',
    'assets/icons/icon-maskable-512.png',
    'assets/icons/lucide-sprite.svg',
];
// Keep every personalized application shell out of Cache Storage. Vercel sets
// no-store too, but the service worker must enforce this across deployments.
const NEVER_CACHE = ['/pages/auth/', '/pages/admin/', '/pages/app/'];
self.addEventListener('install', (event) => {
    // Cache entries individually so one missing file cannot silently
    // discard the whole precache.
    event.waitUntil(caches.open(CACHE).then((c) => Promise.all(
        PRECACHE.map((url) => c.add(url).catch((error) => {
            console.warn('Precache failed', url, error);
        }))
    )));
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
        .then(() => self.clients.claim()));
});

function store(req, res, event) {
    if (res && res.status === 200 && !/no-store/i.test(res.headers.get('Cache-Control') || '')) {
        const copy = res.clone();
        const put = caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => { });
        // Keep the worker alive until the write lands.
        if (event && typeof event.waitUntil === 'function') event.waitUntil(put);
    }
    return res;
}

function isSupabaseSdkRequest(url) {
    return url.href === SUPABASE_SDK_URL;
}

function isValidSupabaseSdkResponse(response) {
    if (!response || response.status !== 200 || response.type === 'opaque' ||
        response.redirected || response.url !== SUPABASE_SDK_URL) return false;

    const contentType = (response.headers.get('Content-Type') || '').split(';', 1)[0].trim().toLowerCase();
    return [
        'application/javascript',
        'text/javascript',
        'application/ecmascript',
        'text/ecmascript',
        'application/x-javascript',
    ].includes(contentType);
}

function createSupabaseSdkRequest() {
    return new Request(SUPABASE_SDK_URL, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-cache',
        headers: {
            Accept: 'application/javascript, text/javascript;q=0.9, */*;q=0.1',
        },
    });
}

function supabaseSdkNetworkFirst() {
    if (supabaseSdkInFlight) {
        return supabaseSdkInFlight.then((response) => response.clone());
    }

    const request = supabaseSdkNetworkFirstOnce();
    supabaseSdkInFlight = request;
    return request.then((response) => response.clone()).finally(() => {
        if (supabaseSdkInFlight === request) supabaseSdkInFlight = null;
    });
}

async function supabaseSdkNetworkFirstOnce() {
    const sdkRequest = createSupabaseSdkRequest();
    let cache = null;
    let cached = null;

    try {
        cache = await caches.open(CACHE);
        cached = await cache.match(sdkRequest);
        if (cached && !isValidSupabaseSdkResponse(cached)) {
            await cache.delete(sdkRequest);
            cached = null;
        }
    } catch (error) {
        // Cache Storage is optional for this route; still try the network.
        cache = null;
        cached = null;
    }

    try {
        // This fixed request avoids forwarding headers or credentials from the
        // intercepted page request and makes the cross-origin response readable.
        const response = await fetch(sdkRequest);
        if (!isValidSupabaseSdkResponse(response)) {
            throw new Error('Invalid Supabase SDK response.');
        }

        if (cache) {
            try {
                await cache.put(sdkRequest, response.clone());
            } catch (error) {
                // A valid network response remains usable if caching fails.
            }
        }
        return response;
    } catch (error) {
        if (cached && isValidSupabaseSdkResponse(cached)) return cached;
        return new Response('Supabase SDK is unavailable.', {
            status: 502,
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Cache-Control': 'no-store',
            },
        });
    }
}

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET')
        return;
    const url = new URL(req.url);
    const sameOrigin = url.origin === self.location.origin;
    const isCdn = url.hostname === 'cdn.jsdelivr.net' || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

    if (isSupabaseSdkRequest(url)) {
        event.respondWith(supabaseSdkNetworkFirst(req));
        return;
    }

    if (!sameOrigin && !isCdn)
        return;
    if (sameOrigin && NEVER_CACHE.some((p) => url.pathname.includes(p)))
        return;
    const isStatic = isCdn || /\.(png|jpe?g|webp|svg|ico|woff2?)$/i.test(url.pathname);
    if (isStatic && sameOrigin) {
        // Stale-while-revalidate for same-origin images/icons so a replaced
        // file under the same name eventually refreshes without a cache bump.
        event.respondWith(caches.match(req).then((hit) => {
            const network = fetch(req).then((res) => store(req, res, event)).catch(() => hit);
            return hit || network;
        }));
        return;
    }
    if (isStatic) {
        event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => store(req, res, event))));
        return;
    }
    event.respondWith(fetch(req).then((res) => store(req, res, event)).catch(() => caches.match(req).then((hit) => {
        if (hit) return hit;
        if (req.mode === 'navigate') {
            return new Response(
                '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
                '<meta name="viewport" content="width=device-width, initial-scale=1">' +
                '<title>Offline · Kyusiyu Student Planner</title></head><body>' +
                '<main style="font-family:system-ui,sans-serif;padding:2rem;text-align:center">' +
                '<h1>You are offline</h1><p>Reconnect to the internet, then reload Kyusiyu Student Planner.</p>' +
                '</main></body></html>',
                { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
            );
        }
        return new Response('Offline', { status: 503 });
    })));
});
