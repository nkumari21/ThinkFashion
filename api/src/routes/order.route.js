import express from "express";
import { verifyAdmin, verifyJWT } from "../middleware/auth.middleware.js";
import { getAllOrders, getClientOrders, updateDeliveryStatus, deleteOrder } from "../controllers/order.controller.js";

const router = express.Router();

router.route("/getAllOrders").get(verifyJWT, verifyAdmin, getAllOrders);
router.route("/updateDelivery/:orderId").patch(verifyJWT, verifyAdmin, updateDeliveryStatus);
router.route("/deleteOrder/:orderId").delete(verifyJWT, verifyAdmin, deleteOrder);
router.route("/getclientOrders").get(verifyJWT, getClientOrders);
router.route("/my").get(verifyJWT, getClientOrders);

export default router;
