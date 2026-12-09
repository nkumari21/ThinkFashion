import React from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/format";
import { assetUrl } from "../../utils/api";

const ImageCard = ({ product }) => (
  <Link
    to={`/product/${product._id}`}
    className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800"
  >
    <img
      src={assetUrl(product.productImage)}
      alt={product.name}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
      {product.category?.type && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-300">{product.category.type}</p>
      )}
      <h3 className="mt-1 font-display text-2xl font-bold capitalize leading-tight text-white">{product.name.toLowerCase()}</h3>
      <p className="mt-1 text-base font-semibold text-white">{formatPrice(product.price)}</p>
      {product.description && <p className="mt-2 line-clamp-2 text-sm text-gray-200">{product.description}</p>}
    </div>
  </Link>
);

export default ImageCard;
