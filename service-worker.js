// Define the cache name and the list of URLs to cache.
// Increment the version number (e.g., v1, v2) when you make changes to your cached assets
// to ensure users get the latest version.
const CACHE_NAME = 'pwa-calculator-cache-v1';
const urlsToCache = [
    '/',             // Caches the root URL (your index.html)
    '/index.html',   // Explicitly cache index.html
    '/style.css',    // Cache your custom CSS
    '/script.js',    // Cache your calculator JavaScript
    '/manifest.json',// Cache your PWA manifest
    'https://cdn.tailwindcss.com' // Cache the Tailwind CSS CDN (important for offline styling)
    // Add any other assets your app needs to function offline (e.g., images, fonts)
];

/**
 * Event listener for the 'install' event.
 * This is where you pre-cache assets when the service worker is first installed.
 */
self.addEventListener('install', (event) => {
    // waitUntil ensures the service worker isn't installed until the caching is complete.
    event.waitUntil(
        caches.open(CACHE_NAME) // Open the named cache
            .then((cache) => {
                console.log('Service Worker: Opened cache');
                // Add all the specified URLs to the cache.
                return cache.addAll(urlsToCache);
            })
            .catch((error) => {
                console.error('Service Worker: Failed to open cache or add URLs', error);
            })
    );
});

/**
 * Event listener for the 'fetch' event.
 * This intercepts network requests and serves cached content if available.
 */
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request) // Try to find the request in the cache
            .then((response) => {
                // If a response is found in the cache, return it.
                if (response) {
                    console.log('Service Worker: Serving from cache:', event.request.url);
                    return response;
                }
                // If not found in cache, fetch from the network.
                console.log('Service Worker: Fetching from network:', event.request.url);
                return fetch(event.request);
            })
            .catch((error) => {
                console.error('Service Worker: Fetch failed:', error);
                // You could return an offline page here if desired
                // return caches.match('/offline.html');
            })
    );
});

/**
 * Event listener for the 'activate' event.
 * This is where you clean up old caches to ensure only the latest version is used.
 */
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [CACHE_NAME]; // Only keep the current cache version

    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // Delete any caches that are not in the whitelist (i.e., old versions).
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('Service Worker: Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    // Ensure the service worker takes control of all pages immediately.
    return self.clients.claim();
});
