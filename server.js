import express from "express";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import { readLatestFilesAndStoreFilesInDictionaryFormat } from "./handlers/contract-handler.js";
import apiRoutes from "./routes/index.js";
import { verifyUserMiddleware } from "./middlewares/auth-middlewares.js";
import cookieParser from "cookie-parser";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
const app = express();
const port = process.env.PORT || 9050;
app.use(cors());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Store contracts
readLatestFilesAndStoreFilesInDictionaryFormat(__dirname);
// API routes
app.use("/strategy/backend/v1", apiRoutes);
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
app.use("/strategy", express.static(path.join(__dirname, "frontend")));
// Catch-all to serve React app for other routes under /strategy
app.get("/strategy/*", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});
// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
