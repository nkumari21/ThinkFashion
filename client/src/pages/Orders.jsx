import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Spinner } from "flowbite-react";
import { FaBoxOpen } from "react-icons/fa";
import OrderItems from "../components/order/OrderItems";
import OrderStatusBadge from "../components/order/OrderStatusBadge";
import { apiJson } from "../utils/api";
import { formatPaise } from "../utils/format";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await apiJson("/api/order/my");
        const list = Array.isArray(data) ? data : data?.data ?? data?.orders ?? [];
        if (active) setOrders(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) setError(err.message === "Failed to fetch" ? "Unable to reach the server." : err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-white px-4 pb-20 pt-[9rem] dark:bg-gray-950 sm:px-6 md:pt-28">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gray-200 pb-6 dark:border-gray-800">
          <div>
            <p className="eyebrow">Account</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">My orders</h1>
          </div>
          {!loading && !error && orders.length > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </p>
          )}
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <Spinner size="xl" aria-label="Loading orders" />
          </div>
        )}

        {!loading && error && (
          <p role="alert" className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="mt-8 rounded-2xl bg-cream px-6 py-14 text-center dark:bg-gray-900">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink dark:bg-gray-800 dark:text-white">
              <FaBoxOpen className="text-2xl" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-ink dark:text-white">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-gray-500 dark:text-gray-400">
              When you place an order it will show up here, along with its payment and delivery status.
            </p>
            <Link to="/search" className="tf-btn mt-6">
              Start shopping
            </Link>
          </div>
        )}

        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <article
              key={order._id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-4 dark:border-gray-800 dark:bg-gray-900/60 sm:px-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Order</p>
                  <p className="font-mono text-sm font-semibold text-ink dark:text-gray-100">
                    #{String(order._id).slice(-8).toUpperCase()}
                  </p>
                </div>
                {order.createdAt && (
                  <div className="text-right sm:text-left">
                    <p className="text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Placed</p>
                    <p className="text-sm font-medium text-ink dark:text-gray-100">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                )}
                <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                  <OrderStatusBadge status={order.payment_status} label="Payment" />
                  <OrderStatusBadge status={order.delivery_status} label="Delivery" />
                </div>
              </div>
              <div className="px-4 sm:px-6">
                <OrderItems products={order.products} />
              </div>
              <div className="flex items-center justify-between border-t border-gray-200 px-4 py-4 dark:border-gray-800 sm:px-6">
                <span className="text-sm text-gray-500 dark:text-gray-400">Order total</span>
                <span className="text-lg font-semibold text-ink dark:text-white">{formatPaise(order.total)}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;
