if (!self.define) {
  let e,
    s = {};
  const n = (n, i) => (
    (n = new URL(n + ".js", i).href),
    s[n] ||
      new Promise((s) => {
        if ("document" in self) {
          const e = document.createElement("script");
          (e.src = n), (e.onload = s), document.head.appendChild(e);
        } else (e = n), importScripts(n), s();
      }).then(() => {
        let e = s[n];
        if (!e) throw new Error(`Module ${n} didn’t register its module`);
        return e;
      })
  );
  self.define = (i, t) => {
    const r =
      e ||
      ("document" in self ? document.currentScript.src : "") ||
      location.href;
    if (s[r]) return;
    let o = {};
    const c = (e) => n(e, r),
      a = { module: { uri: r }, exports: o, require: c };
    s[r] = Promise.all(i.map((e) => a[e] || c(e))).then((e) => (t(...e), o));
  };
}
define(["./workbox-e53bb36f"], function (e) {
  "use strict";
  self.skipWaiting(),
    e.clientsClaim(),
    e.precacheAndRoute(
      [
        { url: "assets/index-Bv9BKY6D.css", revision: null },
        { url: "assets/index-D5xkgypt.js", revision: null },
        { url: "index.html", revision: "62644e3405a7e9517c3311bb7a523d9d" },
        { url: "offline.html", revision: "2307417dfb356d6376e452e6be3eb70e" },
        { url: "old.js", revision: "79299955cbdaa4268e40288c5d9498f2" },
        { url: "registerSW.js", revision: "f4a44144df9dd4360a220eb7cea6d92f" },
        {
          url: "manifest.webmanifest",
          revision: "e3365fa36e710e218f68a30af3e3f4d4",
        },
      ],
      {}
    ),
    e.cleanupOutdatedCaches(),
    e.registerRoute(
      new e.NavigationRoute(e.createHandlerBoundToURL("index.html"))
    ),
    e.registerRoute(
      ({ request: e }) => "document" === e.destination,
      new e.NetworkFirst({
        cacheName: "html-cache",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 10, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      ({ request: e }) => ["style", "script", "worker"].includes(e.destination),
      new e.StaleWhileRevalidate({
        cacheName: "static-resources",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 604800 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /^http:\/\/192\.168\.10\.145:9090\/strategy\/api\/.*$/,
      new e.NetworkFirst({
        cacheName: "api-cache-9090",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 86400 }),
          new e.CacheableResponsePlugin({ statuses: [0, 200] }),
        ],
      }),
      "GET"
    );
});
