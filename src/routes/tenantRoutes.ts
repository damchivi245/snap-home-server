import express from "express";
import { createTenant, getTenant } from "../controllers/tenantsController";

const router = express.Router();

router.get("/:cognioId", getTenant);
router.post("/", createTenant);

export default router;
