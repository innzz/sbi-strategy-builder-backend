// handlers/config-details-handler.js
import { port } from "../server.js"; // ← correct path
import { HealthVar, logFilesMap } from "../store/HealthVar.js";
import fs from "node:fs/promises";
import path from "node:path";
import { getLastModifiedTimeOfFile } from "./contract-handler.js";
import { cronToHumanReadable } from "../helpers/logHelpers.js";
import { countFileLines } from "../helpers/commonHelpers.js";

const removeLocalHostAndIpFromAllowedHost = (allowedHostString) => {
  const isIp = /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/; // 192.168.x.x or 172.21.101.150
  const isLocal = /^localhost\b/;
  // 3️⃣  Split → filter → join
  const allowedDomains = allowedHostString
    .split(",") // → ['localhost:9050', 'strategytrend.sbicapsec.com', …]
    .map((h) => h.trim()) // remove accidental spaces
    .filter((host) => {
      //  a) skip localhost
      if (isLocal.test(host)) return false;

      //  b) skip pure IP addresses (with or without a port)
      if (isIp.test(host)) return false;

      //  c) keep anything that contains at least one dot (a real domain)
      return host.includes(".");
    })
    .join(","); // back to a single string

  return allowedDomains;
};

// export const updateLastModifiedDateOfLogFile = (filePath, fileName) => {
//   if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
//     HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
//       lastModified: "",
//     };
//   }
//   HealthVar.AllLogFilesDetails[logFilesMap[fileName]].lastModified =
//     getLastModifiedTimeOfFile(filePath)?.toLocaleString();
// };

// export const updateFileExtensionOfLogFile = (filePath, fileName) => {
//   if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
//     HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
//       extension: "",
//     };
//   }
//   HealthVar.AllLogFilesDetails[logFilesMap[fileName]].extension = path
//     .extname(filePath)
//     .slice(1);
// };

// export const updateFileNameOfLogFile = (fileName) => {
//   if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
//     HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
//       fileName: "",
//     };
//   }
//   HealthVar.AllLogFilesDetails[logFilesMap[fileName]].fileName = fileName;
// };

// export const updateFilePath = (filePath, fileName) => {
//   if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
//     HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
//       logFilePath: "",
//     };
//   }
//   HealthVar.AllLogFilesDetails[logFilesMap[fileName]].logFilePath = filePath;
// };

// new

export const readFolderContents = async (directoryPath) => {
  try {
    const files = await fs.readdir(directoryPath); // Read directory contents
    const results = addFilesInArray(files, directoryPath);
    results.map(({ filePath, fileName, entryStartsWith }, index) => {
      readFileCommonFunction(filePath, fileName, entryStartsWith);
    });
  } catch (err) {
    console.error(`Error reading directory '${directoryPath}':`, err);
  }
};

function addFilesInArray(files, directoryPath) {
  let results = [];
  results = files.map((file, index) => {
    let entryStartsWith = "";
    if (file === "user-entry.log") {
      entryStartsWith = "Incoming request";
    }
    if (file === "ui-errors.log") {
      entryStartsWith = "UI Error Captured";
    }
    if (file === "api-payload.log") {
      entryStartsWith = "UI Error Captured";
    }
    if (file === "exchange-not-found.log") {
      entryStartsWith = "Incoming request";
    }
    return {
      fileName: file,
      filePath: path.join(`${directoryPath}/${file}`),
      entryStartsWith,
    };
  });
  // console.log(results);

  return results;
}

export const readFileCommonFunction = async (
  filePath,
  fileName,
  entryStartsWith
) => {
  try {
    let serverConfig = HealthVar.SERVER_CONFIG;
    //   console.log("process", process.env);
    serverConfig.app_name = "node_app";
    serverConfig.enviorment = process.env.NODE_ENV;
    serverConfig.shutDownTime = cronToHumanReadable(
      process.env.APP_SHUTDOWN_TIME
    );

    serverConfig.port = port;
    serverConfig.apI_LIMIT_PER_SECONDS = 10;
    serverConfig.allowed_domains = removeLocalHostAndIpFromAllowedHost(
      process.env.ALLOWED_HOSTS
    );

    serverConfig.NSEFO_EXP_TIME = "15:30";
    serverConfig.BSEFO_EXP_TIME = "15:30";
    serverConfig.MARKET_START_FO = "09:15:00";
    serverConfig.MARKET_CLOSE_FO = "22:00:00";
    serverConfig.BOD_START_TIME = "07:00:00";
    serverConfig.BOD_TIME = "08:00:00";
    serverConfig.BOD_TIME = "08:00:00";
    // const data = await readFileData(filePath);
    // console.log({data})
    HealthVar.AllLogFilesDetails;
    // const lines = data.split(/\r?\n/);
    // 3️⃣ Count lines that start with the marker
    // const count = lines.reduce((acc, line) => {
    //   // Trim leading spaces (the log uses a leading arrow and space)
    //   if (line.trim().includes(entryStartsWith)) {
    //     return acc + 1;
    //   }
    //   return acc;
    // }, 0);
    const count = await countFileLines(filePath);
    // console.log({ count , filePath});
    updateLogFileMetaDataset(filePath, fileName, count);
    // console.log("User Entry count", count);
  } catch (err) {
    console.log("err whiel reading file in common function", err);
  }
};

export const updateLogFileMetaDataset = (filePath, fileName, count) => {
  // This below condition will check and update the count in LOG_FILES_META_DATA
  if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
    HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
      count: 0,
    };
  }
  HealthVar.AllLogFilesDetails[logFilesMap[fileName]].count = count;

  // This below condition will check and update the lastModified time of file in LOG_FILES_META_DATA
  if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
    HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
      lastModified: "",
    };
  }
  HealthVar.AllLogFilesDetails[logFilesMap[fileName]].lastModified =
    getLastModifiedTimeOfFile(filePath)?.toLocaleString();

  // This below condition will check and update the extension of a file LOG_FILES_META_DATA
  if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
    HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
      extension: "",
    };
  }
  HealthVar.AllLogFilesDetails[logFilesMap[fileName]].extension = path
    .extname(filePath)
    .slice(1);

  // This below condition will check and update the fileName of a file LOG_FILES_META_DATA
  if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
    HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
      fileName: "",
    };
  }
  HealthVar.AllLogFilesDetails[logFilesMap[fileName]].fileName = fileName;

  // This below condition will check and update the logFilePath of a file LOG_FILES_META_DATA
  if (!HealthVar.AllLogFilesDetails[logFilesMap[fileName]]) {
    HealthVar.AllLogFilesDetails[logFilesMap[fileName]] = {
      logFilePath: "",
    };
  }
  HealthVar.AllLogFilesDetails[logFilesMap[fileName]].logFilePath = filePath;
};

// this below function will read the file and return the data
export const readFileData = async (filePath) => {
  try {
    // console.log({filePath}, "reading file from path")
    const data = await fs.readFile(filePath, "utf-8");
    return data;
  } catch (err) {
    console.log("error occured while reading the file", err);
  }
};
