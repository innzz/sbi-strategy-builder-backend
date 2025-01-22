import fs from "fs";
import path from "path";

export const readContractFile = () => {
  // Path to your CSV file
  const filePath = path.join(__dirname, "NSE_FO_contract_06122024.csv");
  // Read the file
  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) {
      console.error("Error reading the file:", err);
      return;
    }
    // Split file into rows
    const rows = data.split("\n");
    // Extract the 4th element of each row
    const symbols = rows.map((row) => {
      const column = row.split(","); // Split each row by comma
      return column[3]; // Get the 4th element (index 3)
    });
    // Print the results
    // console.log('Third elements of each row:', symbols);
  });
};
