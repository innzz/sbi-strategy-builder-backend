import fs from "fs";
import path, { resolve } from "path";
import { GlobalVar } from "../store/GlobalVar.js";
import {
  convertUnixToMonthYear,
  getFormattedTime,
  sortContractsByDates,
} from "../helpers/dateHelpers.js";
import {
  addSecondoryTokenToContract,
  restructureTheUnderlyingObject,
} from "../helpers/contractHelpers.js";
import { getUnderlyingLogoPath } from "../helpers/logoHelper.js";
import { writeServerIntializeLogFileAsync } from "../helpers/logHelpers.js";
import { AllServerMessages } from "../helpers/ServerIntializeMessages.js";
import { HealthVar } from "../store/HealthVar.js";
import { countFileLines } from "../helpers/commonHelpers.js";
export const readLatestFilesAndStoreFilesInDictionaryFormat = async (
  directoryPath
) => {
  const NSE_FO_Files_path = path.join(directoryPath, "FO");
  const NSE_CM_Files_path = path.join(directoryPath, "CM");
  let filesReadingSource = [
    {
      stockExchange_Subvalue: "NSE_CM",
      fileType: "CM",
      // folderPath: path.join(directoryName, "All_files"),
      folderPath: NSE_CM_Files_path,
    },
    {
      stockExchange_Subvalue: "NSE_FO",
      fileType: "FO",
      // folderPath: path.join(directoryName, "All_files"),
      folderPath: NSE_FO_Files_path,
    },
  ];

  let indexfileReadingSource = {
    fileType: "INDICES",
    fileName: "IndexTokens.csv",
    // folderPath: path.join(directoryName, "All_files"),
    folderPath: directoryPath,
  };

  let latestFilesDataOfExchanges = {};
  // This below logic is written by paras  on 07/10/25 to write log file in that it will mention that all file Reading has been started

  writeServerIntializeLogFileAsync(
    AllServerMessages.fileReadingStartedMsg,
    new Date()
  );

  // Code ended by paras 07/10/25

  const { NSE } = await returnFilesDataOfExhange({
    filesReadingSource,
    exchange: "NSE",
  });

  const { INDICES } = await returnFilesDataOfIndices({
    indexfileReadingSource,
    directoryPath,
  });

  latestFilesDataOfExchanges = { ...latestFilesDataOfExchanges, NSE, INDICES };

  const dictionaryFormat = returnDataOfFilesInDictionaryFormatOfExchange({
    foContracts: NSE.FO,
    cmFontracts: NSE.CM,
    indicesContracts: INDICES.INDICES,
    exhange: "NSE",
    // fileType: "FO",
  });

  // console.log(dictionaryFormat.NSE);
  // console.log(dictionaryFormat.NSE.INDICES);

  const mergedContracts = mergeContracts({
    foContracts: dictionaryFormat.NSE.FO,
    cmContracts: dictionaryFormat.NSE.CM,
    indicesContracts: dictionaryFormat.NSE.INDICES,
  });

  let restructuredUnderlying = {};
  Object.entries(mergedContracts).forEach(([symbolAndName, underlyingData]) => {
    // const [symbol, name] = symbolAndName.split("~");
    restructuredUnderlying = {
      ...restructuredUnderlying,
      [symbolAndName]: restructureTheUnderlyingObject(underlyingData),
    };
  });

  const finalContracts = addSecondoryTokenToContract({
    contracts: mergedContracts,
    restructuredContracts: restructuredUnderlying,
  });

  // console.log({ finalContracts });

  // console.log(Object.keys(mergedContracts).length);
  GlobalVar.fileDictionary = finalContracts;
  GlobalVar.limitedInitialContracts = {
    "BANKNIFTY~Nifty Bank": finalContracts[`BANKNIFTY~Nifty Bank`],
    "NIFTY~Nifty 50": finalContracts[`NIFTY~Nifty 50`],
    "FINNIFTY~Nifty Fin Service": finalContracts[`FINNIFTY~Nifty Fin Service`],
    "MIDCPNIFTY~NIFTY MID SELECT":
      finalContracts[`MIDCPNIFTY~NIFTY MID SELECT`],
  };
  // GlobalVar.fileDictionary = mergedContracts;
  // GlobalVar.fileDictionary = restructuredUnderlying;
};

