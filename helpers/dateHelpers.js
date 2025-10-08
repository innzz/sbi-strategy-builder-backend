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

export function formatReadableTimestamp(date = new Date()) {
  const options = { month: "long", day: "numeric", year: "numeric" };
  const dateStr = date.toLocaleDateString("en-US", options);
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const isPM = hours >= 12;
  hours = hours % 12 || 12; // Convert 0 to 12 for 12-hour format
  const ampm = isPM ? "PM" : "AM";
  return `${dateStr} | ${hours} ${ampm} ${minutes} minutes ${seconds} seconds`;
}

export const getFormattedTime = (date = new Date()) => {
  try {
    const fullTimeString = date;
    const formattedTimeString = fullTimeString.toLocaleString("en-GB", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      hour12: true,
    });
    const milliSeconds = date.getMilliseconds().toString().padStart(3,"0");
    return formattedTimeString.replace(" am", `.${milliSeconds} am`).replace(" pm", `.${milliSeconds} pm`);
    //17/9/2025, 11:45:60 pm
    
  } catch (error) {
    console.log({error})
  }
};
