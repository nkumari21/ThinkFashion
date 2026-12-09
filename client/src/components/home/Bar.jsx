import React, { useState } from "react";
import { Link } from "react-router-dom";
import ProductGrid from "../card/ProductGrid";
import SectionHeading from "./SectionHeading";
import useProducts from "../../hooks/useProducts";

const tabs = [
  { label: "Men", value: "Men" },
  { label: "Women", value: "Women" },
  { label: "Kids", value: "Kids" },
];

const pill =
  "inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent";

const Bar = () => {
  const [selectedCategory, setSelectedCategory] = useState("Men");
  const { products, loading, error } = useProducts(
    `/api/product/all?categoryName=${encodeURIComponent(selectedCategory)}&perPage=8`
  );

  return (
    <section className="w-full bg-cream px-4 py-14 dark:bg-gray-900 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Bestsellers" title="Shop the edit" description="The pieces everyone is reaching for right now." />
        <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none sm:mx-0 sm:px-0">
          {tabs.map((tab) => {
            const active = selectedCategory === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                className={`${pill} ${
                  active
                    ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
                    : "border-gray-300 bg-transparent text-gray-700 hover:border-ink dark:border-gray-600 dark:text-gray-200 dark:hover:border-white"
                }`}
                onClick={() => setSelectedCategory(tab.value)}
              >
                {tab.label}
              </button>
            );
          })}
          <Link
            className={`${pill} border-gray-300 text-gray-700 hover:border-ink dark:border-gray-600 dark:text-gray-200 dark:hover:border-white`}
            to="/search"
          >
            All
          </Link>
        </div>
        <div className="mt-8">
          <ProductGrid products={products} loading={loading} error={error} />
        </div>
        <div className="mt-10 text-center">
          <Link to={`/products/${selectedCategory}`} className="tf-btn-outline">
            View all {selectedCategory.toLowerCase()}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Bar;
