// AmeriLend Progressive Web App Service Worker
// Implements offline functionality, push notifications, and caching strategies

import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, CacheFirst, NetworkFirst } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import { BackgroundSyncPlugin } from 'workbox-background-sync';

// Service Worker version
const SW_VERSION = '1.0.0';
const CACHE_NAME = 'amerilend-v1';

console.log(`🚀 AmeriLend Service Worker v${SW_VERSION} initializing...`);

// Precache and route static assets
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Cache strategy for API responses
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/'),
  new NetworkFirst({
    cacheName: 'api-cache',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 5 * 60, // 5 minutes
      }),
    ],
  })
);

// Cache strategy for images
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'images-cache',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
      }),
    ],
  })
);

// Cache strategy for documents and static assets
registerRoute(
  ({ request }) => 
    request.destination === 'document' ||
    request.destination === 'script' ||
    request.destination === 'style',
  new StaleWhileRevalidate({
    cacheName: 'static-cache',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

// Background sync for offline loan applications
const bgSyncPlugin = new BackgroundSyncPlugin('loan-applications', {
  maxRetentionTime: 24 * 60 // Retry for max of 24 Hours (specified in minutes)
});

// Handle offline loan application submissions
registerRoute(
  ({ url, request }) => 
    url.pathname === '/api/loans/apply' && request.method === 'POST',
  new NetworkFirst({
    cacheName: 'loan-applications',
    plugins: [bgSyncPlugin],
  })
);

// Install event - cache essential resources
self.addEventListener('install', (event) => {
  console.log('📦 Service Worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('✅ Cache opened successfully');
      return cache.addAll([
        '/',
        '/static/js/bundle.js',
        '/static/css/main.css',
        '/manifest.json',
        '/offline.html',
        '/assets/logo-192.png',
        '/assets/logo-512.png'
      ]);
    }).catch((error) => {
      console.error('❌ Cache installation failed:', error);
    })
  );
  
  // Force waiting service worker to become active
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('🔄 Service Worker activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName.includes('amerilend')) {
            console.log(`🗑️ Deleting old cache: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✅ Service Worker activated');
      // Claim all clients immediately
      return self.clients.claim();
    })
  );
});

// Fetch event - handle network requests
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests for background sync
  if (event.request.method !== 'GET') {
    return;
  }
  
  // Handle offline fallback
  event.respondWith(
    fetch(event.request).catch(() => {
      // If request fails, try cache
      return caches.match(event.request).then((response) => {
        if (response) {
          return response;
        }
        
        // If no cache match and it's an HTML request, return offline page
        if (event.request.headers.get('accept').includes('text/html')) {
          return caches.match('/offline.html');
        }
        
        // For API requests, return a custom offline response
        if (event.request.url.includes('/api/')) {
          return new Response(
            JSON.stringify({
              error: 'Offline',
              message: 'You are currently offline. This action will be retried when you reconnect.',
              cached: true
            }),
            {
              status: 503,
              statusText: 'Service Unavailable',
              headers: {
                'Content-Type': 'application/json'
              }
            }
          );
        }
        
        return new Response('Offline', { status: 503 });
      });
    })
  );
});

// Push notification event
self.addEventListener('push', (event) => {
  console.log('📬 Push notification received');
  
  let notificationData = {
    title: 'AmeriLend Notification',
    body: 'You have a new update',
    icon: '/assets/logo-192.png',
    badge: '/assets/badge-72.png',
    tag: 'amerilend-notification',
    data: {
      url: '/'
    }
  };
  
  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = { ...notificationData, ...data };
    } catch (error) {
      console.error('Failed to parse push data:', error);
      notificationData.body = event.data.text();
    }
  }
  
  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      data: notificationData.data,
      actions: [
        {
          action: 'view',
          title: 'View',
          icon: '/assets/action-view.png'
        },
        {
          action: 'dismiss',
          title: 'Dismiss',
          icon: '/assets/action-dismiss.png'
        }
      ],
      vibrate: [200, 100, 200],
      requireInteraction: true
    })
  );
});

// Notification click event
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Notification clicked:', event.action);
  
  event.notification.close();
  
  if (event.action === 'dismiss') {
    return;
  }
  
  // Handle notification click
  const urlToOpen = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if app is already open
      for (const client of clientList) {
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Open new window if app not found
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Background sync event
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync triggered:', event.tag);
  
  if (event.tag === 'loan-application-sync') {
    event.waitUntil(
      syncLoanApplications()
    );
  }
});

// Sync offline loan applications
async function syncLoanApplications() {
  try {
    const cache = await caches.open('offline-loan-applications');
    const requests = await cache.keys();
    
    for (const request of requests) {
      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.delete(request);
          console.log('✅ Synced offline loan application');
        }
      } catch (error) {
        console.error('❌ Failed to sync loan application:', error);
      }
    }
  } catch (error) {
    console.error('❌ Background sync failed:', error);
  }
}

// Message event - communication with main thread
self.addEventListener('message', (event) => {
  console.log('📨 Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_VERSION') {
    event.ports[0].postMessage({ version: SW_VERSION });
  }
  
  if (event.data && event.data.type === 'CACHE_LOAN_APPLICATION') {
    // Cache loan application for offline submission
    event.waitUntil(
      caches.open('offline-loan-applications').then((cache) => {
        const request = new Request('/api/loans/apply', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(event.data.payload)
        });
        return cache.put(request, new Response('cached'));
      })
    );
  }
});

// Periodic background sync (if supported)
if ('periodicSync' in self.registration) {
  self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'loan-status-check') {
      event.waitUntil(
        checkLoanStatusUpdates()
      );
    }
  });
}

// Check for loan status updates
async function checkLoanStatusUpdates() {
  try {
    const response = await fetch('/api/loans/status-updates');
    if (response.ok) {
      const updates = await response.json();
      
      for (const update of updates) {
        await self.registration.showNotification('Loan Status Update', {
          body: `Your loan application #${update.id} status has been updated to: ${update.status}`,
          icon: '/assets/logo-192.png',
          tag: `loan-${update.id}`,
          data: { url: `/loans/${update.id}` }
        });
      }
    }
  } catch (error) {
    console.error('❌ Failed to check loan status updates:', error);
  }
}

// Handle unhandled promise rejections
self.addEventListener('unhandledrejection', (event) => {
  console.error('❌ Unhandled promise rejection in SW:', event.reason);
});

// Error event
self.addEventListener('error', (event) => {
  console.error('❌ Service Worker error:', event.error);
});

console.log('✅ AmeriLend Service Worker setup complete');