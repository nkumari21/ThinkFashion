import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FaRegHeart } from "react-icons/fa";
import ProductCard from "../components/card/ProductCard";
import { addToCart } from "../redux/cart/cartSlice";
import { clearWishlist, removeFromWishlist } from "../redux/wishlist/wishlistSlice";

const isSoldOut = (product) => product.stock !== undefined && Number(product.stock) <= 0;

const Wishlist = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.wishlist?.items || []);
  const cartIds = useSelector((state) => state.cart.cartItems.map((item) => item._id));

  const moveToCart = (product) => {
    if (isSoldOut(product)) return;
    if (!cartIds.includes(product._id)) {
      const { _id, name, price, productImage, stock } = product;
      dispatch(addToCart({ _id, name, price, productImage, stock, quantity: 1 }));
    }
    dispatch(removeFromWishlist(product._id));
  };

  const movable = items.filter((product) => !isSoldOut(product));

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-white px-4 pb-16 pt-32 text-center dark:bg-gray-900">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-2xl text-ink dark:bg-gray-800 dark:text-white">
          <FaRegHeart aria-hidden="true" />
        </span>
        <p className="eyebrow">Wishlist</p>
        <h1 className="section-title text-ink dark:text-white">Nothing saved yet</h1>
        <p className="max-w-sm text-sm text-gray-600 dark:text-gray-400">
          Tap the heart on any piece you love and it will wait for you here.
        </p>
        <Link to="/search" className="tf-btn mt-2">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white px-4 pb-16 pt-32 dark:bg-gray-900 sm:px-6 md:pt-28">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Saved for later</p>
            <h1 className="section-title mt-2 text-ink dark:text-white">Your wishlist</h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => movable.forEach(moveToCart)}
              disabled={movable.length === 0}
              className="tf-btn disabled:cursor-not-allowed disabled:opacity-60"
            >
              Move all to cart
            </button>
            <button
              type="button"
              onClick={() => dispatch(clearWishlist())}
              className="tf-btn-outline text-ink dark:text-white"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => {
            const soldOut = isSoldOut(product);
            return (
              <div key={product._id} className="flex flex-col">
                <ProductCard product={product} />
                <button
                  type="button"
                  onClick={() => moveToCart(product)}
                  disabled={soldOut}
                  className="mt-3 min-h-[44px] rounded-full border border-ink text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-ink"
                >
                  {soldOut ? "Sold out" : "Move to cart"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Wishlist;
