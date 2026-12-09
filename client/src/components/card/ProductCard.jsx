import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { addToCart } from "../../redux/cart/cartSlice";
import { toggleWishlist } from "../../redux/wishlist/wishlistSlice";
import { formatPrice } from "../../utils/format";
import { assetUrl } from "../../utils/api";

const ProductCard = ({ product }) => {
  const productId = product._id;
  const dispatch = useDispatch();
  const isProductInCart = useSelector((state) =>
    state.cart.cartItems.some((item) => item._id === productId)
  );
  const isWishlisted = useSelector((state) =>
    (state.wishlist?.items || []).some((item) => item._id === productId)
  );
  const outOfStock = product.stock !== undefined && Number(product.stock) <= 0;

  const addToCartHandler = () => {
    if (isProductInCart || outOfStock) return;
    const { _id, name, price, productImage, stock } = product;
    dispatch(addToCart({ _id, name, price, productImage, stock, quantity: 1 }));
  };

  const label = outOfStock ? "Sold out" : isProductInCart ? "In cart" : "Add to cart";

  return (
    <div className="group flex h-full flex-col">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
        <Link to={`/product/${productId}`} className="block h-full w-full">
          <img
            src={assetUrl(product.productImage)}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105 ${
              outOfStock ? "opacity-60 grayscale" : ""
            }`}
          />
        </Link>
        {outOfStock && (
          <span className="absolute left-2 top-2 rounded-full bg-ink/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
            Sold out
          </span>
        )}
        <button
          type="button"
          onClick={() => dispatch(toggleWishlist(product))}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[15px] shadow-md transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-gray-900/90 sm:right-3 sm:top-3 ${
            isWishlisted ? "text-accent dark:text-orange-300" : "text-ink dark:text-white"
          }`}
        >
          {isWishlisted ? <FaHeart aria-hidden="true" /> : <FaRegHeart aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={addToCartHandler}
          disabled={isProductInCart || outOfStock}
          aria-label={`${label}: ${product.name}`}
          className={`absolute bottom-2 right-2 flex h-10 min-w-[40px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-semibold shadow-md transition sm:bottom-3 sm:right-3 ${
            isProductInCart
              ? "bg-ink text-white dark:bg-white dark:text-ink"
              : "bg-white/95 text-ink hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-70 dark:bg-gray-900/90 dark:text-white dark:hover:bg-white dark:hover:text-ink"
          }`}
        >
          {isProductInCart ? (
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          )}
          <span className="hidden sm:inline">{label}</span>
        </button>
      </div>
      <div className="flex flex-1 flex-col pt-3">
        {product.category?.name && (
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
            {product.category.name}
          </p>
        )}
        <Link to={`/product/${productId}`} className="mt-1">
          <h3 className="line-clamp-2 text-sm font-medium capitalize leading-snug text-gray-900 hover:underline dark:text-gray-50 sm:text-[15px]">
            {product.name.toLowerCase()}
          </h3>
        </Link>
        <p className="mt-1.5 text-base font-semibold text-ink dark:text-white">{formatPrice(product.price)}</p>
      </div>
    </div>
  );
};

export default ProductCard;
