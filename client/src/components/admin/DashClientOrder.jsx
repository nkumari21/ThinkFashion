import React from "react";
import { Link } from "react-router-dom";
import useAdminFetch from "./useAdminFetch";
import { FaBoxOpen } from "react-icons/fa";
import { AsyncContent, formatDate, formatMoney, orderAmount } from "./AdminUI";
import OrderStatusBadge from "../order/OrderStatusBadge";
import { assetUrl } from "../../utils/api";

const DashClientOrder = () => {
  const { data, loading, error, reload } = useAdminFetch("/api/order/getclientOrders");
  const orders = data?.data || [];

  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-ink dark:text-white">Your orders</h2>
        {!loading && !error && orders.length > 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </p>
        )}
      </div>
      <AsyncContent loading={loading} error={error} onRetry={reload} isEmpty={false}>
        {orders.length === 0 ? (
          <div className="rounded-2xl bg-cream px-6 py-14 text-center dark:bg-gray-900">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink dark:bg-gray-800 dark:text-white">
              <FaBoxOpen className="text-2xl" />
            </span>
            <h3 className="mt-5 font-display text-xl font-bold text-ink dark:text-white">No orders yet</h3>
            <p className="mx-auto mt-2 max-w-xs text-sm text-gray-500 dark:text-gray-400">You have not placed any orders yet.</p>
            <Link to="/search" className="tf-btn mt-6">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-4 dark:border-gray-800 dark:bg-gray-900/60 sm:px-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Placed</p>
                    <p className="text-sm font-medium text-ink dark:text-gray-100">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={order.payment_status} label="Payment" />
                    <OrderStatusBadge status={order.delivery_status} label="Delivery" />
                  </div>
                </div>
                <ul className="divide-y divide-gray-200 px-4 dark:divide-gray-800 sm:px-5">
                  {(order.products || []).map((item, index) => (
                    <li key={`${item.productId}-${index}`} className="flex items-center gap-4 py-4 text-sm">
                      {item.productImage && (
                        <img
                          src={assetUrl(item.productImage)}
                          alt=""
                          className="aspect-[3/4] w-14 shrink-0 rounded-lg bg-cream object-cover dark:bg-gray-800"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/product/${item.productId}`}
                          className="line-clamp-1 font-semibold capitalize text-ink hover:underline dark:text-gray-100"
                        >
                          {item.name || "Product"}
                        </Link>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {[item.size && `Size ${item.size}`, item.color, `Qty ${item.quantity}`].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      {item.price != null && (
                        <span className="shrink-0 font-semibold text-ink dark:text-gray-100">
                          {formatMoney(item.price * item.quantity, order.currency)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between border-t border-gray-200 px-4 py-4 dark:border-gray-800 sm:px-5">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Order total</span>
                  <span className="text-lg font-semibold text-ink dark:text-white">{orderAmount(order)}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </AsyncContent>
    </div>
  );
};

export default DashClientOrder;
