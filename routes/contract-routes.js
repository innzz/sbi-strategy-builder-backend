import express from "express";
import {
  getContracts,
  getInitialContracts,
  getLegsOfUnderlying,
} from "../controllers/contract-controller.js";

const router = express.Router();

router.get("/", getContracts);
router.get("/intial", getInitialContracts);
router.get("/:underlying/legs", getLegsOfUnderlying);

export default router;
