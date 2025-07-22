import express from "express";

import {
  createApiPayloadLogs,
  createLog,
  createUiErrorLogs,
} from "../controllers/log-controller.js";
const router = express.Router();
router.post("/", createLog);
router.post("/create-api-payload-log", createApiPayloadLogs);
router.post("/ui-errors", createUiErrorLogs);
export default router;
