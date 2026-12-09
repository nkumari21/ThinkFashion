import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { HiAdjustments } from "react-icons/hi";
import ProductGrid from "../components/card/ProductGrid";
import Pagination from "../components/card/Pagination";
import useProducts from "../hooks/useProducts";

const PER_PAGE = 12;

const banner = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;

const banners = {
  men: banner("1520367445093-50dc08a59d9d"),
  women: banner("1509631179647-0177331693ae"),
  kids: banner("1519457431-44ccd64a579b"),
};

const CategoryProducts = () => {
  const { categoryName = "" } = useParams();
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryName]);

  const { products, totalProducts, loading, error } = useProducts(
    `/api/product/all?categoryName=${encodeURIComponent(categoryName)}&page=${currentPage}&perPage=${PER_PAGE}`
  );
  const totalPages = Math.ceil(totalProducts / PER_PAGE);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen w-full bg-white px-4 pb-20 pt-[8.5rem] dark:bg-gray-950 sm:px-6 md:pt-24">
      <div className="mx-auto max-w-7xl">
        <div className="relative flex h-52 items-end overflow-hidden rounded-2xl bg-ink sm:h-72 lg:h-80">
          <img
            src={banners[categoryName.toLowerCase()] || banner("1490481651871-ab68de25d43d")}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="relative p-5 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-300">Collection</p>
            <h1 className="mt-2 font-display text-4xl font-bold capitalize leading-none text-white sm:text-6xl">{categoryName}</h1>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-gray-200 py-5 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400" aria-live="polite">
            {loading ? "Loading styles..." : `${totalProducts} ${totalProducts === 1 ? "style" : "styles"}`}
          </p>
          <Link
            to="/search"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-300 px-4 text-sm font-semibold text-ink transition hover:border-ink dark:border-gray-700 dark:text-white dark:hover:border-gray-400"
          >
            <HiAdjustments className="text-base" />
            Filter &amp; sort
          </Link>
        </div>

        <div className="mt-8">
          <ProductGrid products={products} loading={loading} error={error} emptyText="No styles in this collection yet." />
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} onChange={handlePageChange} />
      </div>
    </div>
  );
};

export default CategoryProducts;
