import React, { useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAdminFetch from "../../components/admin/useAdminFetch";
import {
  AsyncContent,
  ConfirmModal,
  DataTable,
  PageHeader,
  Pagination,
  Panel,
  StockBadge,
  buttonClass,
  formatDate,
  formatMoney,
} from "../../components/admin/AdminUI";
import { apiJson, assetUrl } from "../../utils/api";

const PER_PAGE = 10;

const AdminProduct = () => {
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const { data, loading, error, reload } = useAdminFetch(`/api/product/all?page=${page}&perPage=${PER_PAGE}`);

  const products = data?.products || [];
  const totalPages = Math.max(1, Math.ceil((data?.totalProducts || 0) / PER_PAGE));

  const handleDelete = async () => {
    setDeleting(true);
    setActionError("");
    try {
      await apiJson(`/api/product/delete/${toDelete._id}`, { method: "DELETE" });
      setToDelete(null);
      if (products.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      setActionError(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const actions = (product) => (
    <div className="flex gap-2">
      <Link to={`/product/edit/${product._id}`} className={buttonClass("secondary", "sm")}>
        Edit
      </Link>
      <button type="button" className={buttonClass("ghostDanger", "sm")} onClick={() => setToDelete(product)}>
        Delete
      </button>
    </div>
  );

  const thumb = (product) => (
    <Link to={`/product/${product._id}`} className="shrink-0">
      <img src={assetUrl(product.productImage)} alt={product.name} className="h-12 w-12 rounded-md object-cover" />
    </Link>
  );

  const columns = [
    { key: "image", label: "Image", render: thumb },
    {
      key: "name",
      label: "Name",
      render: (p) => (
        <Link to={`/product/${p._id}`} className="font-medium hover:underline">
          {p.name}
        </Link>
      ),
    },
    { key: "category", label: "Category", render: (p) => `${p.category?.type || "-"} / ${p.category?.name || "-"}` },
    { key: "price", label: "Price", render: (p) => formatMoney(p.price) },
    {
      key: "stock",
      label: "Stock",
      className: "whitespace-nowrap",
      render: (p) => (
        <span className="flex items-center gap-2">
          {p.stock}
          <StockBadge stock={p.stock} />
        </span>
      ),
    },
    { key: "updated", label: "Updated", className: "whitespace-nowrap", render: (p) => formatDate(p.updatedAt) },
    { key: "actions", label: "", render: actions },
  ];

  return (
    <AdminLayout>
      <PageHeader
        eyebrow="Catalog"
        title="Products"
        subtitle={data ? `${data.totalProducts} products` : undefined}
        action={
          <Link to="/add-product" className={buttonClass("primary")}>
            Add product
          </Link>
        }
      />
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
          isEmpty={products.length === 0}
          emptyMessage="No products yet."
          emptyHint="Add your first product to start selling."
          emptyAction={
            <Link to="/add-product" className={buttonClass("primary")}>
              Add product
            </Link>
          }
        >
          <DataTable
            columns={columns}
            rows={products}
            rowKey={(p) => p._id}
            renderCard={(p) => (
              <div className="flex gap-3">
                {thumb(p)}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {p.category?.type} / {p.category?.name}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    {formatMoney(p.price)} · Stock {p.stock}
                    <StockBadge stock={p.stock} />
                  </p>
                  <div className="mt-3">{actions(p)}</div>
                </div>
              </div>
            )}
          />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </AsyncContent>
      </Panel>
      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete product?"
        message={toDelete ? `"${toDelete.name}" will be permanently removed.` : ""}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </AdminLayout>
  );
};

export default AdminProduct;
