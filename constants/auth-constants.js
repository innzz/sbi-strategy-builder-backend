import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(
  __filename.replace("\\constants\\auth-constants.js", "\\server.js")
);

const envMode = process.env.NODE_ENV || "development";
// Load env file based on NODE_ENV
const envPath = path.resolve(__dirname, `.env.${envMode}`);
dotenv.config({ path: envPath });

// 1: Parse your single env var into arrays
export const allowedDomains = (process.env.ALLOWED_HOSTS || "")
  .split(",")
  .map((d) => d.trim())
  .filter(Boolean); // remove empty entries
// e.g. [ 'sbi.com', 'www.sbi.com' ]
export const allowedHosts = new Set([...allowedDomains]);
// e.g. [ 'https://sbi.com', 'https://www.sbi.com' ]
export const allowedOrigins = [
  ...allowedDomains.map((d) => `https://${d}`),
  ...allowedDomains.map((d) => `http://${d}`),
];

export const corsOptions = {
  origin: (origin, callback) => {
    // allow if no origin (e.g. curl) OR if origin is in our list
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};
