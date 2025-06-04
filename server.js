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
  mutateHtmlFileWithNonce,
} from "./helpers/frontendHelpers.js";
import {
  allowedDomains,
  allowedHosts,
  allowedOrigins,
  corsOptions,
} from "./constants/auth-constants.js";
import { customLimiter } from "./middlewares/rate-limiter-middleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envMode = process.env.NODE_ENV || "development";
// Load env file based on NODE_ENV
const envPath = path.resolve(__dirname, `.env.${envMode}`);
dotenv.config({ path: envPath });

// dotenv.config();
const app = express();
const port = process.env.PORT || 9050;

//Middleware: Host-header whitelist (applies to every request)
app.use(verifyHost);
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
const LOGO_DIR = path.join(__dirname, "Company_logos");
// Inject env once during startup
injectEnvIntoHTML(BUILD_DIR, envMode, process.env.VITE_LOCAL_BACKEND_BASE_URL);
const nonce = "sbi12345";
mutateHtmlFileWithNonce(BUILD_DIR, nonce);
// Store contracts
readLatestFilesAndStoreFilesInDictionaryFormat(__dirname);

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
      VITE_PROD_BACKEND_BASE_URL: process.env.VITE_PROD_BACKEND_BASE_URL || "",
      VITE_LOCAL_BACKEND_BASE_URL:
        process.env.VITE_LOCAL_BACKEND_BASE_URL || "",
      VITE_WEBSOCKET_URL: process.env.VITE_WEBSOCKET_URL || "",
      VITE_MOENGAGE_APP_ID: process.env.VITE_MOENGAGE_APP_ID || "",
      VITE_APP_REGION: process.env.VITE_APP_REGION || "",
      ALLOWED_HOSTS: process.env.ALLOWED_HOSTS || "",
      VITE_DEBUG_LOGS: process.env.VITE_DEBUG_LOGS || "",
      PORT: process.env.PORT || "",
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
// Serve static files
app.use("/strategy", express.static(path.join(BUILD_DIR)));
// Catch-all to serve React app for other routes under /strategy
app.get("/strategy/*", (req, res) => {
  res.sendFile(path.join(BUILD_DIR, "index.html"));
});
// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