const mergeContracts = ({ foContracts, cmContracts, indicesContracts }) => {
  let hasOptions = {};
  let notHasOptions = {};
  let indicesWithOptions = {};
  let indicesWithNoOptions = {};

  const foSymbols = Object.keys(foContracts);
  Object.keys(cmContracts).forEach((cmSymbol) => {
    const cmContract = cmContracts[cmSymbol];
    const foContract = foContracts[cmSymbol];
    if (foSymbols.includes(cmSymbol)) {
      hasOptions = {
        ...hasOptions,
        [`${cmSymbol}~${cmContract.CM.fname}`]: {
          ...foContract,
          ...cmContract,
        },
      };
    } else {
      notHasOptions = {
        ...notHasOptions,
        [`${cmSymbol}~${cmContract.CM.fname}`]: {
          ...cmContract,
        },
      };
    }
  });

  const indicesSymbols = Object.keys(indicesContracts);
  foSymbols.forEach((foSymbol) => {
    const foContract = foContracts[foSymbol];
    const indexContract = indicesContracts[foSymbol];
    const isIndex = indicesSymbols.includes(foSymbol) ? true : false;
    if (isIndex) {
      indicesWithOptions = {
        ...indicesWithOptions,
        [`${foSymbol}~${indexContract.INDEX.fname}`]: {
          ...foContract,
          ...indexContract,
        },
      };
    }
  });

  indicesSymbols.forEach((indexSymbol) => {
    const symBolContract = indicesContracts[indexSymbol];

    const isIndexButNotHasOptions = !foSymbols.includes(indexSymbol);
    if (isIndexButNotHasOptions) {
      indicesWithNoOptions = {
        ...indicesWithNoOptions,
        [`${indexSymbol}~${symBolContract.INDEX.fname}`]: {
          ...symBolContract,
        },
      };
    }
  });

  //Uncomment below line if needs to show stocks and indices that has no options
  const mergedContracts = {
    ...hasOptions,
    // ...notHasOptions,
    ...indicesWithOptions,
    // ...indicesWithNoOptions,
  };

  const EntireRowsData_Dictionary_Format_Extracted_Strike_Prices = Object.keys(
    mergedContracts
  ).reduce((acc, symbol, i) => {
    const arr = [];
    Object.keys(mergedContracts[symbol]).forEach((optionType, i) => {
      if (optionType === "CM") {
        const token = mergedContracts[symbol][optionType].tkn;
        arr.push(`${symbol}^${optionType}^${token}`);
      } else {
        Object.keys(mergedContracts[symbol][optionType]).forEach(
          (option, i) => {
            Object.keys(mergedContracts[symbol][optionType][option]).forEach(
              (token, i) => {
                const strikePrice =
                  mergedContracts[symbol][optionType][option][token].str;
                // const strikePrice = val[4];
                arr.push(
                  `${strikePrice}^${symbol}^${optionType}^${option}^${token}`
                );
              }
            );
          }
        );
      }
      // );
      // }
    });
    return {
      ...acc,
      [symbol]: {
        ...mergedContracts[symbol],
        searchQueryStrings: arr,
      },
    };
  }, {});

  return EntireRowsData_Dictionary_Format_Extracted_Strike_Prices;
};

