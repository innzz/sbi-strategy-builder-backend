import { AllAPIEndPoints } from "../helpers/apiEndPointHelpers.js";
export const HealthVar = {
  HealthStats: {},
  APIDetails: {},
  SERVER_CONFIG: {},
  AllLogFilesDetails: {},
  ServerInitializeTime: "",
  AllAPIEndPoints,
};
// console.log({ logFileFieldName });
export const createFieldNameOfLogsFile = (fileName) => {
  let updatedFileName = `${fileName
    .split(".")[0]
    .split("-")
    .join("_")
    .toUpperCase()}_LOG_FILE`;
  return updatedFileName;
};

export const logFilesMap = {
  "user-entry.log": createFieldNameOfLogsFile("user-entry.log"),
  "ui-errors.log": createFieldNameOfLogsFile("ui-errors.log"),
  "exchange-not-found.log": createFieldNameOfLogsFile("exchange-not-found.log"),
  "api-payload.log": createFieldNameOfLogsFile("api-payload.log"),
};
