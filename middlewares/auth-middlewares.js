import { fileURLToPath } from "url";
import { isValidUser } from "../handlers/user-handler.js";
import path from "path";
import { allowedHosts, allowedOrigins } from "../constants/auth-constants.js";
import { createUserEntryLog } from "../handlers/log-handler.js";
const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(
//   __filename.replace("\\middlewares\\auth-middlewares.js", "\\server.js")
// );

// New code added by paras on 25-08-2025
const __dirname = path.dirname(
  __filename.replace(
    path.sep + "middlewares" + path.sep + "auth-middlewares.js",
    path.sep + "server.js"
  )
);
// Code ended added by paras on 25-08-2025

//Middleware to handle auth and theming
export const verifyUserMiddleware = async (req, res, next) => {
  const isStaticAsset = req.path.match(
    /\.(js|css|png|jpg|jpeg|svg|ico|json|map)$/
  );
  if (!isStaticAsset) {
    const normalizedQuery = {};
    for (const key in req.query) {
      normalizedQuery[key.toLowerCase()] = req.query[key];
    }
    const normalizedHeaders = {};
    for (const key in req.headers) {
      normalizedHeaders[key.toLowerCase()] = req.headers[key];
    }
    const normalizedCookies = {};
    for (const key in req.cookies) {
      normalizedCookies[key.toLowerCase()] = req.cookies[key];
    }
    // console.log({ normalizedCookies, normalizedHeaders, normalizedQuery });
    // const uid = normalizedQuery.uid || req.cookies.uid || req.headers["uid"];
    // const auth =
    //   normalizedQuery.auth ||
    //   req.cookies.auth ||
    //   req.headers["authorization-token"];
    // const theme = normalizedQuery.theme;
    const uid =
      normalizedHeaders["n-uid"] ||
      normalizedQuery.uid ||
      normalizedCookies.uid ||
      null;
    const auth =
      normalizedHeaders["n-auth"] ||
      normalizedQuery.auth ||
      normalizedCookies.auth ||
      null;
    const theme =
      normalizedHeaders["n-theme"] ||
      normalizedQuery.theme ||
      normalizedCookies.theme ||
      null;
    const lotqty =
      normalizedHeaders["n-lotqty"] ||
      normalizedQuery.lotqty ||
      normalizedCookies.lotqty ||
      null;
    const drvflag =
      normalizedHeaders["n-drvflag"] ||
      normalizedQuery.drvflag ||
      normalizedCookies.drvflag ||
      null;
    const fund =
      normalizedHeaders["n-fund"] ||
      normalizedQuery.fund ||
      normalizedCookies.fund ||
      null;
    const aliasId =
      normalizedHeaders["alias-id"] ||
      normalizedQuery["alias-id"] ||
      normalizedCookies["alias-id"] ||
      null;
    //these will be null in 1st journey and only will be passed in 2nd journey
    // const bid =
    //   normalizedHeaders["n-bid"] ||
    //   normalizedQuery.bid ||
    //   normalizedCookies.bid ||
    //   null;
    // const l =
    //   normalizedHeaders["n-l"] ||
    //   normalizedQuery.l ||
    //   normalizedCookies.l ||
    //   null;
    // console.log("Intercepted Params:", {
    //   uid,
    //   auth,
    //   theme,
    //   drvflag,
    //   lotqty,
    //   bid,
    //   fund,
    //   l,
    // });
    // If no uid/auth found at all, block access
    if (!uid || !auth) {
      console.log("No uid/auth found. Blocking access.");
      return res.sendFile(path.join(__dirname, "public", "unauthorized.html"));
    }
    // Optional: Validate user
    if (!(await isValidUser(uid, auth))) {
      console.log("Invalid uid/auth. Blocking access.");
      return res.sendFile(path.join(__dirname, "public", "unauthorized.html"));
    }
    // If query params were used, re-set the cookies for 24h
    const cookieOptions = {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      httpOnly: false,
      sameSite: "strict",
      secure: false,
    };

    let params = {};
    if (uid) {
      params["uid"] = uid;
      res.cookie("uid", uid, cookieOptions);
    }
    if (auth) {
      params["auth"] = auth;
      res.cookie("auth", auth, cookieOptions);
    }
    if (theme) {
      params["theme"] = theme;
      res.cookie("theme", theme.toLowerCase(), cookieOptions);
    }
    if (drvflag) {
      params["drvflag"] = drvflag;
      res.cookie("drvflag", drvflag, cookieOptions);
    }
    if (lotqty) {
      params["lotqty"] = lotqty;
      res.cookie("lotqty", lotqty, cookieOptions);
    }
    // if (bid) {
    //   res.cookie("bid", bid, cookieOptions);
    // }
    if (fund) {
      params["fund"] = fund;
      res.cookie("fund", fund, cookieOptions);
    }
    if (aliasId) {
      params["alias-id"] = aliasId;
      res.cookie("alias-id", aliasId, cookieOptions);
    }

    //Commented below if conditon code because we need log for every requuest - BY Inzamam - 26-09-25
    // if (!req?.cookies?.hasLogged) {
    res.locals.params = params;
    createUserEntryLog({ req, params });
    // const cookieOptionsForUserEntryLogs = {
    //   httpOnly: false,
    //   sameSite: "lax",
    // };
    // res.cookie("hasLogged", true, cookieOptionsForUserEntryLogs);
    // }
    // if (l) {
    //   res.cookie("l", l, cookieOptions);
    // }
    // if (uid && auth) {
    //   res.cookie("uid", uid, cookieOptions);
    //   res.cookie("auth", auth, cookieOptions);
    //   if (theme) res.cookie("theme", theme, cookieOptions);
    // }

    // Now remove these params from URL via redirect
    // const originalUrl = req.originalUrl.split("?")[0]; // remove query string
    // const newQuery = { ...normalizedQuery };
    // delete newQuery["uid"];
    // delete newQuery["auth"];
    // delete newQuery["theme"];
    // delete newQuery["drvflag"];
    // delete newQuery["lotqty"];
    // delete newQuery["bid"];
    // delete newQuery["fund"];
    // delete newQuery["l"];
    // const queryString = new URLSearchParams(newQuery).toString();
    // const cleanUrl = queryString ? `${originalUrl}?${queryString}` : originalUrl;
    // // if (uid || auth) {
    // // Redirect only if there was a uid/auth
    // return res.redirect(cleanUrl);
    // }
    return next();
  }
  next();
  // console.log({ query: req.query, path: req.path });
  // if (req.path === "/" || req.path === "/index.html") {

  // } else {
  //   return;
  // }
};

//This will verify the host
export const verifyHost = async (req, res, next) => {
  // const host = (req.get("Host") || "").split(":")[0]; // strip port
  const host = req.get("Host") || ""; // strip port
  if (!allowedHosts.has(host)) {
    return res.status(403).send("Forbidden: invalid Host");
  }
  next();
};

// :four: Referer-check for your dynamic env-config.js
export function requireReferer(req, res, next) {
  const referer = req.get("Referer") || "";
  if (referer) {
    const ok = allowedOrigins.some((origin) => referer.startsWith(origin));
    if (!ok) {
      return res.status(403).send("// Forbidden: invalid Referer");
    }
    next();
  } else {
    //This block can be removed if we dont want anyone to access the routes from direct browser's address bar
    const host = req.get("Host") || "";
    const isOkWithHttps = allowedOrigins.some((origin) =>
      host.startsWith(origin.replace("https://", ""))
    );
    const isOkWithHttp = allowedOrigins.some((origin) =>
      host.startsWith(origin.replace("http://", ""))
    );
    if (!isOkWithHttp && !isOkWithHttps) {
      return res.status(403).send("// Forbidden: invalid Referer");
    }
    next();
  }
}
