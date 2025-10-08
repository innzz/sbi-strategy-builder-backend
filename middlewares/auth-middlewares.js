import { fileURLToPath } from "url";
import { isValidUser } from "../handlers/user-handler.js";
import path from "path";
import { allowedHosts, allowedOrigins } from "../constants/auth-constants.js";
import {
  createUserEntryLog,
  getClientDetailsFromReq,
} from "../handlers/log-handler.js";
import { userLandingMessagesFormats } from "../helpers/logMessaagesHelpers.js";
import { writeUserLandingLogFileAsync } from "../helpers/logHelpers.js";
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
  try {
    await writeUserLandingLogFileAsync({
      data: userLandingMessagesFormats.VERIFYING_USER,
    });
    // If no uid/auth found at all, block access
    const { uid, auth } = res.locals.params;
    if (!uid || !auth) {
      console.log("No uid/auth found. Blocking access.");
      await writeUserLandingLogFileAsync({
        data: userLandingMessagesFormats.REQUEST_REJECTED,
      });
      await writeUserLandingLogFileAsync({
        data:
          userLandingMessagesFormats.ERROR_FOUND +
          userLandingMessagesFormats.NO_UID_OR_AUTH_FOUND,
        newLines: [userLandingMessagesFormats.LINE_SEPARATOR],
      });
      return res
        .status(403)
        .sendFile(path.join(__dirname, "public", "unauthorized.html"));
    }
    // // Optional: Validate user
    // // if (!(await isValidUser(uid, auth))) {
    // //   console.log("Invalid uid/auth. Blocking access.");
    // //   return res.sendFile(path.join(__dirname, "public", "unauthorized.html"));
    // // }

    await writeUserLandingLogFileAsync({
      data: userLandingMessagesFormats.VERIFIED_USER,
      newLines: [userLandingMessagesFormats.LINE_SEPARATOR],
    });
    console.log({ params: res.locals.params });
    // createUserEntryLog({ req, params: res.locals.params });
    getClientDetailsFromReq(req, res);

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
    // }
    // next();
  } catch (error) {
    next(error);
  }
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
