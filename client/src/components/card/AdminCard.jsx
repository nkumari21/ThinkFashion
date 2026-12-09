import React from "react";
import { Link } from "react-router-dom";

const AdminCard = ({ title, value, icon: Icon, accent = "bg-gray-900", to, loading }) => {
  const body = (
    <div className="flex h-full items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{title}</p>
        {loading ? (
          <span className="mt-2 block h-7 w-16 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        ) : (
          <p className="mt-1 truncate text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
        )}
      </div>
      {Icon && (
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${accent}`}>
          <Icon className="h-5 w-5" />
        </span>
      )}
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
};

export default AdminCard;
