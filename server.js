import express from "express";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import { readLatestFilesAndStoreFilesInDictionaryFormat } from "./handlers/contract-handler.js";
import apiRoutes from "./routes/index.js";
import { verifyUserMiddleware } from "./middlewares/auth-middlewares.js";
import cookieParser from "cookie-parser";
const app = express();
app.use(cors());
app.use(cookieParser());
app.use(express.json()); // for parsing application/json
app.use(express.urlencoded({ extended: true })); // for parsing application/x-www-form-urlencoded
// Resolve the __filename and __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
const port = process.env.PORT || 9050;

//It will store contracts in dictionary
readLatestFilesAndStoreFilesInDictionaryFormat(__dirname);

//It will serve apis
app.use("/strategy/backend/v1", apiRoutes);

// Check user authorisation before rendering the app
app.use("/strategy/*", verifyUserMiddleware);

// Serve static files under /strategy
app.use("/strategy", express.static(path.join(__dirname, "frontend")));

// Catch-all route to serve the React app for any routes that prefix with /strategy
app.get("/strategy/*", verifyUserMiddleware, (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
