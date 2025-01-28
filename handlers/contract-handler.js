import fs from "fs";
import path from "path";
import { GlobalVar } from "../store/GlobalVar.js";

export const readLatestFilesAndStoreFilesInDictionaryFormat = async (
  directoryName
) => {
  let filesReadingSource = [
    {
      stockExchange_Subvalue: "NSE_CM",
      folderPath: path.join(directoryName, "All_files"),
    },
    {
      stockExchange_Subvalue: "NSE_FO",
      folderPath: path.join(directoryName, "All_files"),
    },
  ];

  filesReadingSource.forEach(async (ele, i) => {
    const latest_Filename_And_Path = getLatestFile(
      ele?.stockExchange_Subvalue,
      ele?.folderPath
    );

    const rows = await extractRowsFromLatestFile(latest_Filename_And_Path);

    const splitfileName = latest_Filename_And_Path.fileName.split("_");
    const fileType = splitfileName[0] + splitfileName[1];

    const fileDictionary = checkFileAndReturnFileDictionary(fileType, rows);
    console.log(fileType);

    const fileString = checkFileAndReturnFileString(fileType, rows);

    GlobalVar.fileDictionary[fileType] = fileDictionary[fileType];
    GlobalVar.fileStringData[fileType] = fileString[fileType];
  });
};

function getLatestFile(stockExchange_Subvalue, folderPath) {
  //below code  Read all files from the specified folder
  const allFiles = fs.readdirSync(folderPath);
  // Filter files matching the given stockExchangeSubvalue i.e NSE_CM or NSE_FO ... etc. and ending with .csv
  const filteredCsvFiles = allFiles.filter(
    (file) => file.endsWith(".csv") && file.startsWith(stockExchange_Subvalue)
  );
  //below code  getting the Array with date in  ISO 8601 format
  const extractedDatesArray = filteredCsvFiles.map((file) => {
    const cdate = new Date(Number(file.split("_")[3].split(".")[0])); // Extract and convert date part in string date format
    return {
      fileName: file,
      date: cdate,
      folderPath,
    };
  });
  // below code  return filename which only has valid date
  const validFilesArray = extractedDatesArray
    .filter((file) => {
      return !isNaN(file.date); // Keep only elements where file.date is a valid number
    })
    .filter((file) => !isNaN(file.date)); // Ensure valid date
  // below code This is sort array according to the latest date at 0 index
  const sortedDateArray = validFilesArray.sort((a, b) => {
    return b.date - a.date;
  });
  return sortedDateArray.length > 0 ? sortedDateArray[0] : null;
}

async function extractRowsFromLatestFile(latest_Filename_And_Path) {
  return new Promise((resolve, reject) => {
    const filePath = path.join(
      latest_Filename_And_Path.folderPath,
      latest_Filename_And_Path.fileName
    );
    fs.readFile(filePath, "utf-8", (err, data) => {
      if (err) {
        console.log(
          `Error while reading the file : ${latest_Filename_And_Path}`,
          err
        );
        return;
      }
      const rows = data.split("\n");
      // const rows = data.split("\n");
      resolve(rows);
    });
  });
}

