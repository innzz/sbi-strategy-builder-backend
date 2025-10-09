const { env, temp_env } = window;
const APP_ID = env?.VITE_MOENGAGE_APP_ID || temp_env.VITE_MOENGAGE_APP_ID || "";
const CLUSTER = env?.VITE_APP_REGION || temp_env.VITE_APP_REGION || "";
const DEBUG_LOGS = env?.VITE_DEBUG_LOGS || temp_env.VITE_DEBUG_LOGS || "";
const LOCAL_BACKEND_BASE_URL =
  env?.VITE_LOCAL_BACKEND_BASE_URL ||
  temp_env.VITE_LOCAL_BACKEND_BASE_URL ||
  "";

function getCookieValueFromDocument(name) {
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  if (match) return match[2];
  return null;
}

!(function (e, n, i, t, a, r, o, d) {
  if (!"dc_3" || "{DC}" === "dc_3")
    return console.error(
      "Data center has not been passed correctly. Please follow the SDK installation instruction carefully."
    );
  var s = (e[a] = e[a] || []);
  if (((s.invoked = 0), (s && s.initialised > 0) || s.invoked > 0))
    return (
      console.error(
        "MoEngage Web SDK initialised multiple times. Please integrate the Web SDK only once!"
      ),
      !1
    );
  e.moengage_object = a;
  var l = {},
    g = function n(i) {
      return function () {
        for (var n = arguments.length, t = Array(n), a = 0; a < n; a++)
          t[a] = arguments[a];
        (e.moengage_q = e.moengage_q || []).push({ f: i, a: t });
      };
    },
    u = [
      "track_event",
      "add_user_attribute",
      "add_first_name",
      "add_last_name",
      "add_email",
      "add_mobile",
      "add_user_name",
      "add_gender",
      "add_birthday",
      "destroy_session",
      "add_unique_user_id",
      "update_unique_user_id",
      "moe_events",
      "call_web_push",
      "track",
      "location_type_attribute",
      "track_page_view",
      "getSdkVersion",
      "setDebugLevel",
      "handle_page_change",
      "identifyUser",
      "getUserIdentities",
    ],
    m = { onsite: ["getData", "registerCallback"] };
  for (var c in u) l[u[c]] = g(u[c]);
  for (var v in m)
    for (var f in m[v])
      null == l[v] && (l[v] = {}), (l[v][m[v][f]] = g(v + "." + m[v][f]));
  (r = n.createElement(i)),
    (o = n.getElementsByTagName("head")[0]),
    (r.async = 1),
    (r.src = t),
    // (r.nonce = "sbi12345"),
    o.appendChild(r),
    (e.moe =
      e.moe ||
      function () {
        return ((s.invoked = s.invoked + 1), s.invoked > 1)
          ? (console.error(
              "MoEngage Web SDK initialised multiple times. Please integrate the Web SDK only once!"
            ),
            !1)
          : ((d = arguments.length <= 0 ? void 0 : arguments[0]), l);
      }),
    r.addEventListener("load", function () {
      if (d)
        return (
          (e[a] = e.moe(d)),
          e[a] && (e[a].initialised = e[a].initialised + 1 || 1),
          !0
        );
    }),
    r.addEventListener("error", function () {
      return console.error("Moengage Web SDK loading failed."), !1;
    });
})(
  window,
  document,
  "script",
  "https://cdn.moengage.com/release/dc_3/versions/2.52.2/moe_webSdk.min.latest.js",
  "Moengage"
);

const aliasId = getCookieValueFromDocument("alias-id");
const uid = getCookieValueFromDocument("uid");
if (aliasId && uid) {
  //   console.log({ APP_ID, DEBUG_LOGS, CLUSTER });
  Moengage = moe({
    app_id: APP_ID,
    debug_logs: +DEBUG_LOGS,
    swPath: "/serviceworker.js",
    cluster: CLUSTER,
    disableOnsite: false,
    disableCookies: false,
    disable_web_push: true,
    enableSPA: false,
    cards: null,
  });

  Moengage.add_unique_user_id(aliasId);
  fetch(`${LOCAL_BACKEND_BASE_URL}/backend/v1/log/moengage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json", // Indicate that the body is JSON
    },
    body: JSON.stringify({ uid, aliasId, appId: APP_ID,cluster: CLUSTER }),
  });
}

fetch(`${LOCAL_BACKEND_BASE_URL}/backend/v1/log/landing`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json", // Indicate that the body is JSON
  },
  body: JSON.stringify({ uid }),
});
