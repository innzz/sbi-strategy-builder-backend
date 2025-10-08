import fs from "fs";
import {
  formatReadableTimestamp,
  getFormattedTime,
} from "../helpers/dateHelpers.js";
import path from "path";
import { writeUserLandingLogFileAsync } from "../helpers/logHelpers.js";
import { userLandingMessagesFormats } from "../helpers/logMessaagesHelpers.js";

const formatDuration = (ms) => {
  const seconds = (ms / 1000).toFixed(2);
  if (ms < 1000) {
    return `${ms}ms`;
  } else if (ms < 60000) {
    return `${seconds}s (${ms})ms`;
  }
  const minutes = Math.floor(ms / 60000);
  const remainingSeconds = ((ms % 60000) / 1000).toFixed(2);
  return `${minutes}m ${remainingSeconds}s`;
};

export const useMiddleware = (middleware) => {
  return (req, res, next) => {
    const isStaticAsset = req.path.match(
      /\.(js|css|png|jpg|jpeg|svg|ico|json|map)$/
    );

    if (!isStaticAsset) {
      console.log("stattis", isStaticAsset);
      return middleware(req, res, next);
    }
    next();
  };
};

export const getQueryParams = async (req, res, next) => {
  try {
    const reqStartHrTime = process.hrtime();
    const reqStartTime = new Date();
    //Request Started
    await writeUserLandingLogFileAsync({
      prevLines: [`\n`, `\n`],
      data: userLandingMessagesFormats.REQUEST_STARTED,
    });
    //Searching Params in Query
    await writeUserLandingLogFileAsync({
      data: userLandingMessagesFormats.SEARCHING_PARAMS + " in Query",
    });
    const normalizedQuery = {};
    for (const key in req.query) {
      normalizedQuery[key.toLowerCase()] = req.query[key];
    }
    //Params Found in Query
    await writeUserLandingLogFileAsync({
      data:
        userLandingMessagesFormats.FOUND_PARAMS +
        " in Query => " +
        `Params: ` +
        JSON.stringify(normalizedQuery),
    });
    //Searching Params in Headers
    await writeUserLandingLogFileAsync({
      data: userLandingMessagesFormats.SEARCHING_PARAMS + " in Headers",
    });
    const normalizedHeaders = {};
    for (const key in req.headers) {
      normalizedHeaders[key.toLowerCase()] = req.headers[key];
    }
    //Params Found in Headers
    await writeUserLandingLogFileAsync({
      data:
        userLandingMessagesFormats.FOUND_PARAMS +
        " in Headers => " +
        `Params: ` +
        JSON.stringify(normalizedHeaders),
    });
    //Searching Params in Cookies
    await writeUserLandingLogFileAsync({
      data: userLandingMessagesFormats.SEARCHING_PARAMS + " in Cookies",
    });
    const normalizedCookies = {};
    for (const key in req.cookies) {
      normalizedCookies[key.toLowerCase()] = req.cookies[key];
    }
    //Params Found in Cookies
    await writeUserLandingLogFileAsync({
      data:
        userLandingMessagesFormats.FOUND_PARAMS +
        " in Cookies => " +
        `Params: ` +
        JSON.stringify(normalizedCookies),
    });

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

    // If query params were used, re-set the cookies for 24h
    const cookieOptions = {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      httpOnly: false,
      sameSite: "strict",
      secure: false,
    };

    let params = {};
    let paramsStringForLog = [];
    if (uid) {
      params["uid"] = uid;
      paramsStringForLog.push(`   • UID: ${uid}\n`);
      res.cookie("uid", uid, cookieOptions);
    }
    if (auth) {
      params["auth"] = auth;
      paramsStringForLog.push(`   • AUTH: ${auth}\n`);
      res.cookie("auth", auth, cookieOptions);
    }
    if (theme) {
      params["theme"] = theme;
      paramsStringForLog.push(`   • THEME: ${theme}\n`);
      res.cookie("theme", theme.toLowerCase(), cookieOptions);
    }
    if (drvflag) {
      params["drvflag"] = drvflag;
      paramsStringForLog.push(`   • DRVFLAG: ${drvflag}\n`);
      res.cookie("drvflag", drvflag, cookieOptions);
    }
    if (lotqty) {
      params["lotqty"] = lotqty;
      paramsStringForLog.push(`   • LOTQTY: ${lotqty}\n`);
      res.cookie("lotqty", lotqty, cookieOptions);
    }

    if (fund) {
      params["fund"] = fund;
      paramsStringForLog.push(`   • FUND: ${fund}\n`);
      res.cookie("fund", fund, cookieOptions);
    }
    if (aliasId) {
      params["alias-id"] = aliasId;
      paramsStringForLog.push(`   • ALIAS-ID: ${aliasId}\n`);
      res.cookie("alias-id", aliasId, cookieOptions);
    }

    //Preparing params for user
    await writeUserLandingLogFileAsync({
      data: userLandingMessagesFormats.PARAMS_WILL_SET_FOR_USER,
      newLines: paramsStringForLog,
    });

    res.locals.params = params;

    if (Object.keys(params).length < 1) {
      //Preparing params for user
      await writeUserLandingLogFileAsync({
        data: userLandingMessagesFormats.NO_PARAMS_FOUND,
        newLines: paramsStringForLog,
      });
    } else {
      await writeUserLandingLogFileAsync({
        data: userLandingMessagesFormats.PARAMS_SET_FOR_USER,
        newLines: [userLandingMessagesFormats.LINE_SEPARATOR],
      });
    }

    res.on("finish", async () => {
      const diff = process.hrtime(reqStartHrTime);
      const resTime = new Date();
      const latencySeconds = diff[0] + diff[1] / 1e9; //Convert to seconds
      const method = req.method;
      const statusCode = res.statusCode.toString();
      const status = statusCode.startsWith("2") ? "success" : "error";
      await writeUserLandingLogFileAsync({
        data: userLandingMessagesFormats.RESPONSE_SENT,
        newLines: userLandingMessagesFormats.RESPONSE_DETAILS.replaceAll(
          "<<reqTime>>",
          getFormattedTime(reqStartTime)
        )
          .replaceAll("<<resTime>>", getFormattedTime(resTime))
          .replaceAll("<<duration>>", latencySeconds)
          .replaceAll("<<method>>", method)
          .replaceAll("<<statusCode>>", statusCode)
          .replaceAll("<<status>>", status),
      });
      await writeUserLandingLogFileAsync({
        data: userLandingMessagesFormats.REQUEST_CLOSED,
      });

      // return res.status(200).json({
      //   req: req,
      // });
    });

    return next();
  } catch (error) {
    next(error);
  }
};

