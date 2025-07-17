import express from "express";
import {
  getLeasePayments,
  getLeases,
  getLease,
} from "../controllers/leaseControllers";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = express.Router();

router.get("/", authMiddleware(["manager", "tenant"]), getLeases);
router.get("/:id", authMiddleware(["manager", "tenant"]), getLease);

router.get(
  "/:id/payments",
  authMiddleware(["manager", "tenant"]),
  getLeasePayments
);

export default router;
