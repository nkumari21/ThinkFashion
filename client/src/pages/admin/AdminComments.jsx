import React, { useEffect, useRef, useState } from "react";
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
  buttonClass,
  formatDate,
} from "../../components/admin/AdminUI";
import { apiJson } from "../../utils/api";

const PER_PAGE = 10;

const resolveNames = async (ids, pathFor, pick) => {
  const entries = await Promise.all(
    ids.map(async (id) => {
      try {
        const res = await apiJson(pathFor(id));
        return [id, pick(res.data)];
      } catch {
        return [id, null];
      }
    })
  );
  return Object.fromEntries(entries);
};

export default function AdminComments() {
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [users, setUsers] = useState({});
  const [products, setProducts] = useState({});
  const requested = useRef({ users: new Set(), products: new Set() });
  const { data, loading, error, reload } = useAdminFetch(
    `/api/comment/getAllComment?page=${page}&perPage=${PER_PAGE}`
  );

  const comments = data?.comments || [];
  const totalPages = Math.max(1, Math.ceil((data?.totalComments || 0) / PER_PAGE));

  useEffect(() => {
    if (!data?.comments?.length) return;
    const pending = (ids, seen) => {
      const fresh = [...new Set(ids)].filter((id) => id && !seen.has(id));
      fresh.forEach((id) => seen.add(id));
      return fresh;
    };
    const userIds = pending(data.comments.map((c) => c.userId), requested.current.users);
    const productIds = pending(data.comments.map((c) => c.productId), requested.current.products);
    if (userIds.length) {
      resolveNames(userIds, (id) => `/api/users/getUserById/${id}`, (u) => u?.username).then((map) =>
        setUsers((prev) => ({ ...prev, ...map }))
      );
    }
    if (productIds.length) {
      resolveNames(productIds, (id) => `/api/product/${id}`, (p) => p?.name).then((map) =>
        setProducts((prev) => ({ ...prev, ...map }))
      );
    }
  }, [data]);

  const handleDelete = async () => {
    setDeleting(true);
    setActionError("");
    try {
      await apiJson(`/api/comment/deleteComment/${toDelete._id}`, { method: "DELETE" });
      setToDelete(null);
      if (comments.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      setActionError(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const userLabel = (c) => (users[c.userId] === null ? "Deleted user" : users[c.userId] || "...");
  const productLink = (c) =>
    products[c.productId] === null ? (
      <span className="text-gray-400">Deleted product</span>
    ) : (
      <Link to={`/product/${c.productId}`} className="hover:underline">
        {products[c.productId] || "View product"}
      </Link>
    );

  const deleteButton = (c) => (
    <button type="button" className={buttonClass("ghostDanger", "sm")} onClick={() => setToDelete(c)}>
      Delete
    </button>
  );

  const columns = [
    { key: "content", label: "Comment", className: "max-w-md", render: (c) => <p className="line-clamp-3">{c.content}</p> },
    { key: "user", label: "User", render: userLabel },
    { key: "product", label: "Product", render: productLink },
    { key: "likes", label: "Likes", render: (c) => c.numberOfLikes || 0 },
    { key: "date", label: "Date", className: "whitespace-nowrap", render: (c) => formatDate(c.createdAt) },
    { key: "actions", label: "", render: deleteButton },
  ];

  return (
    <AdminLayout>
      <PageHeader eyebrow="Community" title="Comments" subtitle={data ? `${data.totalComments} comments` : undefined} />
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
          isEmpty={comments.length === 0}
          emptyMessage="No comments yet."
          emptyHint="Product reviews from customers will appear here."
        >
          <DataTable
            columns={columns}
            rows={comments}
            rowKey={(c) => c._id}
            renderCard={(c) => (
              <div className="space-y-2">
                <p>{c.content}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {userLabel(c)} on {productLink(c)} · {formatDate(c.createdAt)} · {c.numberOfLikes || 0} likes
                </p>
                {deleteButton(c)}
              </div>
            )}
          />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </AsyncContent>
      </Panel>
      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete comment?"
        message="This comment will be permanently removed."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </AdminLayout>
  );
}