export const errorHandler = async (err, req, res, next) => {
  const errorMessage = err.message || "Something went wrong!";
  await writeUserLandingLogFileAsync({
    data: userLandingMessagesFormats.REQUEST_REJECTED,
  });
  await writeUserLandingLogFileAsync({
    data: userLandingMessagesFormats.ERROR_FOUND + errorMessage,
    newLines: [userLandingMessagesFormats.LINE_SEPARATOR],
  });
  return res.status(403).send(err.message || "Something went wrong");
};

export const strategyAppLogger = (req, res, next) => {
  const startTime = new Date();
  const isStaticAsset = req.path.match(
    /\.(js|css|png|jpg|jpeg|svg|ico|json|map)$/
  );

  if (!isStaticAsset) {
    res.on("finish", () => {
      const params = res?.locals?.params;

      const endTime = new Date();
      const duration = formatDuration(endTime - startTime);

      const lines = [
        `→ Request Log:`,
        `   • Request Time: ${formatReadableTimestamp(startTime)}`,
        `   • Response Time: ${formatReadableTimestamp(endTime)}`,
        `   • Duration: ${duration}`,
        `   • UID: ${params.uid || ""}`,
        `   • Params: ${JSON.stringify(params)}
    ---------------------------------------------------
                `,
        "", // blank line between entries
      ];
      const logDir = path.join(process.cwd(), "logs");
      const logPath = path.join(logDir, "strategy-request.log");
      // ensure folder exists
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
      let existing = "";
      if (fs.existsSync(logPath)) {
        existing = fs.readFileSync(logPath, "utf-8");
      }
      fs.writeFileSync(logPath, lines.join("\n") + existing, "utf-8");
      console.log({ lines });
    });
  }

  next();
};