const returnFilesDataOfExhange = async ({
  filesReadingSource,
  exchange,
  directoryPath,
}) => {
  console.log("filesReadingSource", filesReadingSource);
  let allFilesDataOfExhange = {};
  await Promise.all(
    filesReadingSource.map(async (file) => {
      const latest_Filename_And_Path = await getLatestFile({
        exchangeType: file?.stockExchange_Subvalue,
        folderPath: file?.folderPath,
        fileType: file?.fileType,
      });
      console.log({ latest_Filename_And_Path });

      // Added below code for logging that this functions is reading new File code started by paras on 07-10-25
      writeServerIntializeLogFileAsync(
        `${AllServerMessages.readingLatestFileMsg} of ${latest_Filename_And_Path.fileType}  ${latest_Filename_And_Path.fileName} ${latest_Filename_And_Path.folderPath}`,
        // getFormattedTime(new Date())
        //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
        new Date()
      );
      // Code ended by paras for logging that this functions is finding new File on 07-10-25

      const returnFileDataOfFileType = ({ folderPath, fileName, fileType }) =>
        new Promise((resolve, reject) => {
          const filePath = path.join(folderPath, fileName);
          fs.readFile(filePath, "utf-8", (err, data) => {
            if (err) {
              console.log(`Error while reading the file : ${filePath}`, err);
              return;
            }
            const rows = data.split("\n");
            // new code started by paras
            let filePath = `${folderPath}/${fileName}`;
            HealthVar.HealthStats[file?.stockExchange_Subvalue] = {
              fileType: fileType,
              fileName: fileName,
              count: rows.length,
              lastModified:
                getLastModifiedTimeOfFile(filePath)?.toLocaleString(),
              fileExtension: path.extname(filePath).slice(1),
              filePath,
            };

            // console.log({
            //   fileType: fileType,
            //   fileName: fileName,
            //   count: rows.length,
            //   lastModified: getLastModifiedTimeOfFile(filePath),
            // });

            // new code ended by paras

            const fileDataOfFileType = { [fileType]: rows };
            // const rows = data.split("\n");
            resolve(fileDataOfFileType);
          });
        });
      writeServerIntializeLogFileAsync(
        `${AllServerMessages.fileReadSuccessfullyMessage} ${latest_Filename_And_Path.fileType}  ${latest_Filename_And_Path.fileName} ${latest_Filename_And_Path.folderPath}`,
        // getFormattedTime(new Date())
        //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
        new Date()
      );
      writeServerIntializeLogFileAsync(
        `Count Of ${latest_Filename_And_Path.fileType}  ${latest_Filename_And_Path.fileName} is ${latest_Filename_And_Path.count} `,
        // getFormattedTime(new Date())
        //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
        new Date()
      );
      writeServerIntializeLogFileAsync(
        AllServerMessages.breakLine,
        // getFormattedTime(new Date())
        //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
        new Date()
      );

      const fileDataOfFileType = await returnFileDataOfFileType({
        fileName: latest_Filename_And_Path.fileName,
        fileType: latest_Filename_And_Path.fileType,
        folderPath: latest_Filename_And_Path.folderPath,
      });
      allFilesDataOfExhange = {
        [exchange]: {
          ...allFilesDataOfExhange[exchange],
          ...fileDataOfFileType,
        },
      };
    })
  );

  return allFilesDataOfExhange;
};

