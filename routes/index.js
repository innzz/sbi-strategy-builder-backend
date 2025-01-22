import express from "express";
import contractRoutes from "./contract-routes.js";

const router = express.Router();

router.use("/contract", contractRoutes);

export default router;
