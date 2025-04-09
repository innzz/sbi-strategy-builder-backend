import { fileURLToPath } from "url";
import { isValidUser } from "../handlers/user-handler.js";
import path from "path";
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
