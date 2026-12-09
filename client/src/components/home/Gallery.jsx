import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useProducts from "../../hooks/useProducts";
import { assetUrl } from "../../utils/api";
import SectionHeading from "./SectionHeading";

const categories = ["All", "Jacket", "Hoodie", "Polo T-shirt", "Panjabi"];

const shuffleArray = (array) =>
  array
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);

const Gallery = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const path =
    selectedCategory === "All"
      ? "/api/product/all?perPage=24"
      : `/api/product/all?categoryName=${encodeURIComponent(selectedCategory)}`;
  const { products, loading } = useProducts(path);
  const images = useMemo(() => shuffleArray(products).slice(0, 6), [products]);

  return (
    <section className="w-full bg-white px-4 py-14 dark:bg-gray-950 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading center eyebrow="Lookbook" title="Styled by you" description="Tap a look to shop it." />
        <div className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                selectedCategory === cat
                  ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
                  : "border-gray-300 text-gray-700 hover:border-ink dark:border-gray-600 dark:text-gray-200 dark:hover:border-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-800" />
              ))
            : images.map((img) => (
                <Link
                  key={img._id}
                  to={`/product/${img._id}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800"
                >
                  <img
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    src={assetUrl(img.productImage)}
                    alt={img.name}
                    loading="lazy"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-sm font-medium capitalize text-white opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
                    {img.name.toLowerCase()}
                  </span>
                </Link>
              ))}
          {!loading && images.length === 0 && (
            <p className="col-span-full text-center text-gray-500">No products found.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
