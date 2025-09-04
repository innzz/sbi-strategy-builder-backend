import express from "express";
import contractRoutes from "./contract-routes.js";
import logRoutes from "./log-routes.js";
import { HealthVar } from "../store/HealthVar.js";

const router = express.Router();

router.use("/contract", contractRoutes);
router.use("/log", logRoutes);
router.get("/health", (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      CONTRACT_FILES_META_DATA: HealthVar.HealthStats,
      API_MONITORING: HealthVar.APIDetails,
      SERVER_CONFIG: HealthVar.SERVER_CONFIG,
      ROUTES_MAP: HealthVar.AllAPIEndPoints,
      LOG_FILES_META_DATA: HealthVar.AllLogFilesDetails,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      // Only expose the error message – avoid leaking stack traces or internal data
      error: { name: err.name, message: err.message },
      message: err.message,
    });
  }
});

export default router;
