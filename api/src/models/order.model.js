import mongoose, { Schema } from "mongoose";

const orderSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    products: [
      {
        productId: {
          type: String,
        },
        name: String,
        productImage: String,
        price: Number,
        size: String,
        color: String,
        quantity: {
          type: Number,
          default: 1,
        },
      },
    ],
    subtotal: {
      type: Number,
      required: true,
    },
    shippingCharges: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    shipping: {
      type: Object,
      default: {},
    },
    delivery_status: {
      type: String,
      default: "pending",
    },
    payment_status: {
      type: String,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ["razorpay", "demo"],
      default: "razorpay",
    },
    razorpayOrderId: {
      type: String,
      unique: true,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
    },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
