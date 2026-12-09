import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaUserCircle,
  FaShoppingCart,
  FaBars,
  FaTimes,
  FaPlus,
  FaMinus,
  FaMoon,
  FaSun,
  FaSearch,
  FaRegHeart,
  FaUser,
  FaBoxOpen,
  FaUserShield,
  FaSignOutAlt,
} from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { signOut } from "../../redux/user/userSlice";
import { resetCart } from "../../redux/cart/cartSlice";
import { toggleTheme } from "../../redux/theme/themeSlice";
import { apiFetch, assetUrl } from "../../utils/api";

const categories = [
  {
    label: "MEN",
    items: ["Half Sleeve T-shirt", "Full Sleeve T-shirt", "Shirt", "Polo T-shirt", "Hoodie", "Jacket", "Sports Trouser", "Panjabi"],
  },
  { label: "WOMEN", items: ["Skirts", "T-Shirt", "Comfy Trouser", "Gown"] },
  { label: "KIDS", items: ["Polo T-Shirt", "Half Sleeve T-Shirt", "Maggie", "Trouser"] },
];

const iconButton =
  "flex h-10 w-10 items-center justify-center rounded-full text-[17px] transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:hover:bg-gray-800";

const SearchForm = ({ value, onChange, onSubmit, className = "" }) => (
  <form onSubmit={onSubmit} className={`relative ${className}`} role="search">
    <input
      type="search"
      aria-label="Search products"
      className="block w-full rounded-full border-0 bg-gray-100 py-2.5 pl-10 pr-4 text-base text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-ink dark:bg-gray-800 dark:text-white dark:placeholder-gray-400 dark:focus:ring-white"
      placeholder="Search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
    <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
  </form>
);

const dropdownLink =
  "flex items-center gap-3 rounded-lg px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-ink dark:text-gray-200 dark:hover:bg-gray-800 dark:hover:text-white";
const dropdownIcon = "text-base text-gray-400";

