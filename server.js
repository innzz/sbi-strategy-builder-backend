import express from "express";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import fs from "fs";
import { fileURLToPath } from "url";
import { readLatestFilesAndStoreFilesInDictionaryFormat } from "./handlers/contract-handler.js";
import apiRoutes from "./routes/index.js";
import {
  requireReferer,
  verifyHost,
  verifyUserMiddleware,
} from "./middlewares/auth-middlewares.js";
import cookieParser from "cookie-parser";
import {
  injectEnvIntoHTML,
  injectUserIntoHtml,
  mutateHtmlFileWithNonce,
} from "./helpers/frontendHelpers.js";
import {
  allowedDomains,
  allowedHosts,
  allowedOrigins,
  corsOptions,
} from "./constants/auth-constants.js";
import { customLimiter } from "./middlewares/rate-limiter-middleware.js";
import { readFolderContents } from "./handlers/config-details-handler.js";
import { getLatencyOfApi } from "./middlewares/latency-middleware.js";
import { DotNetdata } from "./utils/shashiBackend_FullHealthApi.js";
import { getFormattedTime } from "./helpers/dateHelpers.js";
import { writeServerIntializeLogFileAsync } from "./helpers/logHelpers.js";
import { AllServerMessages } from "./helpers/ServerIntializeMessages.js";
import { HealthVar } from "./store/HealthVar.js";
// Below code has been added start from below line started on 07/10/25 by paras to generate Logs

// Code ended here by from below line started on 07/10/25 by paras to generate Logs
export const port = process.env.PORT || 9050;