const returnFilesDataOfIndices = async ({
  indexfileReadingSource,
  directoryPath,
}) => {
  try {
    let allFilesDataOfIndices = {};
    writeServerIntializeLogFileAsync(
      `${AllServerMessages.readingLatestFileMsg} of ${indexfileReadingSource.fileType} ${indexfileReadingSource.fileName} ${indexfileReadingSource.folderPath}`,
      // getFormattedTime(new Date())
      //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
      new Date()
    );

    const returnFileDataOfFileType = ({ folderPath, fileName, fileType }) =>
      new Promise((resolve, reject) => {
        const filePath = path.join(folderPath, fileName);
        fs.readFile(filePath, "utf-8", (err, data) => {
          if (err) {
            console.log(`Error while reading the file : ${filePath}`, err);
            return;
          }
          const rows = data.split("\n");
          // code started from paras on 190825 for api health monitoring
          let filePath = `${folderPath}/${fileName}`;
          HealthVar.HealthStats[fileType] = {
            fileType: fileType,
            fileName: fileName,
            count: rows.length,
            lastModified: getLastModifiedTimeOfFile(filePath)?.toLocaleString(),
            fileExtension: path.extname(filePath).slice(1),
            filePath,
          };
          // HealthVar.SERVER_CONFIG[`CONTRACT_PATH_${fileType}`] = filePath;
          // HealthVar.SERVER_CONFIG[`ERROR_LOG_FOLDER`] = path.join(
          //   directoryName,
          //   "logs"
          // );
          // HealthVar.SERVER_CONFIG[`ERROR_LOG_FOLDER`] = path.join(
          //   directoryName,
          //   "logs"
          // );
          // HealthVar.SERVER_CONFIG["SERVER_PORT"] = `${port}`;
          // code ended from paras on 190825 for api health monitoring
          const fileDataOfFileType = { [fileType]: rows };
          // const rows = data.split("\n");
          resolve(fileDataOfFileType);
        });
      });

    const fileDataOfFileType = await returnFileDataOfFileType({
      fileName: indexfileReadingSource.fileName,
      fileType: indexfileReadingSource.fileType,
      folderPath: indexfileReadingSource.folderPath,
    });

    writeServerIntializeLogFileAsync(
      `${AllServerMessages.fileReadSuccessfullyMessage} of ${indexfileReadingSource.fileType}  ${indexfileReadingSource.fileName} ${indexfileReadingSource.folderPath}`,
      new Date()
    );
    writeServerIntializeLogFileAsync(
      `Count Of ${indexfileReadingSource.fileType}  ${
        indexfileReadingSource.fileName
      } is ${
        fileDataOfFileType[
          indexfileReadingSource.fileType
        ].length
      } `,
      // getFormattedTime(new Date())
      //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
      new Date()
    );
    writeServerIntializeLogFileAsync(
      AllServerMessages.breakLine,
      // getFormattedTime(new Date())
      //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
      new Date()
    );

    allFilesDataOfIndices = {
      [indexfileReadingSource.fileType]: {
        ...allFilesDataOfIndices[indexfileReadingSource.fileType],
        ...fileDataOfFileType,
      },
    };

    return allFilesDataOfIndices;
  } catch (error) {
    console.log({ error });
  }
};

