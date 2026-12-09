import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FaCheck } from "react-icons/fa";
import OrderItems from "../components/order/OrderItems";
import OrderStatusBadge from "../components/order/OrderStatusBadge";
import { formatPaise } from "../utils/format";

const CheckoutSuccess = () => {
  const order = useLocation().state?.order;

  return (
    <div className="min-h-screen bg-white px-4 pb-20 pt-[9rem] dark:bg-gray-950 sm:px-6 md:pt-28">
      <div className="mx-auto max-w-xl">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-950/30">
            <FaCheck className="text-2xl" />
          </span>
          <p className="eyebrow mt-6">Order confirmed</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">Thank you for your order</h1>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            Your order has been placed successfully. We will let you know as soon as it ships.
          </p>
        </div>

        {order && (
          <div className="mt-10 overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-900/60">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Order</p>
                <p className="font-mono text-sm font-semibold text-ink dark:text-gray-100">#{String(order._id || "").slice(-8).toUpperCase()}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={order.payment_status} />
                <OrderStatusBadge status={order.delivery_status} />
              </div>
            </div>
            <div className="px-5">
              <OrderItems products={order.products} />
            </div>
            <div className="space-y-2 border-t border-gray-200 px-5 py-4 dark:border-gray-800">
              {order.subtotal !== undefined && (
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Subtotal</span>
                  <span className="text-ink dark:text-gray-100">{formatPaise(order.subtotal)}</span>
                </div>
              )}
              {order.shippingCharges !== undefined && (
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Shipping</span>
                  <span className="text-ink dark:text-gray-100">{order.shippingCharges ? formatPaise(order.shippingCharges) : "Free"}</span>
                </div>
              )}
              {order.tax !== undefined && (
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>Tax (10%)</span>
                  <span className="text-ink dark:text-gray-100">{formatPaise(order.tax)}</span>
                </div>
              )}
              {order.total !== undefined && (
                <div className="flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-800">
                  <span className="font-semibold text-ink dark:text-white">Total paid</span>
                  <span className="text-xl font-semibold text-ink dark:text-white">{formatPaise(order.total)}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link to="/orders" className="tf-btn">
            View my orders
          </Link>
          <Link to="/" className="tf-btn-outline">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccess;
