import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { NetworkOnly, Serwist, Strategy } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

/**
 * Custom strategy that fetches an image and strips any
 * Content-Disposition: attachment header so the browser always
 * renders the image inline instead of triggering a download.
 */
class InlineImageStrategy extends Strategy {
  async _handle(request: Request): Promise<Response> {
    const fetchRequest =
      request.mode === "navigate"
        ? new Request(request.url, { headers: request.headers })
        : request;
    const networkResponse = await fetch(fetchRequest);
    const headers = new Headers(networkResponse.headers);
    headers.delete("Content-Disposition");
    return new Response(networkResponse.body, {
      status: networkResponse.status,
      statusText: networkResponse.statusText,
      headers,
    });
  }
}

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,

  runtimeCaching: [
    // Cloudflare Insights beacons go straight to the network; caching them causes "no-response" errors.
    {
      matcher: ({ url }) =>
        url.hostname === "static.cloudflareinsights.com" ||
        url.pathname.includes("beacon.min.js"),
      handler: new NetworkOnly(),
    },

    // Cross-origin requests are never cached.
    {
      matcher: ({ url }) => url.origin !== self.location.origin,
      handler: new NetworkOnly(),
    },

    // Images open inline instead of downloading (see InlineImageStrategy).
    {
      matcher: ({ request, url }) =>
        request.destination === "image" ||
        url.pathname.startsWith("/_next/image"),
      handler: new InlineImageStrategy(),
    },
    // Serwist defaults; must stay last.
    ...defaultCache,
  ],
});

serwist.addEventListeners();
