import express from "express";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { createPaymentOrder, verifyPayment } from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create-order", verifyJWT, createPaymentOrder);
router.post("/verify", verifyJWT, verifyPayment);

export default router;
