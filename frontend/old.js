// const CACHE_NAME = "strategy-cache-v1";
// const API_CACHE_NAME = "strategy-api-cache";
// // Install and cache static assets
// self.addEventListener("install", (event) => {
//   console.log("Service Worker installing...");
//   event.waitUntil(
//     caches.open(CACHE_NAME).then((cache) => {
//       return cache.addAll([
//         "/strategy/",
//         "/strategy/index.html",
//         "/strategy/favicon.ico",
//       ]);
//     })
//   );
// });
// // Activate and cleanup old caches
// self.addEventListener("activate", (event) => {
//   console.log("Service Worker activated.");
//   event.waitUntil(
//     caches.keys().then((keys) =>
//       Promise.all(
//         keys.map((key) => {
//           if (key !== CACHE_NAME && key !== API_CACHE_NAME) {
//             console.log("Deleting old cache:", key);
//             return caches.delete(key);
//           }
//         })
//       )
//     )
//   );
// });
// // Fetch event: Cache API responses
// self.addEventListener("fetch", (event) => {
//   const url = new URL(event.request.url);
//   if (
//     url.origin === "http://192.168.10.145:9090" ||
//     url.origin === "http://192.168.10.145:4000"
//   ) {
//     console.log("Intercepting API Request:", event.request.url);
//     event.respondWith(
//       caches.open(API_CACHE_NAME).then((cache) => {
//         return fetch(event.request)
//           .then((response) => {
//             console.log("Caching API Response:", event.request.url);
//             cache.put(event.request, response.clone());
//             return response;
//           })
//           .catch((error) => {
//             console.log("Fetching from cache due to error:", event.request.url);
//             return caches.match(event.request);
//           });
//       })
//     );
//     return;
//   }
//   // Handle other requests
//   event.respondWith(
//     caches.match(event.request).then((response) => {
//       return response || fetch(event.request);
//     })
//   );
// });

self.addEventListener("install", (event) => {
  // console.log("[Service Worker] Installing...");
  event.waitUntil(
    caches.open("strategy-cache").then((cache) => {
      return cache.addAll([
        "/strategy", // Without trailing slash
        "/strategy/", // With trailing slash
        "/strategy/index.html",
        "/strategy/favicon.ico",
      ]);
    })
  );
});
self.addEventListener("fetch", (event) => {
  // console.log("[Service Worker] Fetching:", event.request.url);
  // Ensure it handles requests to /strategy properly
  let requestUrl = new URL(event.request.url);
  if (requestUrl.pathname === "/strategy") {
    event.respondWith(
      caches
        .match("/strategy/")
        .then((response) => response || fetch(event.request))
    );
  } else {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
});