const Header = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSideNavOpen, setIsSideNavOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const dropdownRef = useRef(null);

  const cartItems = useSelector((state) => state.cart.cartItems);
  const wishlistCount = useSelector((state) => state.wishlist?.items.length || 0);
  const { currentUser } = useSelector((state) => state.user);
  const { theme } = useSelector((state) => state.theme);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    setSearchTerm(urlParams.get("searchTerm") || "");
  }, [location.search]);

  useEffect(() => {
    setIsDropdownOpen(false);
    setIsSideNavOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isSideNavOpen ? "hidden" : "";
    if (!isSideNavOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setIsSideNavOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [isSideNavOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const term = searchTerm.trim();
    const urlParams = new URLSearchParams();
    if (term) urlParams.set("searchTerm", term);
    navigate(`/search?${urlParams.toString()}`);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await apiFetch("/api/users/logout", { method: "POST" }).catch(() => null);
    dispatch(signOut());
    dispatch(resetCart());
    setSigningOut(false);
    setIsDropdownOpen(false);
    setIsSideNavOpen(false);
    navigate("/");
  };

  const handleCategoryClick = (categoryName) => {
    setIsSideNavOpen(false);
    navigate(`/search?category=${encodeURIComponent(categoryName)}`);
  };


  return (
    <header className="fixed left-0 top-0 z-50 w-full border-b border-gray-200/70 bg-white/95 text-ink backdrop-blur dark:border-gray-800 dark:bg-gray-950/95 dark:text-white">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-5">
        <div className="flex items-center gap-8">
          <Link to="/" className="shrink-0 font-display text-2xl font-extrabold tracking-tight dark:text-gray-50">
            Think<em className="font-medium">Fashion</em>
          </Link>
          <ul className="hidden items-center gap-6 text-xs font-semibold uppercase tracking-[0.2em] lg:flex">
            {["Men", "Women", "Kids"].map((label) => (
              <li key={label}>
                <Link to={`/products/${label}`} className="py-2 transition hover:text-accent">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/search" className="py-2 transition hover:text-accent">
                Shop all
              </Link>
            </li>
          </ul>
        </div>

        <SearchForm
          value={searchTerm}
          onChange={setSearchTerm}
          onSubmit={handleSubmit}
          className="hidden w-full max-w-xs md:block lg:max-w-sm"
        />

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            aria-label="Toggle dark mode"
            className={iconButton}
            onClick={() => dispatch(toggleTheme())}
          >
            {theme === "light" ? <FaSun /> : <FaMoon />}
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={isDropdownOpen}
              className={iconButton}
              onClick={() => setIsDropdownOpen((open) => !open)}
            >
              {currentUser?.avatar ? (
                <img src={assetUrl(currentUser.avatar)} alt="" className="h-7 w-7 rounded-full object-cover" />
              ) : (
                <FaUserCircle />
              )}
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-2xl border border-gray-100 bg-white text-gray-900 shadow-2xl ring-1 ring-black/5 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-50">
                {currentUser ? (
                  <>
                    <div className="flex items-center gap-3 bg-cream px-5 py-4 dark:bg-gray-800">
                      {currentUser.avatar ? (
                        <img src={assetUrl(currentUser.avatar)} alt="" className="h-11 w-11 rounded-full object-cover ring-2 ring-white" />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink font-display text-lg font-bold uppercase text-white">
                          {(currentUser.fullName || currentUser.username || "?").charAt(0)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{currentUser.fullName || currentUser.username}</p>
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">{currentUser.email}</p>
                      </div>
                    </div>
                    <ul className="py-2">
                      <li>
                        <Link to="/dashboard?tab=profile" className={dropdownLink}>
                          <FaUser className={dropdownIcon} /> My profile
                        </Link>
                      </li>
                      <li>
                        <Link to="/orders" className={dropdownLink}>
                          <FaBoxOpen className={dropdownIcon} /> My orders
                        </Link>
                      </li>
                      <li>
                        <Link to="/wishlist" className={dropdownLink}>
                          <FaRegHeart className={dropdownIcon} /> Wishlist
                          {wishlistCount > 0 && (
                            <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-white">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
                      </li>
                      {currentUser.isAdmin && (
                        <li>
                          <Link to="/admin" className={dropdownLink}>
                            <FaUserShield className={dropdownIcon} /> Admin panel
                          </Link>
                        </li>
                      )}
                    </ul>
                    <div className="border-t border-gray-100 p-2 dark:border-gray-800">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-500/10"
                      >
                        <FaSignOutAlt className="text-base" /> {signingOut ? "Signing out..." : "Sign out"}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-cream px-5 pb-5 pt-5 dark:bg-gray-800">
                      <p className="font-display text-xl font-bold">Welcome to ThinkFashion</p>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        Sign in to track orders, save favourites and check out faster.
                      </p>
                      <div className="mt-4 grid gap-2">
                        <Link to="/login" className="tf-btn w-full justify-center">
                          Login
                        </Link>
                        <Link to="/signup" className="tf-btn-outline w-full justify-center">
                          Create account
                        </Link>
                      </div>
                    </div>
                    <div className="p-2">
                      <Link to="/admin/login" className={dropdownLink}>
                        <FaUserShield className={dropdownIcon} /> Admin login
                      </Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <Link
            to="/wishlist"
            aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ""}`}
            className={`${iconButton} relative hidden sm:flex`}
          >
            <FaRegHeart />
            {wishlistCount > 0 && (
              <span className="absolute right-0 top-0 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link to="/shoppingList" aria-label="Shopping cart" className={`${iconButton} relative`}>
            <FaShoppingCart />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={isSideNavOpen}
            className={iconButton}
            onClick={() => setIsSideNavOpen(true)}
          >
            <FaBars />
          </button>
        </div>
      </nav>

      <div className="px-3 pb-3 md:hidden">
        <SearchForm value={searchTerm} onChange={setSearchTerm} onSubmit={handleSubmit} />
      </div>

      {isSideNavOpen &&
        createPortal(
        <div
          className="fixed inset-0 z-[100] flex justify-end bg-black/50"
          onClick={() => setIsSideNavOpen(false)}
        >
          <aside
            className="flex h-full w-[85vw] max-w-xs flex-col overflow-y-auto bg-white text-gray-900 shadow-xl dark:bg-gray-900 dark:text-gray-50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b p-4 dark:border-gray-700">
              <span className="font-display text-xl font-bold">Categories</span>
              <button
                type="button"
                aria-label="Close menu"
                className={iconButton}
                onClick={() => setIsSideNavOpen(false)}
              >
                <FaTimes />
              </button>
            </div>
            <ul className="px-4">
              {categories.map(({ label, items }) => {
                const open = openCategory === label;
                return (
                  <li key={label} className="border-b py-1 dark:border-gray-700">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between py-3 text-left font-medium"
                      aria-expanded={open}
                      onClick={() => setOpenCategory(open ? null : label)}
                    >
                      {label}
                      {open ? <FaMinus className="text-sm" /> : <FaPlus className="text-sm" />}
                    </button>
                    {open && (
                      <ul className="mb-2">
                        {items.map((item) => (
                          <li key={item}>
                            <button
                              type="button"
                              onClick={() => handleCategoryClick(item)}
                              className="block w-full rounded px-4 py-2.5 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                            >
                              {item}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="px-4 pt-2">
              <Link
                to="/wishlist"
                className="flex items-center justify-between rounded-md px-3 py-3 font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <span className="flex items-center gap-3">
                  <FaRegHeart aria-hidden="true" />
                  Wishlist
                </span>
                {wishlistCount > 0 && (
                  <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            </div>
            <div className="mt-auto border-t p-4 dark:border-gray-700">
              {currentUser ? (
                <div className="flex flex-col gap-2">
                  <Link to="/dashboard?tab=profile" className="rounded-md px-3 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-800">
                    Profile
                  </Link>
                  <Link to="/orders" className="rounded-md px-3 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-800">
                    My Orders
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="rounded-md bg-gray-800 px-3 py-2.5 text-left text-white hover:bg-gray-700 disabled:opacity-60 dark:bg-gray-700"
                  >
                    {signingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="rounded-md bg-gray-800 px-3 py-2.5 text-center text-white dark:bg-gray-700">
                    Login
                  </Link>
                  <Link to="/signup" className="rounded-md border border-gray-800 px-3 py-2.5 text-center dark:border-gray-500">
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>,
          document.body
        )}
    </header>
  );
};

export default Header;
