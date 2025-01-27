import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
const app = express();

// Resolve the __filename and __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
const port = process.env.PORT || 4000;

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