function checkFileAndReturnFileDictionary(fileType, rows) {
  let fileDictionary = {};
  let fileData;
  switch (fileType) {
    case "NSEFO":
      fileData = return_Dictionary_From_NFO_File(rows);
      break;
    case "NSECM":
      fileData = return_Dictionary_From_NCM_File(rows);
      break;
    default:
      break;
  }

  fileDictionary[fileType] = {
    data: fileData,
  };

  return fileDictionary;
}
function checkFileAndReturnFileString(fileType, rows) {
  let fileData = {};
  let fileDataString = "";

  switch (fileType) {
    case "NSEFO":
      fileDataString = return_String_From_NFO_File(rows);
      break;
    case "NSECM":
      fileDataString = return_String_From_NCM_File(rows);
      break;
    default:
      break;
  }
  // console.log(fi);

  fileData[fileType] = fileDataString;

  return fileData;
}
function return_Dictionary_From_NFO_File(rows) {
  const TOKEN_INDEX = 0;
  const OPTION_INDEX = 6;
  const EXPIRY_INDEX = 4;
  const NAME_INDEX = 3;
  const STRIKE_INDEX = 5;
  const LOT_SIZE_INDEX = 9;
  const MULTIPLIER_INDEX = 71;
  const MAX_TRADE_QTY_INDEX = 40;

  // ***** This below function will return object *****

  const EntireRowsData_NFO = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    acc[`${parts[TOKEN_INDEX]}`] = {
      token: parts[TOKEN_INDEX] || "not Present",
      option: parts[OPTION_INDEX] || "not Present",
      expiry: parts[EXPIRY_INDEX] || "not Present",
      name: parts[NAME_INDEX] || "not Present",
      strike: parts[STRIKE_INDEX] || "not Present",
      lotSize: parts[LOT_SIZE_INDEX] || "not Present",
      multiplier: parts[MULTIPLIER_INDEX] || "not Present",
      MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
      // StockNm:parts[18] || "undefined"
    };
    return acc;
  }, {});

  // ******  This below function will return array ******
  // const EntireRowsData = rows.map((data,i)=>{
  //   const parts = data.split(',')

  //   return {
  //     [`NFO_${parts[TOKEN_INDEX]}`]: { // Create dynamic key
  //       token: parts[TOKEN_INDEX],
  //       option: parts[OPTION_INDEX],
  //       expiry: parts[EXPIRY_INDEX],
  //       name: parts[NAME_INDEX],
  //       strike: parts[STRIKE_INDEX],
  //       lotSize: parts[LOT_SIZE_INDEX],
  //       multiplier: parts[MULTIPLIER_INDEX],
  //       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX]
  //     }
  //   }

  // })
  return EntireRowsData_NFO;
}

function return_Dictionary_From_NCM_File(rows) {
  const TOKEN_INDEX = 0;
  const OPTION_INDEX = null;
  const EXPIRY_INDEX = null;
  const NAME_INDEX = 1;
  const FNAME_INDEX = 3;
  const STRIKE_INDEX = null;
  const LOT_SIZE_INDEX = 5;
  const MULTIPLIER_INDEX = null;
  const MAX_TRADE_QTY_INDEX = 33;

  const EntireRowsData_NCM = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    acc[`${parts[TOKEN_INDEX]}`] = {
      token: parts[TOKEN_INDEX] || "not Present",
      option: "",
      expiry: "",
      name: parts[NAME_INDEX] || "not Present",
      fname: parts[FNAME_INDEX] || "not Present",
      strike: "",
      lotSize: parts[LOT_SIZE_INDEX] || "not Present",
      multiplier: "",
      MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
      // StockNm:parts[18] || "undefined"
    };

    return acc;
  }, {});
  return EntireRowsData_NCM;
}

function return_String_From_NFO_File(rows) {
  const TOKEN_INDEX = 0;
  const OPTION_INDEX = 6;
  const EXPIRY_INDEX = 4;
  const NAME_INDEX = 3;
  const STRIKE_INDEX = 5;
  const LOT_SIZE_INDEX = 9;
  const MULTIPLIER_INDEX = 71;
  const MAX_TRADE_QTY_INDEX = 40;

  // ***** This below function will return object *****

  const EntireRowsData_NFO = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    acc[
      `${parts[TOKEN_INDEX]}`
    ] = `${parts[TOKEN_INDEX]}^${parts[OPTION_INDEX]}^${parts[EXPIRY_INDEX]}^${parts[NAME_INDEX]}^${parts[STRIKE_INDEX]}^${parts[LOT_SIZE_INDEX]}^${parts[LOT_SIZE_INDEX]}^${parts[MULTIPLIER_INDEX]}^${parts[MAX_TRADE_QTY_INDEX]}`;

    return acc;
  }, {});
  return EntireRowsData_NFO;
}

function return_String_From_NCM_File(rows) {
  const TOKEN_INDEX = 0;
  const OPTION_INDEX = null;
  const EXPIRY_INDEX = null;
  const NAME_INDEX = 1;
  const FNAME_INDEX = 3;
  const STRIKE_INDEX = null;
  const LOT_SIZE_INDEX = 5;
  const MULTIPLIER_INDEX = null;
  const MAX_TRADE_QTY_INDEX = 33;

  const EntireRowsData_NCM = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    acc[`${parts[TOKEN_INDEX]}`] = `${parts[TOKEN_INDEX]}^${""}^${""}^${
      parts[NAME_INDEX]
    }^${parts[FNAME_INDEX]}^${""}^${parts[LOT_SIZE_INDEX]}^${""}^${
      parts[MAX_TRADE_QTY_INDEX]
    }`;

    return acc;
  }, {});

  return EntireRowsData_NCM;
}
