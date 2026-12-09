import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const DELIVERY_STATUSES = ["pending", "shipped", "delivered", "cancelled"];

const withProductDetails = async (order) => {
  const products = await Promise.all(
    order.products.map(async (product) => {
      const item = product.toJSON();
      if (item.name && item.productImage) return item;

      const productDetails = await Product.findById(product.productId).select("name productImage");
      return {
        ...item,
        name: item.name || productDetails?.name || "Product unavailable",
        productImage: item.productImage || productDetails?.productImage || null,
      };
    })
  );

  return { ...order.toJSON(), products };
};

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, orders, "Orders fetched successfully"));
});

const updateDeliveryStatus = asyncHandler(async (req, res) => {
  const status = req.body?.status || "shipped";

  if (!DELIVERY_STATUSES.includes(status)) {
    throw new ApiError(400, `status must be one of: ${DELIVERY_STATUSES.join(", ")}`);
  }

  const order = await Order.findById(req.params.orderId);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  order.delivery_status = status;
  await order.save();

  return res
    .status(200)
    .json(new ApiResponse(200, order, `Delivery status updated to ${status}`));
});

const getClientOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id.toString() }).sort({ createdAt: -1 });

  const populatedOrders = await Promise.all(orders.map(withProductDetails));

  return res.status(200).json(new ApiResponse(200, populatedOrders, "Orders fetched successfully"));
});

const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.orderId);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  return res.status(200).json(new ApiResponse(200, { _id: order._id }, "Order deleted successfully"));
});

export {
  getAllOrders,
  updateDeliveryStatus,
  getClientOrders,
  deleteOrder
};
