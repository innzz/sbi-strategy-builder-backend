import { fileURLToPath } from "url";
import { isValidUser } from "../handlers/user-handler.js";
import path from "path";
import { allowedHosts, allowedOrigins } from "../constants/auth-constants.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(
  __filename.replace("\\middlewares\\auth-middlewares.js", "\\server.js")
);

//Middleware to handle auth and theming
export const verifyUserMiddleware = async (req, res, next) => {
  const normalizedQuery = {};
  for (const key in req.query) {
    normalizedQuery[key.toLowerCase()] = req.query[key];
  }
  const uid = normalizedQuery.uid || req.cookies.uid || req.headers["uid"];
  const auth =
    normalizedQuery.auth ||
    req.cookies.auth ||
    req.headers["authorization-token"];
  const theme = normalizedQuery.theme;
  console.log("Intercepted Params:", { uid, auth, theme });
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
  if (uid && auth) {
    res.cookie("uid", uid, cookieOptions);
    res.cookie("auth", auth, cookieOptions);
    if (theme) res.cookie("theme", theme, cookieOptions);
  }

  next();
};

//This will verify the host
export const verifyHost = async (req, res, next) => {
  // const host = (req.get("Host") || "").split(":")[0]; // strip port
  const host = req.get("Host") || ""; // strip port
  console.log({ host });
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
