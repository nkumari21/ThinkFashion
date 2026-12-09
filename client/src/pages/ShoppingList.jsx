import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaArrowLeft, FaLock, FaShoppingBag, FaTruck, FaUndoAlt } from "react-icons/fa";
import ShoppingCard from "../components/card/ShoppingCard";
import PayButton from "../components/utils/PayButton";
import { calculatePrice } from "../redux/cart/cartSlice";
import { formatPrice } from "../utils/format";
import { FREE_SHIPPING_THRESHOLD } from "../utils/pricing";

const SummaryRow = ({ label, value, strong }) => (
  <div
    className={`flex items-center justify-between ${
      strong
        ? "border-t border-gray-200 pt-4 text-base font-semibold text-ink dark:border-gray-800 dark:text-white"
        : "text-sm text-gray-600 dark:text-gray-400"
    }`}
  >
    <span>{label}</span>
    <span className={strong ? "text-xl" : "text-ink dark:text-gray-100"}>{value}</span>
  </div>
);

const FREE_SHIPPING_AT = FREE_SHIPPING_THRESHOLD / 100;

const ShoppingList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems, subtotal, shippingCharges, tax, total } = useSelector((state) => state.cart);
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(calculatePrice());
  }, [cartItems, dispatch]);

  if (cartItems.length === 0) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-white px-4 pb-16 pt-[9rem] dark:bg-gray-950 md:pt-28">
        <div className="mx-auto max-w-md text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-cream text-ink dark:bg-gray-900 dark:text-white">
            <FaShoppingBag className="text-2xl" />
          </span>
          <p className="eyebrow mt-6">Your bag</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">Your cart is empty</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
            Looks like you have not added anything yet. Explore the latest arrivals and find something you love.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/search" className="tf-btn">
              Start shopping
            </Link>
            <Link to="/products/Women" className="tf-btn-outline">
              Shop women
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const itemCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const remainingForFree = Math.max(0, FREE_SHIPPING_AT - subtotal);
  const freeProgress = Math.min(100, (subtotal / FREE_SHIPPING_AT) * 100);

  return (
    <div className="min-h-screen bg-white px-4 pb-40 pt-[9rem] font-sans dark:bg-gray-950 sm:px-6 md:pt-28 lg:pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gray-200 pb-6 dark:border-gray-800">
          <div>
            <p className="eyebrow">Your bag</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">Shopping cart</h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <section className="lg:col-span-7 xl:col-span-8">
            <div className="mb-6 rounded-xl bg-cream px-4 py-4 text-sm text-ink dark:bg-gray-900 dark:text-gray-200">
              <p className="flex items-center gap-2">
                <FaTruck className="shrink-0" />
                {remainingForFree > 0 ? (
                  <span>
                    Add <strong>{formatPrice(remainingForFree)}</strong> more for free shipping.
                  </span>
                ) : (
                  <span>You have unlocked free shipping.</span>
                )}
              </p>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div className="h-full rounded-full bg-ink transition-all dark:bg-white" style={{ width: `${freeProgress}%` }} />
              </div>
            </div>
            <div className="divide-y divide-gray-200 border-b border-gray-200 dark:divide-gray-800 dark:border-gray-800 dark:text-white">
              {cartItems.map((product) => (
                <ShoppingCard key={product._id} product={product} />
              ))}
            </div>
            <Link
              to="/search"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink underline-offset-4 hover:underline dark:text-white"
            >
              <FaArrowLeft className="text-xs" />
              Continue shopping
            </Link>
          </section>

          <aside className="h-fit rounded-2xl border border-gray-200 bg-gray-50 p-5 text-ink dark:border-gray-800 dark:bg-gray-900 dark:text-white sm:p-6 lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4">
            <h2 className="font-display text-xl font-bold">Order summary</h2>
            <div className="mt-5 space-y-3">
              <SummaryRow label="Subtotal" value={formatPrice(subtotal)} />
              <SummaryRow label="Shipping" value={shippingCharges ? formatPrice(shippingCharges) : "Free"} />
              <SummaryRow label="Tax (10%)" value={formatPrice(tax)} />
              <SummaryRow label="Total" value={formatPrice(total)} strong />
            </div>

            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] dark:border-gray-800 dark:bg-gray-950 lg:static lg:z-auto lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:dark:bg-transparent">
              <div className="mb-2 flex items-center justify-between text-sm lg:hidden">
                <span className="text-gray-500 dark:text-gray-400">
                  Total ({itemCount} {itemCount === 1 ? "item" : "items"})
                </span>
                <span className="text-lg font-semibold text-ink dark:text-white">{formatPrice(total)}</span>
              </div>
              {currentUser ? (
                <PayButton cartItems={cartItems} className="" />
              ) : (
                <button
                  type="button"
                  className="tf-btn w-full"
                  onClick={() => navigate("/login", { state: { from: "/shoppingList" } })}
                >
                  Login to check out
                </button>
              )}
            </div>

            <ul className="mt-6 space-y-2 border-t border-gray-200 pt-5 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <li className="flex items-center gap-2">
                <FaTruck className="shrink-0" /> Free shipping on orders of ₹999 or more; otherwise ₹49.
              </li>
              <li className="flex items-center gap-2">
                <FaUndoAlt className="shrink-0" /> Easy 7-day returns and exchanges.
              </li>
              <li className="flex items-center gap-2">
                <FaLock className="shrink-0" /> Secure, encrypted payments.
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ShoppingList;
