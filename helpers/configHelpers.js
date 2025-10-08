import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "node:url";

//This function will enable the env in the file - Added by inzamam - 07-10-25
export const ConfigureEnvInFile = () => {
  const __filename = fileURLToPath(import.meta.url);
  // const __dirname = path.dirname(__filename);
  const __dirname = path.dirname(
    __filename.replace(
      path.sep + "helpers" + path.sep + "configHelpers.js",
      path.sep + "server.js"
    )
  );

  const envMode = process.env.NODE_ENV || "development";
  //   Load env file based on NODE_ENV
  const envPath = path.resolve(__dirname, `.env.${envMode}`);
  dotenv.config({ path: envPath });
};
