import React from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/format";
import { assetUrl } from "../../utils/api";

const OrderItems = ({ products = [] }) => (
  <ul className="divide-y divide-gray-200 dark:divide-gray-800">
    {products.map((item, index) => {
      const id = item.productId?._id || item.productId || item._id;
      const name = item.name || item.productId?.name || "Product";
      const image = item.productImage || item.image || item.productId?.productImage;
      const price = item.price ?? item.productId?.price;
      return (
        <li key={`${id}-${index}`} className="flex items-center gap-4 py-4">
          {image && (
            <img src={assetUrl(image)} alt={name} className="aspect-[3/4] w-14 shrink-0 rounded-lg bg-cream object-cover dark:bg-gray-800" />
          )}
          <div className="min-w-0 flex-1">
            {id ? (
              <Link to={`/product/${id}`} className="line-clamp-1 text-sm font-semibold capitalize text-ink hover:underline dark:text-gray-100">
                {name}
              </Link>
            ) : (
              <p className="line-clamp-1 text-sm font-semibold capitalize text-ink dark:text-gray-100">{name}</p>
            )}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Qty {item.quantity || 1}
              {item.size ? ` · Size ${item.size}` : ""}
              {item.color ? ` · ${item.color}` : ""}
            </p>
          </div>
          {price !== undefined && (
            <span className="shrink-0 text-sm font-semibold text-ink dark:text-gray-100">{formatPrice(price * (item.quantity || 1))}</span>
          )}
        </li>
      );
    })}
  </ul>
);

export default OrderItems;