async function getLatestFile({ exchangeType, folderPath, fileType }) {
  try {
    // Added below code for logging that this functions is finding new File code started by paras on 07-10-25
    writeServerIntializeLogFileAsync(
      `${AllServerMessages.findingLatestFileMsg} ${exchangeType} ${fileType} ${folderPath}`,
      // getFormattedTime(new Date())
      //Above line commented by inzamam as getFormattedTime was returning string date but below function need date object
      new Date()
    );
    // Code ended by paras for logging that this functions is finding new File on 07-10-25

    //below code  Read all files from the specified folder
    const allFiles = fs.readdirSync(folderPath);
    // Filter files matching the given stockExchangeSubvalue i.e NSE_CM or NSE_FO ... etc. and ending with .csv
    const filteredCsvFiles = allFiles.filter(
      (file) => file.endsWith(".csv") && file.startsWith(exchangeType)
    );
    //below code  getting the Array with date in  ISO 8601 format
    const extractedDatesArray = filteredCsvFiles.map((file) => {
      // (+unixTimestamp + 315532800) * 1000
      // console.log(Number(file.split("_")[3].split(".")[0]));
      // const cdate = new Date(Number(file.split("_")[3].split(".")[0])); // Extract and convert date part in string date format
      // const cdate = new Date(file.split("_")[3]); // Extract and convert date part in string date format
      const dateString = file.split("_")[3];
      // Extract day, month, and year
      const day = parseInt(dateString.slice(0, 2), 10) + 1;
      const month = parseInt(dateString.slice(2, 4), 10) - 1; // Months are 0-indexed in JS (0 = January)
      const year = parseInt(dateString.slice(4, 8), 10);
      // Create a Date object
      const cdate = new Date(year, month, day);
      return {
        fileName: file,
        fileType,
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

    const latestFile = sortedDateArray.length > 0 ? sortedDateArray[0] : null;

    if (latestFile) {
      const count = await countFileLines(
        path.join(latestFile.folderPath, latestFile.fileName)
      );
      return { ...latestFile, count };
    }
  } catch (error) {
    console.log({ error });
  }
}

function returnDataOfFilesInDictionaryFormatOfExchange({
  exhange,
  foContracts,
  cmFontracts,
  indicesContracts,
}) {
  // console.log(
  //   // Object.keys(
  //   foContracts
  //   // )
  // ); // if (fileType === "FO") {
  const NFOdictionaryFormat = return_Converted_Data_From_NFO_File(foContracts);
  // console.log(
  //   // Object.keys(
  //   NFOdictionaryFormat.dictionaryFormat["NIFTY"]["OPTIDX"]["CE"]
  //   // )
  // );
  // return { dictionaryFormat };
  // } else if (fileType === "CM") {
  const CMdictionaryFormat = return_Converted_Data_From_CM_File(cmFontracts);

  const INDICESdictionaryFormat =
    return_Converted_Data_From_Indices_File(indicesContracts);
  // console.log(INDICESdictionaryFormat);
  // return { dictionaryFormat };
  // }

  // console.log(NFOdictionaryFormat);

  return {
    [exhange]: {
      FO: NFOdictionaryFormat.dictionaryFormat,
      CM: CMdictionaryFormat.dictionaryFormat,
      INDICES: INDICESdictionaryFormat.dictionaryFormat,
    },
  };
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

function returnDataInDictionaryAndStringFormat(fileType, rows) {
  if (fileType === "NSEFO") {
    const { dictionaryFormat, stringFormat } =
      return_Converted_Data_From_NFO_File(rows);
    return { dictionaryFormat, stringFormat };
  } else if (fileType === "NSECM") {
    const { dictionaryFormat, stringFormat } =
      return_Converted_Data_From_CM_File(rows);
    return { dictionaryFormat, stringFormat };
  }
}

function return_Converted_Data_From_NFO_File(rows) {
  const TOKEN_INDEX = 0;
  const OPTION_TYPE_INDEX = 2;
  const OPTION_INDEX = 6;
  const EXPIRY_INDEX = 4;
  const SYMBOL_INDEX = 3;
  const STRIKE_INDEX = 5;
  const PRD_TO_TRADE_INDEX = 7;
  const LOT_QUANTITY_INDEX = 8;
  const MAX_LOT_SIZE_INDEX = 40;
  const LOT_SIZE_INDEX = 9;
  const NAME_INDEX = 18;
  const MULTIPLIER_INDEX = 71;
  const MAX_TRADE_QTY_INDEX = 40;

  const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    const token = `${parts[TOKEN_INDEX]}`;
    const symbol = `${parts[SYMBOL_INDEX]}`;
    const optionType = `${parts[OPTION_TYPE_INDEX]}`;
    const option = `${parts[OPTION_INDEX]}`;
    const lotQuantity = `${parts[LOT_QUANTITY_INDEX]}`;
    const maxLotSize = `${parts[MAX_LOT_SIZE_INDEX]}`;

    if (
      parts[OPTION_TYPE_INDEX] === "FUTIDX" ||
      parts[OPTION_TYPE_INDEX] === "FUTSTK" ||
      parts[PRD_TO_TRADE_INDEX] === "0"
    ) {
      const val = {
        tkn: parts[TOKEN_INDEX] || "-",
        opt: parts[OPTION_INDEX] || "-",
        exp: convertUnixToMonthYear(parts[EXPIRY_INDEX]) || "-",
        sym: parts[SYMBOL_INDEX] || "-",
        str: (parts[STRIKE_INDEX] / 100).toString() || "-",
        lot: 1,
        mxlot: (Number(maxLotSize) - 1) / lotQuantity || "-",
        qty: lotQuantity || "-",
        name: parts[NAME_INDEX] || "-",
        mlpr: parts[MULTIPLIER_INDEX] || "-",
        Mtq: parts[MAX_TRADE_QTY_INDEX] || "-",
      };

      if (
        acc[symbol] &&
        acc[symbol][optionType] &&
        acc[symbol][optionType][option]
      ) {
        acc[symbol] = {
          ...acc[symbol],
          [optionType]: {
            ...acc[symbol][optionType],
            [option]: { ...acc[symbol][optionType][option], [token]: val },
          },
        };
      } else {
        if (acc[symbol] && acc[symbol][optionType]) {
          acc[symbol] = {
            ...acc[symbol],
            [optionType]: {
              ...acc[symbol][optionType],
              [option]: { [token]: val },
            },
          };
        } else {
          acc[symbol] = {
            ...acc[symbol],
            [optionType]: {
              [option]: { [token]: val },
            },
          };
        }
      }
    }

    return acc;
  }, {});

  return {
    dictionaryFormat: EntireRowsData_Dictionary_Format,
    // dictionaryFormat: EntireRowsData_Dictionary_Format_Extracted_Strike_Prices,
    // stringFormat: EntireRowsData_String_Format_Extracted_Strike_Prices,
  };
}

function return_Converted_Data_From_CM_File(rows) {
  const TOKEN_INDEX = 0;
  const SYMBOL_INDEX = 1;
  const SCRTY_SRC_INDEX = 2;
  const OPTION_INDEX = null;
  const EXPIRY_INDEX = null;
  const NAME_INDEX = 1;
  const FNAME_INDEX = 3;
  const STRIKE_INDEX = null;
  const LOT_SIZE_INDEX = 5;
  const PRD_TO_TRD_INDEX = 16;
  const MAX_TRADE_QTY_INDEX = 33;

  // ***** This below function will return object *****

  // const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
  //   const parts = data.split(",");
  //   const key = `${parts[SYMBOL_INDEX]}`;
  //   const val = {
  //     token: parts[TOKEN_INDEX] || "not Present",
  //     symbol: parts[SYMBOL_INDEX] || "not Present",
  //     option: "",
  //     expiry: "",
  //     fname: parts[FNAME_INDEX] || "not Present",
  //     strike: "",
  //     lotSize: parts[LOT_SIZE_INDEX] || "not Present",
  //     multiplier: "",
  //     MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
  //     // StockNm:parts[18] || "undefined"
  //   };
  //   if (acc[key]) {
  //     acc[key].push(val);
  //   } else {
  //     acc[key] = [val];
  //   }
  //   return acc;
  // }, {});

  const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    if (parts[SCRTY_SRC_INDEX] === "EQ" && parts[PRD_TO_TRD_INDEX] === "0") {
      const key = `${parts[SYMBOL_INDEX]}`;
      const val = {
        tkn: parts[TOKEN_INDEX] || "not Present",
        sym: parts[SYMBOL_INDEX] || "not Present",
        fname: parts[FNAME_INDEX] || "not Present",
        path:
          getUnderlyingLogoPath(parts[FNAME_INDEX], parts[SYMBOL_INDEX]) ||
          "not Present",
      };

      // if (acc[key] && acc[key].CM) {
      //   acc[key] = {
      //     CM: [...acc[key].CM, val],
      //   };
      // } else {
      acc[key] = {
        CM: val,
      };
      // }
    }

    return acc;
  }, {});

  return {
    dictionaryFormat: EntireRowsData_Dictionary_Format,
  };
}

