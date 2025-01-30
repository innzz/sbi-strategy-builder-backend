export const convertUnixToMonthYear = (unixTimestamp) => {
  let expiryUnix = new Date((+unixTimestamp + 315532800) * 1000); // to convert from unix
  expiryUnix = new Date(expiryUnix.setHours(23, 50, 0));
  const options = { year: "numeric", month: "long", day: "numeric" };
  return expiryUnix
    .toLocaleDateString("en-US", options)
    .split(" ")
    .join("-")
    .split(",")
    .join("");
};

export const sortContractsByDates = ({ currentDate, contracts }) => {
  return contracts.sort((a, b) => {
    // Extract the date part after '^'
    const dateStrA = a.split("^")[2];
    const dateStrB = b.split("^")[2];
    const dateA = new Date(dateStrA);
    const dateB = new Date(dateStrB);
    const diffA = Math.abs(dateA.getTime() - currentDate.getTime());
    const diffB = Math.abs(dateB.getTime() - currentDate.getTime());
    return diffA - diffB;
  });
};
