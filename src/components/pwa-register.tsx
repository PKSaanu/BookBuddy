'use client';

import { useEffect } from 'react';

/**
 * Registers the lightweight service worker so browsers recognize BookBuddy
 * as a full standalone installable PWA rather than a browser-tab shortcut.
 */
export default function PwaRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1';

    if (window.location.protocol === 'https:' || isLocal) {
      // Clear any stale dev caches on localhost so client JS chunks never lag behind SSR HTML
      if (isLocal && 'caches' in window) {
        caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
      }

      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((registration) => {
          registration.update().catch(() => {});
        })
        .catch((err) => {
          console.warn('Service worker registration failed:', err);
        });
    }
  }, []);

  return null;
}
