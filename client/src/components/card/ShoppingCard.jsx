import React from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FaMinus, FaPlus, FaTrashAlt } from "react-icons/fa";
import { decrementQuantity, incrementQuantity, removeCartItem } from "../../redux/cart/cartSlice";
import { formatPrice } from "../../utils/format";
import { colorClass } from "../../utils/productOptions";
import { assetUrl } from "../../utils/api";

const qtyButton =
  "flex h-10 w-10 items-center justify-center text-[#333] hover:bg-gray-100 disabled:opacity-40 dark:text-gray-50 dark:hover:bg-gray-700";

const ShoppingCard = ({ product }) => {
  const dispatch = useDispatch();
  const quantity = product.quantity || 1;

  return (
    <div className="flex gap-4 py-5 sm:gap-6">
      <Link to={`/product/${product._id}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-md bg-gray-100 sm:h-40 sm:w-32">
        <img src={assetUrl(product.productImage)} className="h-full w-full object-cover" alt={product.name} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="min-w-0">
          <Link to={`/product/${product._id}`}>
            <h3 className="line-clamp-2 text-base font-bold text-[#333] dark:text-white sm:text-lg">{product.name}</h3>
          </Link>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">{formatPrice(product.price)} each</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
            {product.size && (
              <span>
                Size: <strong>{product.size}</strong>
              </span>
            )}
            {product.color && (
              <span className="flex items-center gap-1.5">
                Color:
                <span className={`inline-block h-4 w-4 rounded-full border border-gray-300 ${colorClass(product.color)}`} />
                <strong className="capitalize">{product.color}</strong>
              </span>
            )}
          </div>
          <button
            type="button"
            className="mt-3 flex items-center gap-2 py-1 text-sm font-semibold text-gray-500 hover:text-red-600 dark:text-gray-300"
            onClick={() => dispatch(removeCartItem(product._id))}
          >
            <FaTrashAlt /> Remove
          </button>
        </div>
        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-start">
          <div className="flex items-center rounded-md border border-gray-300 dark:border-gray-600">
            <button
              type="button"
              aria-label="Decrease quantity"
              className={qtyButton}
              disabled={quantity <= 1}
              onClick={() => dispatch(decrementQuantity({ productId: product._id }))}
            >
              <FaMinus className="text-xs" />
            </button>
            <span className="w-8 text-center font-semibold">{quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              className={qtyButton}
              onClick={() => dispatch(incrementQuantity({ productId: product._id }))}
            >
              <FaPlus className="text-xs" />
            </button>
          </div>
          <p className="text-lg font-bold text-[#333] dark:text-gray-50">{formatPrice(product.price * quantity)}</p>
        </div>
      </div>
    </div>
  );
};

export default ShoppingCard;
