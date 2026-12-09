import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HiAnnotation, HiOutlineUserGroup } from "react-icons/hi";
import { FaShoppingBag } from "react-icons/fa";
import { MdPayment } from "react-icons/md";
import { RiMoneyDollarCircleLine } from "react-icons/ri";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  Badge,
  ErrorState,
  LOW_STOCK_THRESHOLD,
  PageHeader,
  Panel,
  StatCard,
  StockBadge,
  buttonClass,
  formatMoney,
  orderAmount,
} from "../../components/admin/AdminUI";
import { apiJson, assetUrl } from "../../utils/api";
import avatar from "../../assets/avatar.jpeg";
import Avatar from "../../components/utils/Avatar";

const initialStats = {
  users: [],
  totalUsers: 0,
  products: [],
  totalProducts: 0,
  totalComments: 0,
  orders: [],
  categories: {},
  lowStock: [],
};

const PanelHeader = ({ title, to }) => (
  <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
    <h2 className="font-display text-lg font-semibold">{title}</h2>
    {to && (
      <Link
        to={to}
        className="text-xs font-semibold uppercase tracking-[0.14em] text-accent hover:text-orange-800 dark:text-orange-300 dark:hover:text-orange-200"
      >
        See all
      </Link>
    )}
  </div>
);

const Admin = () => {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const [users, products, comments, orders, counts, inventory] = await Promise.allSettled([
      apiJson("/api/users/getUsers?perPage=5"),
      apiJson("/api/product/all?perPage=5"),
      apiJson("/api/comment/getAllComment?perPage=1"),
      apiJson("/api/order/getAllOrders"),
      apiJson("/api/product/count"),
      apiJson("/api/product/all?perPage=100"),
    ]);
    const value = (result) => (result.status === "fulfilled" ? result.value : null);
    setStats({
      users: value(users)?.users || [],
      totalUsers: value(users)?.totalUsers || 0,
      products: value(products)?.products || [],
      totalProducts: value(products)?.totalProducts || 0,
      totalComments: value(comments)?.totalComments || 0,
      orders: value(orders)?.data || [],
      categories: value(counts)?.counts || {},
      lowStock: (value(inventory)?.products || [])
        .filter((p) => Number(p.stock) <= LOW_STOCK_THRESHOLD)
        .sort((a, b) => Number(a.stock) - Number(b.stock)),
    });
    const failed = [users, products, comments, orders, counts, inventory].find((r) => r.status === "rejected");
    if (failed) setError(failed.reason?.message || "Some statistics could not be loaded");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const revenue = stats.orders.reduce((sum, order) => sum + (order.total || 0), 0) / 100;
  const recentOrders = [...stats.orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const cards = [
    { title: "Users", value: stats.totalUsers, icon: HiOutlineUserGroup, tone: "teal", to: "/admin/users" },
    { title: "Products", value: stats.totalProducts, icon: FaShoppingBag, tone: "indigo", to: "/admin/products" },
    { title: "Comments", value: stats.totalComments, icon: HiAnnotation, tone: "violet", to: "/admin/comments" },
    { title: "Orders", value: stats.orders.length, icon: MdPayment, tone: "accent", to: "/admin/orders" },
    {
      title: "Revenue",
      value: formatMoney(revenue),
      icon: RiMoneyDollarCircleLine,
      tone: "green",
      to: "/admin/orders?view=transactions",
    },
  ];

  return (
    <AdminLayout>
      <PageHeader eyebrow="Overview" title="Dashboard" subtitle="How the store is doing today" />

      {error && !loading && (
        <Panel className="mb-6">
          <ErrorState message={error} onRetry={load} />
        </Panel>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} loading={loading} />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeader title="Recent orders" to="/admin/orders" />
          {loading ? (
            <div className="m-5 h-32 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ) : recentOrders.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-gray-500 dark:text-gray-400">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentOrders.map((order) => (
                <li key={order._id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{order.shipping?.name || "Customer"}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">{order.shipping?.email}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Badge tone={order.delivery_status}>{order.delivery_status}</Badge>
                    <span className="font-medium">{orderAmount(order)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel className="lg:col-span-3">
          <PanelHeader title={`Low stock (${LOW_STOCK_THRESHOLD} or fewer)`} to="/admin/products" />
          {loading ? (
            <div className="m-5 h-16 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ) : stats.lowStock.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">All products are well stocked.</p>
          ) : (
            <ul className="grid grid-cols-1 divide-y divide-gray-100 dark:divide-gray-800 md:grid-cols-2 md:divide-y-0">
              {stats.lowStock.map((product) => (
                <li
                  key={product._id}
                  className="flex items-center gap-3 px-5 py-3 text-sm md:border-b md:border-gray-100 md:dark:border-gray-800"
                >
                  <img src={assetUrl(product.productImage)} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      {Number(product.stock) || 0} left
                      <StockBadge stock={product.stock} />
                    </p>
                  </div>
                  <Link to={`/product/edit/${product._id}`} className={`${buttonClass("secondary", "sm")} shrink-0`}>
                    Edit
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Products by category" />
          <div className="space-y-5 px-5 py-5">
            {["men", "women", "kids"].map((key) => (
              <div key={key}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="capitalize">{key}</span>
                  <span className="text-gray-500 dark:text-gray-400">{stats.categories[key] || 0}%</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-2 rounded-full bg-accent transition-all dark:bg-orange-400"
                    style={{ width: `${stats.categories[key] || 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Newest users" to="/admin/users" />
          {loading ? (
            <div className="m-5 h-32 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ) : stats.users.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-gray-500 dark:text-gray-400">No users yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {stats.users.map((user) => (
                <li key={user._id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <Avatar src={user.avatar} name={user.fullName || user.username} className="h-9 w-9 text-sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{user.username}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel className="lg:col-span-2">
          <PanelHeader title="Newest products" to="/admin/products" />
          {loading ? (
            <div className="m-5 h-32 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ) : stats.products.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-gray-500 dark:text-gray-400">No products yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {stats.products.map((product) => (
                <li key={product._id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <img src={assetUrl(product.productImage)} alt="" className="h-10 w-10 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                      {product.category?.type} / {product.category?.name}
                    </p>
                  </div>
                  <span className="shrink-0 font-medium">{formatMoney(product.price)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AdminLayout>
  );
};

export default Admin;
