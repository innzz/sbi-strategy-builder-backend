import { encryptAES } from "../handlers/encryption-handler.js";

export const sendSuccessResponse = (
  res,
  data = {},
  message = "Success",
  statusCode = 200
) => {
  const encryptedData = encryptAES({
    success: true,
    message,
    data,
  });
  // console.log({ statusCode });
  return res.status(statusCode).json(encryptedData);
};

export const sendErrorResponse = (
  res,
  error = "An error occurred",
  statusCode = 500
) => {
  const encryptedData = encryptAES({
    success: false,
    message: error,
  });
  return res.status(statusCode).json(encryptedData);
};
