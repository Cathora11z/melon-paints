
import express from "express";
import {
  createOrder,
  getMyOrders,
  cancelOrder,
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a new order
router.post("/", protect, createOrder);

// Get logged-in customer's orders
router.get("/my", protect, getMyOrders);

// Cancel a customer's order
router.patch("/:id/cancel", protect, cancelOrder);

export default router;
