import React from "react";
import { useDispatch, useSelector } from "react-redux";
import ProductCard from "../card/ProductCard";
import SectionHeading from "./SectionHeading";
import { clearRecentlyViewed } from "../../redux/recentlyViewed/recentlyViewedSlice";

const RecentlyViewed = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.recentlyViewed?.items || []);

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Recently viewed"
      className="w-full border-t border-gray-200 bg-white px-4 py-14 dark:border-gray-800 dark:bg-gray-950 sm:px-6 lg:py-16"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between gap-4">
          <SectionHeading eyebrow="Pick up where you left off" title="Recently viewed" />
          <button
            type="button"
            onClick={() => dispatch(clearRecentlyViewed())}
            className="shrink-0 text-sm font-semibold underline underline-offset-4 hover:text-accent"
          >
            Clear
          </button>
        </div>
        <ul
          className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 sm:-mx-6 sm:gap-5 sm:px-6"
        >
          {items.map((product) => (
            <li key={product._id} className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18%]">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default RecentlyViewed;
