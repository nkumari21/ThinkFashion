import React from "react";

const styles = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-400/20",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-400/20",
  shipped: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-400/20",
  dispatched: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-400/20",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-400/20",
  processing: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-400/20",
  failed: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-400/20",
  cancelled: "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-400/20",
};

const dots = {
  paid: "bg-emerald-500",
  delivered: "bg-emerald-500",
  shipped: "bg-sky-500",
  dispatched: "bg-sky-500",
  pending: "bg-amber-500",
  processing: "bg-amber-500",
  failed: "bg-red-500",
  cancelled: "bg-red-500",
};

const OrderStatusBadge = ({ status, label }) => {
  if (!status) return null;
  const key = String(status).toLowerCase();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${
        styles[key] || "bg-gray-50 text-gray-700 ring-gray-500/20 dark:bg-gray-800 dark:text-gray-200 dark:ring-gray-400/20"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[key] || "bg-gray-400"}`} aria-hidden="true" />
      {label ? <span className="font-normal opacity-70">{label}:</span> : null}
      {key}
    </span>
  );
};

export default OrderStatusBadge;
