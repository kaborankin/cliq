// Service Worker for caching assets and API responses

const CACHE_NAME = 'primedep-cache-v1';
const urlsToCache = [
  '/',
  '/globals.css',
];

// Install handler - cache critical assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch handler - network first, fallback to cache
self.addEventListener('fetch', event => {
  // Skip non-GET requests and browser extensions
  if (event.request.method !== 'GET' || event.request.url.startsWith('chrome-extension')) {
    return;
  }
  
  event.respondWith(
    // For API requests
    event.request.url.includes('/api/') ?
      networkFirstStrategy(event) : staleWhileRevalidate(event)
  );
});

// Network-first strategy for API requests
async function networkFirstStrategy(event) {
  try {
    return await fetch(event.request);
  } catch (error) {
    const cachedResponse = await caches.match(event.request);
    return cachedResponse || new Response('Network error', { status: 408 });
  }
}

// Stale-while-revalidate for static assets
async function staleWhileRevalidate(event) {
  const cache = await caches.open(CACHE_NAME);
  
  // Try to get cached response
  const cachedResponse = await cache.match(event.request);
  
  // Create promise to update cache
  const fetchPromise = fetch(event.request)
    .then(networkResponse => {
      cache.put(event.request, networkResponse.clone());
      return networkResponse;
    })
    .catch(error => console.log('Failed to fetch:', error));
  
  // Return cached response immediately if available, otherwise wait for network
  return cachedResponse || fetchPromise;
}
