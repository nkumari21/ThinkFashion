import React from "react";
import { Link } from "react-router-dom";
import { HiOutlineExclamationCircle, HiOutlineInbox } from "react-icons/hi";

export const PageHeader = ({ title, subtitle, action, eyebrow = "Admin" }) => (
  <div className="mb-6 flex flex-col gap-4 border-b border-gray-200 pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between dark:border-gray-800">
    <div className="min-w-0">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl dark:text-white">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
    </div>
    {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
  </div>
);

export const Panel = ({ children, className = "" }) => (
  <div
    className={`overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 ${className}`}
  >
    {children}
  </div>
);

export const Spinner = ({ label = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500 dark:text-gray-400">
    <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-gray-200 border-t-accent dark:border-gray-700 dark:border-t-orange-400" />
    <span className="text-sm">{label}</span>
  </div>
);

export const EmptyState = ({ message, hint, icon: Icon = HiOutlineInbox, action }) => (
  <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream text-accent dark:bg-gray-800 dark:text-orange-300">
      <Icon className="h-7 w-7" />
    </span>
    <p className="font-display text-lg font-semibold text-ink dark:text-white">{message}</p>
    {hint && <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">{hint}</p>}
    {action}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center gap-3 py-16 text-center">
    <HiOutlineExclamationCircle className="h-10 w-10 text-red-500 dark:text-red-400" />
    <p className="max-w-md text-sm text-red-600 dark:text-red-400">{message}</p>
    {onRetry && (
      <button type="button" onClick={onRetry} className={buttonClass("secondary")}>
        Try again
      </button>
    )}
  </div>
);

export const AsyncContent = ({ loading, error, onRetry, isEmpty, emptyMessage, emptyHint, emptyAction, children }) => {
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (isEmpty) return <EmptyState message={emptyMessage} hint={emptyHint} action={emptyAction} />;
  return children;
};

const buttonVariants = {
  primary: "tf-btn",
  secondary: "tf-btn-outline border-gray-300 text-ink dark:border-gray-600 dark:text-gray-100",
  danger: "tf-btn bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:text-white dark:hover:bg-red-700",
  ghostDanger:
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold text-gray-700 transition hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800",
};

const buttonSizes = {
  sm: "!min-h-[34px] !px-4 py-1.5 text-[11px] !tracking-[0.12em]",
  md: "!min-h-[42px] !px-5 py-2 text-xs",
};

export const buttonClass = (variant = "primary", size = "md") =>
  `${buttonVariants[variant]} ${buttonSizes[size] || buttonSizes.md} disabled:cursor-not-allowed disabled:opacity-50`;

export const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-ink placeholder-gray-400 transition focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-orange-400 dark:focus:ring-orange-400/20";

const statTones = {
  accent: "bg-orange-50 text-accent ring-orange-100 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/20",
  teal: "bg-teal-50 text-teal-700 ring-teal-100 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-500/20",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-300 dark:ring-indigo-500/20",
  violet: "bg-violet-50 text-violet-700 ring-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/20",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20",
};

export const StatCard = ({ title, value, icon: Icon, tone = "accent", to, loading }) => {
  const body = (
    <div className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">{title}</p>
        {loading ? (
          <span className="mt-2 block h-8 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
        ) : (
          <p className="mt-1 truncate font-display text-3xl font-bold text-ink dark:text-white">{value}</p>
        )}
      </div>
      {Icon && (
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 ${statTones[tone] || statTones.accent}`}
        >
          <Icon className="h-6 w-6" />
        </span>
      )}
    </div>
  );
  return to ? (
    <Link to={to} className="block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
      {body}
    </Link>
  ) : (
    body
  );
};

export const ConfirmModal = ({ open, title, message, confirmLabel = "Delete", busy, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50" onClick={busy ? undefined : onCancel} />
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl dark:bg-gray-900">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-500/10">
          <HiOutlineExclamationCircle className="h-8 w-8 text-red-500" />
        </span>
        <h3 className="font-display text-xl font-semibold text-ink dark:text-white">{title}</h3>
        {message && <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{message}</p>}
        <div className="mt-6 flex flex-col-reverse justify-center gap-3 sm:flex-row">
          <button type="button" className={buttonClass("secondary")} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={buttonClass("danger")} onClick={onConfirm} disabled={busy}>
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const Pagination = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 text-sm dark:border-gray-800">
      <span className="text-gray-500 dark:text-gray-400">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          className={buttonClass("secondary", "sm")}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className={buttonClass("secondary", "sm")}
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export const DataTable = ({ columns, rows, rowKey, renderCard }) => (
  <>
    <div className="hidden max-h-[70vh] overflow-auto md:block">
      <table className="min-w-full text-left text-sm">
        <thead className="sticky top-0 z-10 bg-gray-50 text-[11px] uppercase tracking-[0.14em] text-gray-500 shadow-[inset_0_-1px_0] shadow-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:shadow-gray-700">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={`whitespace-nowrap px-4 py-3 font-semibold ${col.className || ""}`}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-gray-700 dark:divide-gray-800 dark:text-gray-200">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="transition-colors odd:bg-white even:bg-gray-50/60 hover:bg-orange-50/60 dark:odd:bg-gray-900 dark:even:bg-gray-800/40 dark:hover:bg-gray-800"
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3 align-middle ${col.className || ""}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <ul className="divide-y divide-gray-100 md:hidden dark:divide-gray-800">
      {rows.map((row) => (
        <li key={rowKey(row)} className="p-4 text-sm text-gray-700 dark:text-gray-200">
          {renderCard(row)}
        </li>
      ))}
    </ul>
  </>
);

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300",
  shipped: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  delivered: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  paid: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  unpaid: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  danger: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export const LOW_STOCK_THRESHOLD = 5;

export const StockBadge = ({ stock }) => {
  const value = Number(stock);
  if (Number.isNaN(value) || value > LOW_STOCK_THRESHOLD) return null;
  return <Badge tone="danger">{value <= 0 ? "Out of stock" : "Low stock"}</Badge>;
};

export const Badge = ({ tone, children }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
      statusStyles[tone] || "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
    }`}
  >
    {children}
  </span>
);

export const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "-");

export const formatMoney = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount || 0);

export const orderAmount = (order) => formatMoney((order.total || 0) / 100, order.currency || "INR");