function return_Converted_Data_From_Indices_File(rows) {
  const TOKEN_INDEX = 1;
  const SYMBOL_INDEX = 0;
  const FNAME_INDEX = 2;
  const EXHANGE_INDEX = 3;

  const EntireRowsData_Dictionary_Format = rows?.reduce((acc, data, i) => {
    const parts = data.split(",");
    if (parts[EXHANGE_INDEX] === "NSE") {
      const key = `${parts[SYMBOL_INDEX]}`;
      const val = {
        tkn: parts[TOKEN_INDEX] || "not Present",
        sym: parts[SYMBOL_INDEX] || "not Present",
        fname: parts[FNAME_INDEX] || "not Present",
      };

      acc[key] = {
        INDEX: val,
      };
      // }
    }

    return acc;
  }, {});

  return {
    dictionaryFormat: EntireRowsData_Dictionary_Format,
  };
}

export const getLegsOfUnderlyingHandler = ({ underlyingName }) => {
  const underlyingKey = Object.keys(GlobalVar.fileDictionary).filter(
    (symbolAndName) => {
      return (
        symbolAndName.split("~")[0].toLowerCase() ===
        underlyingName.toLowerCase()
      );
    }
  );

  const restructuredUnderlying = restructureTheUnderlyingObject(
    GlobalVar.fileDictionary[underlyingKey]
  );

  return restructuredUnderlying;
};
export const getLastModifiedTimeOfFile = (filePath) => {
  try {
    const stats = fs.statSync(filePath);
    // console.log({ stats });
    return stats.mtime; // Returns a Date object representing the last data modification
  } catch (error) {
    console.error(`Error getting file stats for ${filePath}:`, error);
    return null;
  }
};

