import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import {
  getSummary,
  getAllOrders,
  updateOrderStatus,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
  deleteCategory,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/summary", getSummary);
router.get("/orders", getAllOrders);
router.patch("/orders/:id/status", updateOrderStatus);

router.post("/products", upload.single("image"), createProduct);
router.put("/products/:id", upload.single("image"), updateProduct);
router.delete("/products/:id", deleteProduct);

router.post("/categories", createCategory);
router.delete("/categories/:id", deleteCategory);

export default router;