try {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  // console.log({ __filename });

  const envMode = process.env.NODE_ENV || "development";
  // Load env file based on NODE_ENV
  const envPath = path.resolve(__dirname, `.env.${envMode}`);
  dotenv.config({ path: envPath });

  // dotenv.config();
  const app = express();

  //Middleware: Host-header whitelist (applies to every request)
  app.use(verifyHost);
  app.use(cors());
  app.use(cookieParser());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(getLatencyOfApi);

  // app.use((req, res, next) => {
  //   console.log("→ Incoming request:");
  //   console.log("   • Host header:", req.get("Host")); // usually “example.com” or “example.com:3000”
  //   console.log("   • req.hostname:", req.hostname); // stripped of port
  //   console.log("   • req.originalUrl:", req.originalUrl); // path + query
  //   console.log("   • Client IP:", req.ip);
  //   next();
  // });

  // Example API route
  // app.use(
  //   "/api",
  //   requireReferer,
  //   cors(corsOptions),
  //   express.json(),
  //   (req, res) => {
  //     // your API logic here
  //     res.json({ req: req.headers });
  //   }
  // );

  const BUILD_DIR = path.join(__dirname, "frontend");
  // const LOGO_DIR = path.join(__dirname, "Company_logos");
  // Inject env once during startup
  injectEnvIntoHTML(
    BUILD_DIR,
    envMode,
    process.env.VITE_LOCAL_BACKEND_BASE_URL
  );
  const nonce = process.env.NONCE || "sbi12345";
  mutateHtmlFileWithNonce(BUILD_DIR, nonce);
  // Store contracts
  const BOD_Directorypath = process.env.BOD_DIRECTORY_PATH;
  // readLatestFilesAndStoreFilesInDictionaryFormat(BOD_Directorypath);

  // ********** new code to read the logs files for health monitiong by paras on 22-08-2025 *********
  const LogFolderPath = path.join(`${__dirname}/logs/`);
  readFolderContents(LogFolderPath);
  // code ended here by *********** paras  on 22-08-2025 ************

  // API routes
  app.use("/strategy/backend/v1", requireReferer, cors(corsOptions), apiRoutes);

  // This below function will read the Company Logos Folder  and will create a object with key will be starting name of file and value will be path of the file
  // function createObjectWithNameandPathForImages() {
  //   const files = fs.readdirSync(LOGO_DIR).reduce((acc, cur) => {
  //     let stockFullName = cur.split("_")[0];
  //     if (!acc[stockFullName]) {
  //       acc[stockFullName] = cur;
  //     }
  //     return acc;
  //   }, {});
  //   return files;
  // }
  // This below Route will serve the Logo As Static filw
  app.use(
    "/strategy/stocks-logo",
    express.static(path.join(__dirname, "Company_logos"))
  );

  app.get(
    "/strategy/backend/v1/env-config.js",
    requireReferer,
    cors(corsOptions),
    (req, res) => {
      // res.sendFile(path.join(__dirname, "public", "env-config.js"));
      const envVars = {
        VITE_PROD_BACKEND_BASE_URL:
          process.env.VITE_PROD_BACKEND_BASE_URL || "",
        VITE_LOCAL_BACKEND_BASE_URL:
          process.env.VITE_LOCAL_BACKEND_BASE_URL || "",
        VITE_WEBSOCKET_URL: process.env.VITE_WEBSOCKET_URL || "",
        VITE_MOENGAGE_APP_ID: process.env.VITE_MOENGAGE_APP_ID || "",
        VITE_APP_REGION: process.env.VITE_APP_REGION || "",
        ALLOWED_HOSTS: process.env.ALLOWED_HOSTS || "",
        VITE_DEBUG_LOGS: process.env.VITE_DEBUG_LOGS || "",
        PORT: process.env.PORT || "",
        NONCE: process.env.NONCE || "",
        AES_KEY: process.env.AES_KEY || "",
        AES_IV: process.env.AES_IV || "",
      };
      res.setHeader("Content-Type", "application/javascript");
      // JSON.stringify will quote & escape values for you
      res.send(`window.env = ${JSON.stringify(envVars, null, 2)};`);
    }
  );

  // Middleware to add rate limit to frontend app routes (not static assets)
  app.use("/strategy", (req, res, next) => {
    const isStaticAsset = req.path.match(
      /\.(js|css|png|jpg|jpeg|svg|ico|json|map)$/
    );
    if (!isStaticAsset) {
      return customLimiter(req, res, next);
    }
    return next();
  });
  // Middleware to protect frontend app routes (not static assets)
  app.use("/strategy", (req, res, next) => {
    const isStaticAsset = req.path.match(
      /\.(js|css|png|jpg|jpeg|svg|ico|json|map)$/
    );
    if (!isStaticAsset) {
      return verifyUserMiddleware(req, res, next);
    }
    return next();
  });

  // const serveInjectedHtml = (req, res) => {
  //   const html = injectUserIntoHtml(req, path.join(BUILD_DIR, "index.html"));
  //   res.send(html);
  // };
  // app.get("/strategy", serveInjectedHtml);
  // app.get("/strategy/*", serveInjectedHtml);

  // Serve static files
  // app.use("/strategy", express.static(path.join(BUILD_DIR)));
  // Serve static files BUT prevent serving index.html
  app.use("/strategy", (req, res, next) => {
    if (req.path === "/" || req.path === "/index.html") {
      return next(); // Skip static serving, go to inject logic
    }
    express.static(BUILD_DIR)(req, res, next); // Serve static assets normally
  });
  // Inject headers into HTML for /strategy and all subpaths
  app.get("/strategy", (req, res) => {
    // const html = injectUserIntoHtml(req, path.join(BUILD_DIR, "index.html"));
    // res.send(html);
    res.sendFile(path.join(BUILD_DIR, "index.html"));
  });
  app.get("/strategy/*", (req, res) => {
    // const html = injectUserIntoHtml(req, path.join(BUILD_DIR, "index.html"));
    // res.send(html);
    res.sendFile(path.join(BUILD_DIR, "index.html"));
  });
  // Catch-all to serve React app for other routes under /strategy
  // app.get("/strategy/*", (req, res) => {
  //   console.log("wow");
  //   // const html = path.join(App, "index.html");
  //   const html = injectUserIntoHtml(req, path.join(BUILD_DIR, "index.html"));
  //   // console.log("wow", html);
  //   // res.sendFile(path.join(BUILD_DIR, "index.html"));
  //   res.send(html);
  // });
  // Start the server

  app.listen(port, async () => {
    const currentTime = getFormattedTime(new Date());
    const formattedMessage = `${AllServerMessages.sepratorLine}
                                                    ${AllServerMessages.serverStrateMessage} ${currentTime}
                            ${AllServerMessages.sepratorLine}
  `;
    await writeServerIntializeLogFileAsync(formattedMessage, currentTime);
    HealthVar.SERVER_CONFIG.serverStartTiming = currentTime;
    readLatestFilesAndStoreFilesInDictionaryFormat(BOD_Directorypath);
    console.log(`Server running on http://localhost:${port}`);
  });

  // If terminal is closed using Ctrl + c
  process.on("SIGINT", async () => {
    await writeServerIntializeLogFileAsync(
      "                                   🛑 Server stopped (SIGINT) Ctrl + C"
    );
    process.exit(0);
  });

  // SIGTERM (kill or shutdown from system)
  process.on("SIGTERM", async () => {
    await writeServerIntializeLogFileAsync(
      "                                   🛑 Server stopped (SIGTERM) (Task Stopped)"
    );
    process.exit(0);
  });

  // Process exit ( almost all casses exept abrupt kill)
  process.on("exit", async (code) => {
    fs.appendFileSync(
      ServerIntializeLogFilePath,
      `                                                    🛑 Server exited with code ${code}\n`
    );
  });

  process.on("SIGHUP", async () => {
    // fs.appendFileSync(
    //   ServerIntializeLogFilePath,
    //   `                                                    🛑 Terminal or console has been closed directly\n`
    // );
    await writeServerIntializeLogFileAsync(
      "                                   🛑  Terminal or console has been closed directly\n"
    );
    process.exit(0);
  });

  // Uncaught execeptions (carashses)
  process.on("uncaughtException", async (err) => {
    await writeServerIntializeLogFileAsync(
      `                                   💥 Uncaught Exception: ${err.message}`
    );
    process.exit(1);
  });
  process.on("unhadleRejection", async (reson, promise) => {
    await writeServerIntializeLogFileAsync(
      `                                   💥 Unhandle promise rejection: ${err.message}`
    );
    process.exit(1);
  });
} catch (err) {
  const { writeServerIntializeLogFileAsync } = await import(
    "./helpers/logHelpers.js"
  );
  await writeServerIntializeLogFileAsync(
    `                                   🛑 Server exited Stratup code failed $${err}`
  );
  process.exit(1);
}
