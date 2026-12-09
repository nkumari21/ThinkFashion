import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { HiOutlineChartBar, HiX } from "react-icons/hi";
import { MdPayment } from "react-icons/md";
import { RiMoneyDollarCircleLine } from "react-icons/ri";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminFetch from "../../components/admin/useAdminFetch";
import {
  AsyncContent,
  Badge,
  ConfirmModal,
  DataTable,
  PageHeader,
  Pagination,
  Panel,
  StatCard,
  buttonClass,
  formatDate,
  formatMoney,
  inputClass,
  orderAmount,
} from "../../components/admin/AdminUI";
import { apiJson, assetUrl } from "../../utils/api";

const PER_PAGE = 10;

const STATUS_OPTIONS = [
  { value: "pending", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const statusLabel = (value) => STATUS_OPTIONS.find((s) => s.value === value)?.label || value;

const itemCount = (order) => (order.products || []).reduce((sum, p) => sum + (p.quantity || 0), 0);

const csvCell = (value) => {
  const raw = value == null ? "" : String(value);
  const text = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const exportOrdersCsv = (orders, filename) => {
  const header = ["Date", "Order ID", "Customer", "Email", "Items", "Total (INR)", "Payment method", "Payment status", "Delivery status"];
  const rows = orders.map((o) => [
    o.createdAt ? new Date(o.createdAt).toISOString().slice(0, 10) : "",
    o._id,
    o.shipping?.name || "",
    o.shipping?.email || "",
    itemCount(o),
    ((o.total || 0) / 100).toFixed(2),
    o.paymentMethod || "",
    o.payment_status || "",
    statusLabel(o.delivery_status) || "",
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

const formatAddress = (address) =>
  address ? [address.line1, address.line2, address.city, address.state, address.postal_code, address.country].filter(Boolean).join(", ") : "";

const OrderDetail = ({ order, onClose }) => {
  const [items, setItems] = useState(order.products || []);

  useEffect(() => {
    const missing = (order.products || []).filter((p) => !p.name && p.productId);
    if (!missing.length) return;
    Promise.all(
      (order.products || []).map(async (p) => {
        if (p.name) return p;
        try {
          const res = await apiJson(`/api/product/${p.productId}`);
          return { ...p, name: res.data?.name, productImage: res.data?.productImage, price: res.data?.price };
        } catch {
          return p;
        }
      })
    ).then(setItems);
  }, [order]);

  const shipping = order.shipping || {};

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-xl bg-white p-6 shadow-xl sm:rounded-xl dark:bg-gray-800">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Order details</h2>
            <p className="break-all text-xs text-gray-500 dark:text-gray-400">{order._id}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <HiX className="h-5 w-5" />
          </button>
        </div>

        <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 dark:divide-gray-700 dark:border-gray-700">
          {items.map((item, index) => (
            <li key={`${item.productId}-${index}`} className="flex items-center gap-3 p-3 text-sm">
              {item.productImage ? (
                <img src={assetUrl(item.productImage)} alt="" className="h-12 w-12 rounded-md object-cover" />
              ) : (
                <span className="h-12 w-12 rounded-md bg-gray-200 dark:bg-gray-700" />
              )}
              <div className="min-w-0 flex-1">
                {item.productId ? (
                  <Link to={`/product/${item.productId}`} className="font-medium hover:underline">
                    {item.name || "Product"}
                  </Link>
                ) : (
                  <span className="font-medium">{item.name || "Product"}</span>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {[item.size && `Size ${item.size}`, item.color].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span className="shrink-0 text-gray-600 dark:text-gray-300">
                {item.quantity} x {item.price != null ? formatMoney(item.price, order.currency) : "-"}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase text-gray-500 dark:text-gray-400">Customer</dt>
            <dd>{shipping.name || "-"}</dd>
            <dd className="text-gray-500 dark:text-gray-400">{shipping.email}</dd>
            {shipping.phone && <dd className="text-gray-500 dark:text-gray-400">{shipping.phone}</dd>}
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500 dark:text-gray-400">Shipping address</dt>
            <dd>{formatAddress(shipping.address) || "-"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500 dark:text-gray-400">Payment</dt>
            <dd className="flex items-center gap-2">
              <Badge tone={order.payment_status}>{order.payment_status}</Badge>
              <span className="text-gray-500 dark:text-gray-400">{order.paymentMethod}</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase text-gray-500 dark:text-gray-400">Total</dt>
            <dd className="text-base font-semibold">{orderAmount(order)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
};

export default function AdminOrders() {
  const [searchParams] = useSearchParams();
  const isTransactions = searchParams.get("view") === "transactions";
  const { data, setData, loading, error, reload } = useAdminFetch("/api/order/getAllOrders");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [detail, setDetail] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [isTransactions, statusFilter]);

  const orders = useMemo(() => data?.data || [], [data]);
  const filtered = useMemo(
    () => (statusFilter === "all" || isTransactions ? orders : orders.filter((o) => o.delivery_status === statusFilter)),
    [orders, statusFilter, isTransactions]
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const paidOrders = orders.filter((o) => o.payment_status === "paid");
  const revenue = paidOrders.reduce((sum, o) => sum + (o.total || 0), 0) / 100;

  const replaceOrder = (updated) =>
    setData((prev) => ({ ...prev, data: (prev?.data || []).map((o) => (o._id === updated._id ? updated : o)) }));

  const changeStatus = async (order, status) => {
    setUpdatingId(order._id);
    setActionError("");
    try {
      const res = await apiJson(`/api/order/updateDelivery/${order._id}`, {
        method: "PATCH",
        body: { status },
      });
      replaceOrder(res.data || { ...order, delivery_status: status });
    } catch (err) {
      setActionError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setActionError("");
    try {
      await apiJson(`/api/order/deleteOrder/${toDelete._id}`, { method: "DELETE" });
      setData((prev) => ({ ...prev, data: (prev?.data || []).filter((o) => o._id !== toDelete._id) }));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setToDelete(null);
      setDeleting(false);
    }
  };

  const customer = (o) => (
    <div className="min-w-0">
      <p className="truncate font-medium">{o.shipping?.name || "Customer"}</p>
      <p className="truncate text-xs text-gray-500 dark:text-gray-400">{o.shipping?.email}</p>
    </div>
  );

  const statusSelect = (o) => (
    <select
      aria-label="Delivery status"
      value={o.delivery_status}
      disabled={updatingId === o._id}
      onChange={(e) => changeStatus(o, e.target.value)}
      className={`${inputClass} w-36 py-1.5`}
    >
      {STATUS_OPTIONS.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );

  const orderActions = (o) => (
    <div className="flex gap-2">
      <button type="button" className={buttonClass("secondary", "sm")} onClick={() => setDetail(o)}>
        View
      </button>
      <button type="button" className={buttonClass("ghostDanger", "sm")} onClick={() => setToDelete(o)}>
        Delete
      </button>
    </div>
  );

  const orderColumns = [
    { key: "date", label: "Date", className: "whitespace-nowrap", render: (o) => formatDate(o.createdAt) },
    { key: "customer", label: "Customer", render: customer },
    { key: "items", label: "Items", render: itemCount },
    { key: "total", label: "Total", className: "whitespace-nowrap", render: orderAmount },
    { key: "status", label: "Status", render: statusSelect },
    { key: "actions", label: "", render: orderActions },
  ];

  const transactionColumns = [
    { key: "date", label: "Date", className: "whitespace-nowrap", render: (o) => formatDate(o.createdAt) },
    {
      key: "reference",
      label: "Reference",
      render: (o) => (
        <span className="break-all font-mono text-xs">{o.razorpayPaymentId || o.razorpayOrderId || o._id}</span>
      ),
    },
    { key: "customer", label: "Customer", render: customer },
    { key: "method", label: "Method", render: (o) => <span className="capitalize">{o.paymentMethod || "-"}</span> },
    { key: "payment", label: "Payment", render: (o) => <Badge tone={o.payment_status}>{o.payment_status}</Badge> },
    { key: "amount", label: "Amount", className: "whitespace-nowrap font-medium", render: orderAmount },
  ];

  return (
    <AdminLayout>
      <PageHeader
        eyebrow="Sales"
        title={isTransactions ? "Transactions" : "Orders"}
        subtitle={isTransactions ? "Payments received from customers" : "Track and fulfil customer orders"}
        action={
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {!isTransactions && (
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`${inputClass} sm:w-44`}
              >
                <option value="all">All statuses</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              className={`${buttonClass("secondary")} whitespace-nowrap`}
              disabled={loading || filtered.length === 0}
              onClick={() =>
                exportOrdersCsv(filtered, `${isTransactions ? "transactions" : "orders"}-${new Date().toISOString().slice(0, 10)}.csv`)
              }
            >
              Export CSV
            </button>
          </div>
        }
      />

      {isTransactions && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard title="Revenue" value={formatMoney(revenue)} icon={RiMoneyDollarCircleLine} tone="green" loading={loading} />
          <StatCard title="Paid orders" value={paidOrders.length} icon={MdPayment} tone="accent" loading={loading} />
          <StatCard
            title="Average order"
            icon={HiOutlineChartBar}
            tone="indigo"
            value={formatMoney(paidOrders.length ? revenue / paidOrders.length : 0)}
            loading={loading}
          />
        </div>
      )}

      {actionError && (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {actionError}
        </p>
      )}

      <Panel>
        <AsyncContent
          loading={loading}
          error={error}
          onRetry={reload}
          isEmpty={filtered.length === 0}
          emptyMessage={isTransactions ? "No transactions yet." : "No orders found."}
          emptyHint={isTransactions ? "Paid orders will appear here." : "Try another status filter, or check back once customers check out."}
        >
          <DataTable
            columns={isTransactions ? transactionColumns : orderColumns}
            rows={pageRows}
            rowKey={(o) => o._id}
            renderCard={(o) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  {customer(o)}
                  <span className="shrink-0 font-semibold">{orderAmount(o)}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDate(o.createdAt)} · {itemCount(o)} items ·{" "}
                  {isTransactions ? o.paymentMethod : statusLabel(o.delivery_status)}
                </p>
                {isTransactions ? (
                  <Badge tone={o.payment_status}>{o.payment_status}</Badge>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {statusSelect(o)}
                    {orderActions(o)}
                  </div>
                )}
              </div>
            )}
          />
          <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
        </AsyncContent>
      </Panel>

      {detail && <OrderDetail order={detail} onClose={() => setDetail(null)} />}
      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete order?"
        message="The order record will be permanently removed."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </AdminLayout>
  );
}
