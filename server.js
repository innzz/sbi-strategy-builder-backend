import express from "express";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import { readLatestFilesAndStoreFilesInDictionaryFormat } from "./handlers/contract-handler.js";
import apiRoutes from "./routes/index.js";
import { verifyUserMiddleware } from "./middlewares/auth-middlewares.js";
import cookieParser from "cookie-parser";
import { injectEnvIntoHTML } from "./helpers/frontendHelpers.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envMode = process.env.NODE_ENV || "development";
// Load env file based on NODE_ENV
const envPath = path.resolve(__dirname, `.env.${envMode}`);
dotenv.config({ path: envPath });

// dotenv.config();
const app = express();
const port = process.env.PORT || 9050;
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const BUILD_DIR = path.join(__dirname, "frontend");
// Inject env once during startup
injectEnvIntoHTML(BUILD_DIR, envMode, process.env.VITE_LOCAL_BACKEND_BASE_URL);
// Store contracts
readLatestFilesAndStoreFilesInDictionaryFormat(__dirname);
// API routes
app.use("/strategy/backend/v1", apiRoutes);

app.get("/strategy/backend/v1/env-config.js", (req, res) => {
  // res.sendFile(path.join(__dirname, "public", "env-config.js"));
  const envVars = {
    VITE_PROD_BACKEND_BASE_URL: process.env.VITE_PROD_BACKEND_BASE_URL || "",
    VITE_LOCAL_BACKEND_BASE_URL: process.env.VITE_LOCAL_BACKEND_BASE_URL || "",
    VITE_WEBSOCKET_URL: process.env.VITE_WEBSOCKET_URL || "",
    VITE_MOENGAGE_APP_ID: process.env.VITE_MOENGAGE_APP_ID || "",
    VITE_APP_REGION: process.env.VITE_APP_REGION || "",
  };
  res.setHeader("Content-Type", "application/javascript");
  // JSON.stringify will quote & escape values for you
  res.send(`window.env = ${JSON.stringify(envVars, null, 2)};`);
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
