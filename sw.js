'use strict';

// Increment this version when releasing a new shell. Updates wait until all
// current app windows close; a running concert timer is never reloaded.
const CACHE_PREFIX = 'stay-cue-shell-';
// v3 adds the imported lyric catalogue to the cached, self-contained index.
// Do not skipWaiting: closing existing app windows applies the update safely.
const CACHE_NAME = CACHE_PREFIX + 'v3';
const ROOT = new URL('./', self.location.href);
const INDEX = new URL('index.html', ROOT).href;
const ASSET_MANIFEST = new URL('shell-assets.json', ROOT).href;
const BASE_SHELL = ['index.html', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'shell-assets.json']
  .map(path => new URL(path, ROOT).href);

function shellUrls(manifest) {
  const paths = Array.isArray(manifest) ? manifest : manifest?.assets;
  if (!Array.isArray(paths) || !paths.length || paths.length > 500) {
    throw new Error('Invalid offline asset manifest');
  }
  const urls = paths.map(path => {
    if (typeof path !== 'string') throw new Error('Invalid offline asset path');
    const url = new URL(path, ROOT);
    if (url.origin !== ROOT.origin || !url.pathname.startsWith(ROOT.pathname) || url.search || url.hash) {
      throw new Error('Offline assets must belong to this app');
    }
    return url.href;
  });
  return [...new Set([...BASE_SHELL, ...urls])];
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const manifestResponse = await fetch(ASSET_MANIFEST, { cache: 'reload' });
    if (!manifestResponse.ok) throw new Error('Offline asset manifest is unavailable');
    const shell = shellUrls(await manifestResponse.json());
    const cache = await caches.open(CACHE_NAME);
    // addAll is atomic: a failed sheet download cannot produce a shell that
    // claims to be ready while silently missing part of the source material.
    await cache.addAll(shell.map(url => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        // Revalidate hosted HTML so a previous release's HTTP freshness window
        // cannot hide newly embedded lyrics after the worker updates.
        const response = await fetch(request, { cache: 'no-cache' });
        if (response.ok && response.type === 'basic' &&
            response.headers.get('content-type')?.includes('text/html')) {
          event.waitUntil(cache.put(INDEX, response.clone()));
          return response;
        }
        return (await cache.match(INDEX)) || response;
      } catch {
        return (await cache.match(INDEX)) || new Response(
          '離線檔案尚未儲存，請連線後重新開啟 STAY Cue。',
          { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
        );
      }
    })());
    return;
  }

  url.search = '';
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(url.href)) || fetch(request);
  })());
});

// The interface can ask registration.active through a MessageChannel before
// saying "已可離線"; ready alone does not check every shell entry.
self.addEventListener('message', event => {
  if (event.data?.type !== 'CHECK_OFFLINE_READY') return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const manifestResponse = await cache.match(ASSET_MANIFEST);
      if (!manifestResponse) throw new Error('Missing offline asset manifest');
      const shell = shellUrls(await manifestResponse.json());
      const entries = await Promise.all(shell.map(url => cache.match(url)));
      event.ports[0]?.postMessage({
        type: 'OFFLINE_READY', ready: entries.every(Boolean),
        cachedCount: entries.filter(Boolean).length, totalCount: shell.length, version: CACHE_NAME
      });
    } catch {
      event.ports[0]?.postMessage({ type: 'OFFLINE_READY', ready: false, version: CACHE_NAME });
    }
  })());
});
