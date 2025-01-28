import express from "express";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";
import { readLatestFilesAndStoreFilesInDictionaryFormat } from "./handlers/contract-handler.js";
import apiRoutes from "./routes/index.js";
const app = express();
app.use(cors());
// Resolve the __filename and __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
const port = process.env.PORT || 4000;

//It will store contracts in dictionary
readLatestFilesAndStoreFilesInDictionaryFormat(__dirname);

//It will serve apis
app.use("/api/v1", apiRoutes);

// Serve static files under /strategy
app.use("/strategy", express.static(path.join(__dirname, "frontend", "dist")));

// Catch-all route to serve the React app for any routes that prefix with /strategy
app.get("/strategy/*", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
