import express from "express";
import { getContracts } from "../controllers/contract-controller.js";

const router = express.Router();

router.get("/", getContracts);

export default router;
