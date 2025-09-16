import express from "express";
import contractRoutes from "./contract-routes.js";
import logRoutes from "./log-routes.js";
import healthRoutes from "./health-routes.js";
const router = express.Router();

router.use("/contract", contractRoutes);
router.use("/log", logRoutes);
router.use("/health", healthRoutes);

export default router;
