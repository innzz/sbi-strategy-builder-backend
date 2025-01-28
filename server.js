import express from "express";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const app = express();

// Resolve the __filename and __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
const port = process.env.PORT || 4000;

// **** Global Function to read latest File ****
console.log(path.join(__dirname, "All_files"));
// return;

let objWithFileName = {};
let filesReadingSource = [
  {
    stockExchange_Subvalue: "NSE_CM",
    folderPath: path.join(__dirname, "All_files"),
  },
  {
    stockExchange_Subvalue: "NSE_FO",
    folderPath: path.join(__dirname, "All_files"),
  },
];

filesReadingSource.forEach(async (ele, i) => {
  const latest_Filename_And_Path = getLatestFile(
    ele?.stockExchange_Subvalue,
    ele?.folderPath
  );
  // console.log(latest_Filename_And_Path);

  const rows = await extractRowsFromLatestFile(latest_Filename_And_Path);

  const resre = checkWhichFile(latest_Filename_And_Path.fileName, rows);
  console.log("res", resre);
});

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
      const rows = data.split("\n").slice(1, 10);
      resolve(rows);
      // console.log(count++);

      // let returndata = checkWhichFile(latest_Filename_And_Path.fileName, rows);
      // count++;
      // console.log(count, " " + returndata);

      // resolve(returndata);
    });
  });
}

function checkWhichFile(filename, rows) {
  let newObj = {};
  const splitfileArray = filename.split("_");
  if (splitfileArray[0] + splitfileArray[1] === "NSEFO") {
    const allDataset = read_Data_From_NFO_File(rows);
    newObj[splitfileArray[0] + splitfileArray[1]] = {
      data: allDataset,
    };
  } else if (splitfileArray[0] + splitfileArray[1] === "NSECM") {
    const allDataset = read_Data_From_NCM_File(rows);
    newObj[splitfileArray[0] + splitfileArray[1]] = {
      data: allDataset,
    };
  }
  return newObj;
}

function read_Data_From_NFO_File(rows) {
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

function read_Data_From_NCM_File(rows) {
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
