import express from "express";

import { createLog, createUiErrorLogs } from "../controllers/log-controller.js";
const router = express.Router();
router.post("/", createLog);
router.post("/ui-errors", createUiErrorLogs);
export default router;
