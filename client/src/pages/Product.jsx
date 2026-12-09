import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Spinner } from "flowbite-react";
import { FaLock, FaMinus, FaPlus, FaShoppingBag, FaTruck, FaUndoAlt } from "react-icons/fa";
import { addToCart } from "../redux/cart/cartSlice";
import ProductGrid from "../components/card/ProductGrid";
import CommentSection from "../components/comment/CommentSection";
import { apiJson, assetUrl } from "../utils/api";
import { formatPrice } from "../utils/format";
import { colorClass, parseOptions } from "../utils/productOptions";
import useTrackRecentlyViewed from "../hooks/useTrackRecentlyViewed";

const Product = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  useTrackRecentlyViewed(product);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isProductInCart = useSelector((state) => state.cart.cartItems.some((item) => item._id === productId));

  useEffect(() => {
    let active = true;
    const fetchProductAndRelated = async () => {
      setLoading(true);
      setError(null);
      setNotice(null);
      setQuantity(1);
      try {
        const productData = await apiJson(`/api/product/${productId}`);
        if (!active) return;
        const current = productData.data;
        setProduct(current);
        const sizes = parseOptions(current?.size);
        const colors = parseOptions(current?.color);
        setSelectedSize(sizes.length === 1 ? sizes[0] : "");
        setSelectedColor(colors.length === 1 ? colors[0] : "");
        setLoading(false);

        if (current?.category?.name) {
          const relatedData = await apiJson(
            `/api/product/all?categoryName=${encodeURIComponent(current.category.name)}&perPage=9`
          );
          if (active) {
            setRelatedProducts((relatedData.products || []).filter((p) => p._id !== productId).slice(0, 8));
          }
        }
      } catch (err) {
        if (!active) return;
        setError(err.status === 404 || err.status === 400 ? "Product not found." : "Could not load this product.");
        setLoading(false);
      }
    };

    fetchProductAndRelated();
    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center py-32 dark:bg-gray-950">
        <Spinner aria-label="Loading product" size="xl" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 pt-32 text-center dark:bg-gray-950">
        <p className="font-display text-2xl font-bold text-ink dark:text-white">{error || "Product not found."}</p>
        <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">It may have sold out or been removed. Explore the rest of the collection instead.</p>
        <Link to="/search" className="tf-btn">
          Browse products
        </Link>
      </div>
    );
  }

  const sizes = parseOptions(product.size);
  const colors = parseOptions(product.color);
  const outOfStock = product.stock !== undefined && Number(product.stock) <= 0;
  const maxQty = product.stock !== undefined && Number(product.stock) > 0 ? Number(product.stock) : 10;

  const validateSelection = () => {
    if (sizes.length > 0 && !selectedSize) return "Please choose a size.";
    if (colors.length > 0 && !selectedColor) return "Please choose a color.";
    return null;
  };

  const addCurrentToCart = () => {
    const problem = validateSelection();
    if (problem) {
      setNotice({ type: "error", text: problem });
      return false;
    }
    if (!isProductInCart) {
      dispatch(
        addToCart({
          _id: product._id,
          name: product.name,
          price: product.price,
          productImage: product.productImage,
          stock: product.stock,
          size: selectedSize || undefined,
          color: selectedColor || undefined,
          quantity,
        })
      );
    }
    return true;
  };

  const addToCartHandler = () => {
    if (addCurrentToCart()) setNotice({ type: "success", text: "Added to cart." });
  };

  const buyNowHandler = () => {
    if (addCurrentToCart()) navigate("/shoppingList");
  };

  const optionButton = (active) =>
    `flex h-11 min-w-[52px] items-center justify-center rounded-lg border px-4 text-sm font-semibold uppercase tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
      active
        ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
        : "border-gray-300 text-gray-800 hover:border-ink dark:border-gray-700 dark:text-gray-200 dark:hover:border-gray-300"
    }`;

  const trustBadges = [
    { icon: FaTruck, title: "Free shipping", text: "On orders over ₹999" },
    { icon: FaUndoAlt, title: "Easy returns", text: "7-day hassle-free returns" },
    { icon: FaLock, title: "Secure payment", text: "100% protected checkout" },
  ];

  return (
    <div className="min-h-screen bg-white pb-28 pt-[121px] font-sans dark:bg-gray-950 md:pt-16 lg:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 overflow-hidden whitespace-nowrap py-4 text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400 sm:py-6">
          <Link to="/" className="hover:text-ink dark:hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          {product.category?.name ? (
            <Link to={`/search?category=${encodeURIComponent(product.category.name)}`} className="hover:text-ink dark:hover:text-white">
              {product.category.name}
            </Link>
          ) : (
            <Link to="/search" className="hover:text-ink dark:hover:text-white">
              Shop
            </Link>
          )}
          <span aria-hidden="true">/</span>
          <span className="truncate capitalize text-ink dark:text-gray-200">{product.name.toLowerCase()}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-2xl bg-cream dark:bg-gray-900">
              <img
                src={assetUrl(product.productImage)}
                alt={product.name}
                className="aspect-[3/4] w-full object-cover"
              />
              {outOfStock && (
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Sold out
                </span>
              )}
            </div>
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5">
            {product.category?.name && <p className="eyebrow">{product.category.name}</p>}
            <h1 className="mt-2 font-display text-3xl font-bold capitalize leading-tight text-ink dark:text-gray-50 sm:text-4xl">
              {product.name.toLowerCase()}
            </h1>
            <div className="mt-4 flex items-baseline gap-3">
              <p className="text-2xl font-semibold text-ink dark:text-gray-50 sm:text-3xl">{formatPrice(product.price)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">+ 10% tax at checkout</p>
            </div>

            <div className="mt-8 space-y-7 border-t border-gray-200 pt-7 dark:border-gray-800">
              {sizes.length > 0 && (
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-800 dark:text-gray-100">
                      Size
                      {selectedSize && <span className="ml-2 font-normal normal-case tracking-normal text-gray-500 dark:text-gray-400">{selectedSize}</span>}
                    </h2>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        aria-pressed={selectedSize === size}
                        className={optionButton(selectedSize === size)}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {colors.length > 0 && (
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-800 dark:text-gray-100">
                    Colour
                    {selectedColor && <span className="ml-2 font-normal capitalize tracking-normal text-gray-500 dark:text-gray-400">{selectedColor}</span>}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        title={color}
                        aria-label={color}
                        aria-pressed={selectedColor === color}
                        className={`flex h-11 items-center gap-2 rounded-full border py-1 pl-1 pr-4 text-sm capitalize transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          selectedColor === color
                            ? "border-ink text-ink dark:border-white dark:text-white"
                            : "border-gray-300 text-gray-700 hover:border-gray-500 dark:border-gray-700 dark:text-gray-300 dark:hover:border-gray-400"
                        }`}
                        onClick={() => setSelectedColor(color)}
                      >
                        <span className={`h-8 w-8 rounded-full border border-black/10 dark:border-white/20 ${colorClass(color)}`} />
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!isProductInCart && !outOfStock && (
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-800 dark:text-gray-100">Quantity</h2>
                  <div className="mt-3 inline-flex items-center rounded-full border border-gray-300 dark:border-gray-700">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent dark:hover:bg-gray-800"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      <FaMinus className="text-xs" />
                    </button>
                    <span className="w-10 text-center font-semibold tabular-nums" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent dark:hover:bg-gray-800"
                      disabled={quantity >= maxQty}
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    >
                      <FaPlus className="text-xs" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                className="tf-btn disabled:cursor-not-allowed disabled:opacity-50"
                onClick={addToCartHandler}
                disabled={isProductInCart || outOfStock}
              >
                <FaShoppingBag className="text-base" />
                {outOfStock ? "Out of stock" : isProductInCart ? "In your cart" : "Add to cart"}
              </button>
              <button
                type="button"
                className="tf-btn-outline disabled:cursor-not-allowed disabled:opacity-50"
                onClick={isProductInCart ? () => navigate("/shoppingList") : buyNowHandler}
                disabled={outOfStock}
              >
                {isProductInCart ? "Go to cart" : "Buy now"}
              </button>
            </div>

            {notice && (
              <p
                role={notice.type === "error" ? "alert" : "status"}
                className={`mt-4 rounded-lg border px-4 py-3 text-sm ${
                  notice.type === "error"
                    ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                    : "border-green-200 bg-green-50 text-green-700 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-300"
                }`}
              >
                {notice.text}
                {notice.type === "success" && (
                  <Link to="/shoppingList" className="ml-2 font-semibold underline underline-offset-2">
                    View cart
                  </Link>
                )}
              </p>
            )}

            <ul className="mt-8 grid grid-cols-1 gap-3 rounded-2xl bg-cream p-4 dark:bg-gray-900 sm:grid-cols-3 sm:gap-2 sm:p-5">
              {trustBadges.map((badge) => (
                <li key={badge.title} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink dark:bg-gray-800 dark:text-white">
                    <badge.icon className="text-sm" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink dark:text-gray-100">{badge.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{badge.text}</p>
                  </div>
                </li>
              ))}
            </ul>

            {product.description && (
              <details open className="group mt-8 border-y border-gray-200 dark:border-gray-800">
                <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-xs font-semibold uppercase tracking-[0.16em] text-ink dark:text-gray-100 [&::-webkit-details-marker]:hidden">
                  Product description
                  <FaPlus className="text-xs transition group-open:rotate-45" />
                </summary>
                <p className="pb-5 leading-relaxed text-gray-600 dark:text-gray-400">{product.description}</p>
              </details>
            )}
          </div>
        </div>

        <div className="mt-16 border-t border-gray-200 pt-12 dark:border-gray-800 sm:mt-20">
          <div className="max-w-3xl">
            <CommentSection productId={productId} />
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="mt-16 border-t border-gray-200 pt-12 dark:border-gray-800 sm:mt-20">
            <p className="eyebrow">Complete the look</p>
            <h2 className="mb-8 mt-2 font-display text-2xl font-bold text-ink dark:text-white sm:text-3xl">You may also like</h2>
            <ProductGrid products={relatedProducts} />
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-gray-950/95 sm:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs capitalize text-gray-500 dark:text-gray-400">{product.name.toLowerCase()}</p>
            <p className="text-lg font-semibold text-ink dark:text-white">{formatPrice(product.price)}</p>
          </div>
          {isProductInCart ? (
            <button type="button" className="tf-btn px-5" onClick={() => navigate("/shoppingList")}>
              Go to cart
            </button>
          ) : (
            <button
              type="button"
              className="tf-btn px-5 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={addToCartHandler}
              disabled={outOfStock}
            >
              <FaShoppingBag className="text-base" />
              {outOfStock ? "Sold out" : "Add to cart"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Product;