const extractNamesFromContracts = ({ symbol, contracts }) => {
  const allNames = contracts.reduce((acc, curr, i) => {
    const contractObj = curr.split("^");
    const fullName = contractObj[2];
    // acc[symbol] = { ...acc[symbol], [fullName]: symbol };
    if (!acc.includes(fullName + "_" + symbol)) {
      acc.push(fullName + "_" + symbol);
    }
    // console.log(fullName + "_" + symbol);
    return acc;
  }, []);
  return allNames;
};

// function returnDataInDictionaryAndStringFormat(fileType, rows) {
//   let dictionaryFormat;
//   let stringFormat;
//   switch (fileType) {
//     case "NSEFO":
//       dictionaryFormat = return_Dictionary_From_NFO_File(rows);
//       stringFormat = return_String_From_NFO_File(rows);
//       break;
//     case "NSECM":
//       dictionaryFormat = return_Dictionary_From_NCM_File(rows);
//       stringFormat = return_String_From_NCM_File(rows);
//       break;
//     default:
//       break;
//   }

//   return { dictionaryFormat, stringFormat };
// }

// function return_Dictionary_From_NFO_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = 6;
//   const EXPIRY_INDEX = 4;
//   const NAME_INDEX = 3;
//   const STRIKE_INDEX = 5;
//   const LOT_SIZE_INDEX = 9;
//   const MULTIPLIER_INDEX = 71;
//   const MAX_TRADE_QTY_INDEX = 40;

//   // ***** This below function will return object *****

//   const EntireRowsData_NFO = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[`${parts[TOKEN_INDEX]}`] = {
//       token: parts[TOKEN_INDEX] || "not Present",
//       option: parts[OPTION_INDEX] || "not Present",
//       expiry: parts[EXPIRY_INDEX] || "not Present",
//       name: parts[NAME_INDEX] || "not Present",
//       strike: parts[STRIKE_INDEX] || "not Present",
//       lotSize: parts[LOT_SIZE_INDEX] || "not Present",
//       multiplier: parts[MULTIPLIER_INDEX] || "not Present",
//       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
//       // StockNm:parts[18] || "undefined"
//     };
//     return acc;
//   }, {});

//   // ******  This below function will return array ******
//   // const EntireRowsData = rows.map((data,i)=>{
//   //   const parts = data.split(',')

//   //   return {
//   //     [`NFO_${parts[TOKEN_INDEX]}`]: { // Create dynamic key
//   //       token: parts[TOKEN_INDEX],
//   //       option: parts[OPTION_INDEX],
//   //       expiry: parts[EXPIRY_INDEX],
//   //       name: parts[NAME_INDEX],
//   //       strike: parts[STRIKE_INDEX],
//   //       lotSize: parts[LOT_SIZE_INDEX],
//   //       multiplier: parts[MULTIPLIER_INDEX],
//   //       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX]
//   //     }
//   //   }

//   // })
//   return EntireRowsData_NFO;
// }

