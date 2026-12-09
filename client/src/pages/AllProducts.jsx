import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HiAdjustments, HiX } from "react-icons/hi";
import ProductGrid from "../components/card/ProductGrid";
import Pagination from "../components/card/Pagination";
import useProducts from "../hooks/useProducts";

const PER_PAGE = 12;

const categoryOptions = [
  "Shirt",
  "Half Sleeve T-shirt",
  "Full Sleeve T-shirt",
  "Polo T-shirt",
  "Hoodie",
  "Panjabi",
  "Jacket",
  "Sports Trouser",
  "Skirts",
  "T-Shirt",
  "Comfy Trouser",
  "Gown",
  "Maggie",
  "Trouser",
];

const AllProducts = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarData, setSidebarData] = useState({ searchTerm: "", sort: "desc", category: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const urlParams = new URLSearchParams(location.search);
  const searchTerm = urlParams.get("searchTerm") || "";
  const sort = urlParams.get("sort") || "desc";
  const category = urlParams.get("category") || urlParams.get("categoryName") || "";

  useEffect(() => {
    setSidebarData({ searchTerm, sort, category });
    setCurrentPage(1);
  }, [searchTerm, sort, category]);

  const query = new URLSearchParams();
  if (searchTerm) query.set("searchTerm", searchTerm);
  if (sort) query.set("sort", sort);
  if (category) query.set("category", category);
  const { products, loading, error } = useProducts(`/api/product/search?${query.toString()}`);

  const totalPages = Math.ceil(products.length / PER_PAGE);
  const pageProducts = products.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setSidebarData((prev) => ({ ...prev, [id]: value }));
  };

  const buildParams = ({ searchTerm: term, sort: sortValue, category: categoryValue }) => {
    const params = new URLSearchParams();
    if (term.trim()) params.set("searchTerm", term.trim());
    if (sortValue) params.set("sort", sortValue);
    if (categoryValue) params.set("category", categoryValue);
    return params.toString();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFiltersOpen(false);
    navigate(`/search?${buildParams(sidebarData)}`);
  };

  const handleSortChange = (e) => {
    navigate(`/search?${buildParams({ searchTerm, sort: e.target.value, category })}`);
  };

  const handleReset = () => {
    setSidebarData({ searchTerm: "", sort: "desc", category: "" });
    setFiltersOpen(false);
    navigate("/search");
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (!filtersOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setFiltersOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [filtersOpen]);

  const heading = searchTerm ? `Results for "${searchTerm}"` : category || "All products";
  const activeFilters = [searchTerm, category].filter(Boolean).length;
  const fieldLabel = "mb-3 block text-xs font-semibold uppercase tracking-[0.16em] text-ink dark:text-gray-100";
  const fieldInput =
    "block h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-ink placeholder:text-gray-400 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:border-white dark:focus:ring-white";

  return (
    <div className="min-h-screen bg-white pb-20 pt-[9rem] dark:bg-gray-950 md:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="border-b border-gray-200 pb-6 dark:border-gray-800">
          <p className="eyebrow">{searchTerm ? "Search" : "Shop"}</p>
          <h1 className="mt-2 font-display text-3xl font-bold capitalize text-ink dark:text-white sm:text-4xl">{heading}</h1>
        </div>

        <div className="sticky top-[121px] z-30 -mx-4 flex items-center justify-between gap-3 border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-gray-800 dark:bg-gray-950/95 sm:-mx-6 sm:px-6 md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-5 md:backdrop-blur-none md:dark:bg-transparent">
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-300 px-4 text-sm font-semibold text-ink dark:border-gray-700 dark:text-white md:hidden"
            aria-expanded={filtersOpen}
            aria-controls="search-filters"
            onClick={() => setFiltersOpen(true)}
          >
            <HiAdjustments className="text-base" />
            Filters
            {activeFilters > 0 && (
              <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-ink px-1 text-[11px] text-white dark:bg-white dark:text-ink">
                {activeFilters}
              </span>
            )}
          </button>
          <p className="hidden text-sm text-gray-500 dark:text-gray-400 md:block" aria-live="polite">
            {loading ? "Loading products..." : `${products.length} ${products.length === 1 ? "product" : "products"}`}
          </p>
          <label className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="hidden sm:inline">Sort by</span>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={handleSortChange}
              className="h-10 rounded-full border border-gray-300 bg-white py-0 pl-4 pr-9 text-sm font-semibold text-ink focus:border-ink focus:ring-1 focus:ring-ink dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
          </label>
        </div>

        <p className="pt-4 text-sm text-gray-500 dark:text-gray-400 md:hidden">
          {loading ? "Loading products..." : `${products.length} ${products.length === 1 ? "product" : "products"}`}
        </p>

        <div className="mt-4 md:grid md:grid-cols-[15rem_1fr] md:gap-10 lg:grid-cols-[16rem_1fr]">
          <div
            className={`${filtersOpen ? "fixed" : "hidden"} inset-0 z-[60] bg-black/50 md:hidden`}
            onClick={() => setFiltersOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="search-filters"
            className={`${
              filtersOpen ? "fixed" : "hidden"
            } inset-y-0 left-0 z-[61] flex w-[85vw] max-w-sm flex-col bg-white shadow-2xl dark:bg-gray-950 md:sticky md:top-24 md:z-auto md:flex md:h-fit md:w-auto md:max-w-none md:bg-transparent md:shadow-none md:dark:bg-transparent`}
            role={filtersOpen ? "dialog" : undefined}
            aria-modal={filtersOpen ? "true" : undefined}
            aria-label="Filters"
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800 md:hidden">
              <span className="font-display text-xl font-bold text-ink dark:text-white">Filters</span>
              <button
                type="button"
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
                onClick={() => setFiltersOpen(false)}
              >
                <HiX className="text-xl" />
              </button>
            </div>
            <form className="flex flex-1 flex-col gap-7 overflow-y-auto p-5 md:overflow-visible md:p-0" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="searchTerm" className={fieldLabel}>
                  Search
                </label>
                <input
                  id="searchTerm"
                  type="search"
                  placeholder="Search products..."
                  value={sidebarData.searchTerm}
                  onChange={handleChange}
                  className={fieldInput}
                />
              </div>
              <div>
                <label htmlFor="sort" className={fieldLabel}>
                  Sort
                </label>
                <select id="sort" onChange={handleChange} value={sidebarData.sort} className={fieldInput}>
                  <option value="desc">Newest first</option>
                  <option value="asc">Oldest first</option>
                </select>
              </div>
              <fieldset>
                <legend className={fieldLabel}>Category</legend>
                <div className="flex flex-wrap gap-2">
                  {["", ...categoryOptions].map((option) => {
                    const active = sidebarData.category === option;
                    return (
                      <button
                        key={option || "all"}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSidebarData((prev) => ({ ...prev, category: option }))}
                        className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
                            : "border-gray-300 text-gray-700 hover:border-ink dark:border-gray-700 dark:text-gray-300 dark:hover:border-gray-400"
                        }`}
                      >
                        {option || "All"}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              <div className="mt-auto flex gap-3 border-t border-gray-200 pt-5 dark:border-gray-800 md:mt-0 md:flex-col md:border-0 md:pt-0">
                <button type="submit" className="tf-btn flex-1">
                  Apply filters
                </button>
                <button type="button" onClick={handleReset} className="tf-btn-outline flex-1 text-ink dark:text-white">
                  Reset
                </button>
              </div>
            </form>
          </aside>

          <section className="min-w-0">
            <ProductGrid
              products={pageProducts}
              loading={loading}
              error={error}
              emptyText="No products match your filters. Try a different search or category."
              className="md:grid-cols-2 lg:grid-cols-3"
            />
            <Pagination currentPage={currentPage} totalPages={totalPages} onChange={handlePageChange} />
          </section>
        </div>
      </div>
    </div>
  );
};

export default AllProducts;
