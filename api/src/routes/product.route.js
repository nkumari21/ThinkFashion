import express from "express";
import {
  addProduct,
  getProductsByCategoryType,
  getAllProducts,
  searchProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  countProducts
} from "../controllers/product.controller.js";

import { verifyAdmin, verifyJWT } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/multer.middleware.js";

const router = express.Router();

router.post("/addProduct", verifyJWT, verifyAdmin, upload.single("productImage"), addProduct);
router.get("/all", getAllProducts);
router.get("/search", searchProducts);
router.get("/category/:selectedCategory", getProductsByCategoryType);
router.get("/count", verifyJWT, verifyAdmin, countProducts);
router.patch("/update/:productId", verifyJWT, verifyAdmin, upload.single("productImage"), updateProduct);
router.delete("/delete/:productId", verifyJWT, verifyAdmin, deleteProduct);
router.get("/:productId", getProductById);

export default router;
