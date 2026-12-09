import React from "react";
import ProductCard from "./ProductCard";
import Skeleton from "./Skeleton";

const ProductGrid = ({ products = [], loading, error, skeletonCount = 8, emptyText = "No products found.", className = "md:grid-cols-3 lg:grid-cols-4" }) => {
  const grid = `grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 ${className}`;

  if (loading) {
    return (
      <div className={grid}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <Skeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="py-10 text-center text-red-600 dark:text-red-400">{error}</p>;
  }

  if (products.length === 0) {
    return <p className="py-10 text-center text-gray-500 dark:text-gray-400">{emptyText}</p>;
  }

  return (
    <div className={grid}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