// function return_Dictionary_From_NCM_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = null;
//   const EXPIRY_INDEX = null;
//   const NAME_INDEX = 1;
//   const FNAME_INDEX = 3;
//   const STRIKE_INDEX = null;
//   const LOT_SIZE_INDEX = 5;
//   const MULTIPLIER_INDEX = null;
//   const MAX_TRADE_QTY_INDEX = 33;

//   const EntireRowsData_NCM = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[`${parts[TOKEN_INDEX]}`] = {
//       token: parts[TOKEN_INDEX] || "not Present",
//       option: "",
//       expiry: "",
//       name: parts[NAME_INDEX] || "not Present",
//       fname: parts[FNAME_INDEX] || "not Present",
//       strike: "",
//       lotSize: parts[LOT_SIZE_INDEX] || "not Present",
//       multiplier: "",
//       MaxTradeQty: parts[MAX_TRADE_QTY_INDEX] || "not Present",
//       // StockNm:parts[18] || "undefined"
//     };

//     return acc;
//   }, {});
//   return EntireRowsData_NCM;
// }

// function return_String_From_NFO_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = 6;
//   const EXPIRY_INDEX = 4;
//   const NAME_INDEX = 3;
//   const STRIKE_INDEX = 5;
//   const LOT_SIZE_INDEX = 9;
//   const MULTIPLIER_INDEX = 71;
//   const MAX_TRADE_QTY_INDEX = 40;

//   // ***** This below function will return object *****

//   const EntireRowsData_NFO = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[
//       `${parts[TOKEN_INDEX]}`
//     ] = `${parts[TOKEN_INDEX]}^${parts[OPTION_INDEX]}^${parts[EXPIRY_INDEX]}^${parts[NAME_INDEX]}^${parts[STRIKE_INDEX]}^${parts[LOT_SIZE_INDEX]}^${parts[LOT_SIZE_INDEX]}^${parts[MULTIPLIER_INDEX]}^${parts[MAX_TRADE_QTY_INDEX]}`;

//     return acc;
//   }, {});
//   return EntireRowsData_NFO;
// }

// function return_String_From_NCM_File(rows) {
//   const TOKEN_INDEX = 0;
//   const OPTION_INDEX = null;
//   const EXPIRY_INDEX = null;
//   const NAME_INDEX = 1;
//   const FNAME_INDEX = 3;
//   const STRIKE_INDEX = null;
//   const LOT_SIZE_INDEX = 5;
//   const MULTIPLIER_INDEX = null;
//   const MAX_TRADE_QTY_INDEX = 33;

//   const EntireRowsData_NCM = rows?.reduce((acc, data, i) => {
//     const parts = data.split(",");
//     acc[`${parts[TOKEN_INDEX]}`] = `${parts[TOKEN_INDEX]}^${""}^${""}^${
//       parts[NAME_INDEX]
//     }^${parts[FNAME_INDEX]}^${""}^${parts[LOT_SIZE_INDEX]}^${""}^${
//       parts[MAX_TRADE_QTY_INDEX]
//     }`;

//     return acc;
//   }, {});

//   return EntireRowsData_NCM;
// }

// function checkFileAndReturnFileDictionary(fileType, rows) {
//   let fileDictionary = {};
//   let fileData;
//   switch (fileType) {
//     case "NSEFO":
//       fileData = return_Dictionary_From_NFO_File(rows);
//       break;
//     case "NSECM":
//       fileData = return_Dictionary_From_NCM_File(rows);
//       break;
//     default:
//       break;
//   }

//   fileDictionary[fileType] = {
//     data: fileData,
//   };

//   return fileDictionary;
// }
// function checkFileAndReturnFileString(fileType, rows) {
//   let fileData = {};
//   let fileDataString = "";

//   switch (fileType) {
//     case "NSEFO":
//       fileDataString = return_String_From_NFO_File(rows);
//       break;
//     case "NSECM":
//       fileDataString = return_String_From_NCM_File(rows);
//       break;
//     default:
//       break;
//   }
//   // console.log(fi);

//   fileData[fileType] = fileDataString;

//   return fileData;
// }
