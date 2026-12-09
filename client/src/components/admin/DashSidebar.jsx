import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { HiArrowSmRight, HiChartPie, HiUser } from "react-icons/hi";
import { MdPayment } from "react-icons/md";
import { signOut } from "../../redux/user/userSlice";
import { apiFetch } from "../../utils/api";

const itemBase =
  "flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-colors md:rounded-lg";
const itemIdle =
  "text-gray-600 hover:bg-gray-100 hover:text-ink dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white";
const itemActive = "bg-ink text-white dark:bg-white dark:text-ink";

const DashSidebar = ({ tab }) => {
  const { currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await apiFetch("/api/users/logout", { method: "POST" }).catch(() => null);
    dispatch(signOut());
    navigate("/login");
  };

  const items = currentUser?.isAdmin
    ? [
        { to: "/admin", label: "Admin panel", icon: HiChartPie, active: false },
        { to: "/dashboard?tab=profile", label: "Profile", icon: HiUser, active: tab === "profile" },
      ]
    : [
        { to: "/dashboard?tab=profile", label: "Profile", icon: HiUser, active: tab === "profile" },
        { to: "/dashboard?tab=orders", label: "Your Orders", icon: MdPayment, active: tab !== "profile" },
      ];

  return (
    <nav
      aria-label="Account"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:px-0 md:flex-col md:gap-1 md:rounded-2xl md:border md:border-gray-200 md:bg-gray-50 md:p-2 md:dark:border-gray-800 md:dark:bg-gray-900"
    >
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          aria-current={item.active ? "page" : undefined}
          className={`${itemBase} ${item.active ? itemActive : `${itemIdle} border border-gray-200 dark:border-gray-800 md:border-0`}`}
        >
          <item.icon className="h-5 w-5 shrink-0" />
          {item.label}
        </Link>
      ))}
      <button
        type="button"
        onClick={handleSignOut}
        className={`${itemBase} border border-gray-200 text-gray-600 hover:bg-red-50 hover:text-red-600 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-red-950/40 dark:hover:text-red-400 md:mt-1 md:border-0`}
      >
        <HiArrowSmRight className="h-5 w-5 shrink-0" />
        Sign Out
      </button>
    </nav>
  );
};

export default DashSidebar;
