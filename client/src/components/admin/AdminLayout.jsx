import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  HiAnnotation,
  HiArrowSmRight,
  HiChartPie,
  HiExternalLink,
  HiMenu,
  HiOutlineUserGroup,
  HiUser,
  HiX,
} from "react-icons/hi";
import { FaMoon, FaSun } from "react-icons/fa";
import { MdOutlineProductionQuantityLimits, MdPayment } from "react-icons/md";
import { IoIosAddCircleOutline } from "react-icons/io";
import { RiMoneyDollarCircleLine } from "react-icons/ri";
import { signOut } from "../../redux/user/userSlice";
import { toggleTheme } from "../../redux/theme/themeSlice";
import { apiFetch } from "../../utils/api";

const links = [
  { to: "/admin", label: "Dashboard", icon: HiChartPie, end: true },
  { to: "/admin/products", label: "Products", icon: MdOutlineProductionQuantityLimits },
  { to: "/add-product", label: "Add Product", icon: IoIosAddCircleOutline },
  { to: "/admin/orders", label: "Orders", icon: MdPayment },
  { to: "/admin/orders?view=transactions", label: "Transactions", icon: RiMoneyDollarCircleLine },
  { to: "/admin/users", label: "Users", icon: HiOutlineUserGroup },
  { to: "/admin/comments", label: "Comments", icon: HiAnnotation },
];

const linkBase =
  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";
const linkIdle = "text-gray-400 hover:bg-white/5 hover:text-white";
const linkActive =
  "bg-white/10 text-white before:absolute before:inset-y-1.5 before:left-0 before:w-1 before:rounded-full before:bg-accent";

const Brand = ({ onClick }) => (
  <Link to="/admin" onClick={onClick} className="font-display text-2xl font-extrabold tracking-tight text-white">
    Think<em className="font-medium">Fashion</em>
  </Link>
);

const SidebarNav = ({ onNavigate, onSignOut, user }) => {
  const location = useLocation();
  const isTransactions = new URLSearchParams(location.search).get("view") === "transactions";

  const isActive = (link) => {
    if (link.to.includes("?view=transactions")) {
      return location.pathname === "/admin/orders" && isTransactions;
    }
    if (link.to === "/admin/orders") return location.pathname === "/admin/orders" && !isTransactions;
    if (link.to === "/admin/products") {
      return location.pathname === "/admin/products" || location.pathname.startsWith("/product/edit/");
    }
    return link.end ? location.pathname === link.to : location.pathname.startsWith(link.to);
  };

  return (
    <div className="flex h-full flex-col bg-ink text-white dark:bg-black">
      <div className="border-b border-white/10 px-5 py-6">
        <Brand onClick={onNavigate} />
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-orange-300">Admin studio</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-gray-500">Manage</p>
        {links.map((link) => {
          const active = isActive(link);
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`${linkBase} ${active ? linkActive : linkIdle}`}
            >
              <link.icon
                className={`h-5 w-5 shrink-0 ${active ? "text-orange-400" : "text-gray-500 group-hover:text-gray-300"}`}
              />
              {link.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-white/10 px-3 py-4">
        <Link to="/" onClick={onNavigate} className={`${linkBase} ${linkIdle}`}>
          <HiExternalLink className="h-5 w-5 text-gray-500" />
          View store
        </Link>
        <Link to="/dashboard?tab=profile" onClick={onNavigate} className={`${linkBase} ${linkIdle}`}>
          <HiUser className="h-5 w-5 text-gray-500" />
          My Profile
        </Link>
        <button type="button" onClick={onSignOut} className={`${linkBase} ${linkIdle} w-full`}>
          <HiArrowSmRight className="h-5 w-5 text-gray-500" />
          Sign Out
        </button>
        {user && (
          <div className="mt-3 flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold uppercase">
              {(user.username || user.email || "A").charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.username || "Admin"}</p>
              <p className="truncate text-xs text-gray-400">{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ThemeButton = () => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state) => state.theme);
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      onClick={() => dispatch(toggleTheme())}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
    >
      {theme === "light" ? <FaSun /> : <FaMoon />}
    </button>
  );
};

const AdminLayout = ({ children }) => {
  const [open, setOpen] = useState(false);
  const { currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleSignOut = async () => {
    await apiFetch("/api/users/logout", { method: "POST" }).catch(() => null);
    dispatch(signOut());
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-cream/60 text-ink dark:bg-gray-950 dark:text-gray-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarNav user={currentUser} onSignOut={handleSignOut} />
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 lg:hidden dark:border-gray-800 dark:bg-gray-900">
        <button
          type="button"
          aria-label="Open admin menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <HiMenu className="h-6 w-6" />
        </button>
        <Link to="/admin" className="font-display text-xl font-extrabold tracking-tight">
          Think<em className="font-medium">Fashion</em>
          <span className="ml-2 align-middle font-sans text-[10px] font-semibold uppercase tracking-[0.25em] text-accent dark:text-orange-300">
            Admin
          </span>
        </Link>
        <ThemeButton />
      </header>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] shadow-2xl">
              <button
                type="button"
                aria-label="Close admin menu"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-5 z-10 rounded-full p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <HiX className="h-5 w-5" />
              </button>
              <SidebarNav user={currentUser} onSignOut={handleSignOut} onNavigate={() => setOpen(false)} />
            </aside>
          </div>,
          document.body
        )}

      <div className="lg:ml-64">
        <div className="sticky top-0 z-20 hidden items-center justify-end gap-3 border-b border-gray-200 bg-white/80 px-8 py-3 backdrop-blur lg:flex dark:border-gray-800 dark:bg-gray-950/80">
          <Link to="/" className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-500 hover:text-ink dark:text-gray-400 dark:hover:text-white">
            View store
          </Link>
          <ThemeButton />
        </div>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
