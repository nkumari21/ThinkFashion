import crypto from "crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";
import { config } from "../config/env.js";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { priceBreakdown } from "../utils/pricing.js";

const CURRENCY = "INR";
const { keyId, keySecret } = config.razorpay;
const isRazorpayConfigured = Boolean(keyId && keySecret);
const razorpay = isRazorpayConfigured ? new Razorpay({ key_id: keyId, key_secret: keySecret }) : null;

const assertPaymentsAvailable = () => {
  if (!isRazorpayConfigured && config.isProduction && !config.allowDemoPayments) {
    throw new ApiError(503, "Payments are not configured");
  }
};

const optionalString = (value) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const buildLineItems = async (cartItems) => {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new ApiError(400, "cartItems must be a non-empty array");
  }

  const items = [];
  for (const item of cartItems) {
    const quantity = Number(item?.quantity ?? 1);
    if (!mongoose.Types.ObjectId.isValid(item?._id)) {
      throw new ApiError(400, `Invalid product ID: ${item?._id}`);
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(400, "Quantity must be a positive integer");
    }

    const product = await Product.findById(item._id);
    if (!product) throw new ApiError(404, `Product not found: ${item._id}`);
    const requested = items
      .filter((line) => line.productId === product._id.toString())
      .reduce((sum, line) => sum + line.quantity, quantity);
    if (product.stock < requested) {
      throw new ApiError(409, `Insufficient stock for ${product.name}`);
    }

    items.push({
      productId: product._id.toString(),
      name: product.name,
      productImage: product.productImage,
      price: product.price,
      size: optionalString(item.size),
      color: optionalString(item.color),
      quantity,
    });
  }

  const breakdown = priceBreakdown(items);
  return { items, breakdown, amount: breakdown.total };
};

const reserveStock = async (items) => {
  const reserved = [];
  for (const item of items) {
    const result = await Product.updateOne(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (result.modifiedCount !== 1) {
      await releaseStock(reserved);
      throw new ApiError(409, `Insufficient stock for ${item.name}`);
    }
    reserved.push(item);
  }
};

const releaseStock = (items) =>
  Promise.all(items.map((item) => Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })));

const createPaymentOrder = asyncHandler(async (req, res) => {
  assertPaymentsAvailable();
  const { amount, breakdown } = await buildLineItems(req.body.cartItems);

  if (!isRazorpayConfigured) {
    const orderId = `demo_${crypto.randomBytes(8).toString("hex")}`;
    return res
      .status(200)
      .json(
        new ApiResponse(200, { demo: true, orderId, amount, breakdown, currency: CURRENCY }, "Demo payment order created")
      );
  }

  const razorpayOrder = await razorpay.orders.create({
    amount,
    currency: CURRENCY,
    receipt: `rcpt_${Date.now()}`,
    notes: { userId: req.user._id.toString() },
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        demo: false,
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        breakdown,
        currency: razorpayOrder.currency,
        keyId,
      },
      "Payment order created"
    )
  );
});

const isValidSignature = (orderId, paymentId, signature) => {
  const expected = crypto.createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const received = String(signature || "");
  return (
    expected.length === received.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received))
  );
};

const verifyPayment = asyncHandler(async (req, res) => {
  assertPaymentsAvailable();
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, cartItems, shipping } = req.body;

  if (!razorpay_order_id) throw new ApiError(400, "razorpay_order_id is required");

  const { items, amount, breakdown } = await buildLineItems(cartItems);
  let paymentMethod = "razorpay";

  if (isRazorpayConfigured) {
    if (!razorpay_payment_id || !razorpay_signature) {
      throw new ApiError(400, "razorpay_payment_id and razorpay_signature are required");
    }
    if (!isValidSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      throw new ApiError(400, "Invalid payment signature");
    }
    const razorpayOrder = await razorpay.orders.fetch(razorpay_order_id);
    if (razorpayOrder.notes?.userId !== req.user._id.toString()) {
      throw new ApiError(403, "Payment order does not belong to this user");
    }
    if (razorpayOrder.amount !== amount) {
      throw new ApiError(400, "Cart does not match the paid amount");
    }
  } else {
    if (!razorpay_order_id.startsWith("demo_")) {
      throw new ApiError(400, "Only demo orders can be verified while payments run in demo mode");
    }
    paymentMethod = "demo";
  }

  if (await Order.exists({ razorpayOrderId: razorpay_order_id })) {
    throw new ApiError(409, "This payment has already been processed");
  }

  await reserveStock(items);

  let order;
  try {
    order = await Order.create({
      userId: req.user._id.toString(),
      products: items,
      subtotal: breakdown.subtotal,
      shippingCharges: breakdown.shipping,
      tax: breakdown.tax,
      total: amount,
      currency: CURRENCY,
      shipping: {
        name: req.user.fullName,
        email: req.user.email,
        ...(shipping && typeof shipping === "object" && !Array.isArray(shipping) ? shipping : {}),
      },
      payment_status: "paid",
      paymentMethod,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id || undefined,
    });
  } catch (error) {
    await releaseStock(items);
    throw error;
  }

  return res.status(201).json(new ApiResponse(201, order, "Payment verified and order placed"));
});

export { createPaymentOrder, verifyPayment, isRazorpayConfigured };
