export const userLandingMessagesFormats = {
  REQUEST_STARTED: "*************[REQUEST STARTED]*************",
  REQUEST_REJECTED: "*************[REQUEST REJECTED]*************",
  REQUEST_CLOSED: "*************[REQUEST CLOSED]*************",
  RESPONSE_SENT: "*************[RESPONSE SENT]*************",
  BLANK_LINE: "",
  SEARCHING_PARAMS: "Searching Params",
  FOUND_PARAMS: "Found Params",
  NO_PARAMS_FOUND: "No Params Found For User",
  PARAMS_WILL_SET_FOR_USER: "BELOW PARAMS WILL SET FOR USER",
  PARAMS_SET_FOR_USER: "PARAMS SET FOR USER",
  VERIFYING_USER: "VERIFYING USER BY CHECKING UID AND AUTH",
  VERIFIED_USER: "UID AND AUTH ARE PRESENT",
  ERROR_FOUND: "ERROR FOUND: ",
  NO_UID_OR_AUTH_FOUND: "UID OR AUTH NOT FOUND",
  LINE_SEPARATOR:
    "--------------------------------------------------------------------------\n",
  CLIENT_DETAILS_HEADING: "*************[CLIENT DETAILS FOUND]*************",
  REQUEST_DETAILS: `• Device: <<device>>\n• UID: <<uid>>\n• Host header: <<hostHdr>>\n• req.hostname: <<hostname>>\n• req.originalUrl: <<original>>\n• Client IP: <<clientIp>>\n• Origin: <<origin>>\n• Referer: <<referer>>\n• URL: <<url>>\n• Params: <<params>>\n`,
   RESPONSE_DETAILS: `• Request Time: <<reqTime>>\n• Response Time: <<resTime>>\n• Duration: <<duration>>\n• Method: <<method>>\n• Status Code: <<statusCode>>\n• Status: <<status>>\n`,
};

export const userEntryLogMessagesFormat = {
  APP_INITIALISED: "APP Initialialised Successfully for User => "
}

export const moengageLogMessagesFormat = {
  MOENGAGE_INITIALISED: "MOENGAGE Initialialised Successfully for User => "
}
