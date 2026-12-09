import React from "react";
import { Link } from "react-router-dom";

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const tiles = [
  { label: "Men", caption: "Sharp & street", to: "/products/Men", image: img("1520367445093-50dc08a59d9d") },
  { label: "Women", caption: "Romance & edge", to: "/products/Women", image: img("1581044777550-4cfa60707c03") },
  { label: "Kids", caption: "Play in colour", to: "/products/Kids", image: img("1519457431-44ccd64a579b") },
];

const CategoryTiles = () => (
  <section className="bg-white px-4 py-14 dark:bg-gray-950 sm:px-6 lg:py-20">
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Shop by category</p>
          <h2 className="section-title mt-2">Find your fit</h2>
        </div>
        <Link to="/search" className="text-sm font-semibold underline underline-offset-4 hover:text-accent">
          Browse everything
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        {tiles.map((tile, i) => (
          <Link
            key={tile.label}
            to={tile.to}
            className={`group relative block overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800 ${
              i === 0 ? "col-span-2 aspect-[4/3] md:col-span-1 md:aspect-[3/4]" : "aspect-[3/4]"
            }`}
          >
            <img
              src={tile.image}
              alt={`${tile.label} collection`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80">{tile.caption}</p>
              <p className="mt-1 flex items-center justify-between font-display text-2xl font-bold text-white sm:text-4xl">
                {tile.label}
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-base text-ink transition group-hover:translate-x-1 sm:h-11 sm:w-11">
                  &rarr;
                </span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default CategoryTiles;
