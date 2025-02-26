import express from "express";
import {
  getContracts,
  getLegsOfUnderlying,
} from "../controllers/contract-controller.js";

const router = express.Router();

router.get("/", getContracts);
router.get("/:underlying/legs", getLegsOfUnderlying);

export default router;
