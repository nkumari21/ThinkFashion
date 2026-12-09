import React, { useState } from "react";
import { useSelector } from "react-redux";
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
  buttonClass,
  formatDate,
} from "../../components/admin/AdminUI";
import { apiJson, assetUrl } from "../../utils/api";
import avatar from "../../assets/avatar.jpeg";
import Avatar from "../../components/utils/Avatar";

const PER_PAGE = 10;

export default function AdminUsers() {
  const { currentUser } = useSelector((state) => state.user);
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");
  const { data, loading, error, reload } = useAdminFetch(`/api/users/getUsers?page=${page}&perPage=${PER_PAGE}`);

  const users = data?.users || [];
  const totalPages = Math.max(1, Math.ceil((data?.totalUsers || 0) / PER_PAGE));

  const handleDelete = async () => {
    setDeleting(true);
    setActionError("");
    try {
      await apiJson(`/api/users/deleteUser/${toDelete._id}`, { method: "DELETE" });
      setToDelete(null);
      if (users.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      setActionError(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const canDelete = (user) => !user.isAdmin && user._id !== currentUser?._id;

  const deleteButton = (user) =>
    canDelete(user) ? (
      <button type="button" className={buttonClass("ghostDanger", "sm")} onClick={() => setToDelete(user)}>
        Delete
      </button>
    ) : null;

  const identity = (user) => (
    <div className="flex items-center gap-3">
      <Avatar src={user.avatar} name={user.fullName || user.username} className="h-9 w-9 text-sm" />
      <div className="min-w-0">
        <p className="truncate font-medium">{user.fullName || user.username}</p>
        <p className="truncate text-xs text-gray-500 dark:text-gray-400">@{user.username}</p>
      </div>
    </div>
  );

  const role = (user) => <Badge tone={user.isAdmin ? "shipped" : undefined}>{user.isAdmin ? "Admin" : "Customer"}</Badge>;

  const columns = [
    { key: "user", label: "User", render: identity },
    { key: "email", label: "Email", render: (u) => u.email },
    { key: "role", label: "Role", render: role },
    { key: "joined", label: "Joined", className: "whitespace-nowrap", render: (u) => formatDate(u.createdAt) },
    { key: "actions", label: "", render: deleteButton },
  ];

  return (
    <AdminLayout>
      <PageHeader eyebrow="Customers" title="Users" subtitle={data ? `${data.totalUsers} registered users` : undefined} />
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
          isEmpty={users.length === 0}
          emptyMessage="No users yet."
          emptyHint="New sign-ups will show up here."
        >
          <DataTable
            columns={columns}
            rows={users}
            rowKey={(u) => u._id}
            renderCard={(u) => (
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  {identity(u)}
                  {role(u)}
                </div>
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                  {u.email} · Joined {formatDate(u.createdAt)}
                </p>
                {deleteButton(u)}
              </div>
            )}
          />
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </AsyncContent>
      </Panel>
      <ConfirmModal
        open={Boolean(toDelete)}
        title="Delete user?"
        message={toDelete ? `${toDelete.email} will be permanently removed.` : ""}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </AdminLayout>
  );
}
