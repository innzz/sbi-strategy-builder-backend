import express from "express";

import {
  createApiPayloadLogs,
  createLog,
  createUiErrorLogs,
} from "../controllers/log-controller.js";
import {
  generateLogsMoengageInitialization,
  generateUserEntryLogs,
} from "../handlers/log-handler.js";
const router = express.Router();
router.post("/", createLog);
router.post("/create-api-payload-log", createApiPayloadLogs);
router.post("/ui-errors", createUiErrorLogs);
router.post("/moengage", generateLogsMoengageInitialization);
router.post("/landing", generateUserEntryLogs);
export default router;
