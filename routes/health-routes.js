import express from "express";
import { getHealth } from "../controllers/log-controller.js";
const router = express.Router();
router.get("/api", getHealth);
export default router;
