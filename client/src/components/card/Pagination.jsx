import React from "react";

const Pagination = ({ currentPage, totalPages, onChange }) => {
  if (totalPages <= 1) return null;
  const btn = "min-h-[40px] min-w-[40px] rounded-md px-3 text-sm font-medium disabled:opacity-40";

  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button type="button" className={`${btn} bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200`} disabled={currentPage === 1} onClick={() => onChange(currentPage - 1)}>
        Prev
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          type="button"
          aria-current={currentPage === page ? "page" : undefined}
          className={`${btn} ${
            currentPage === page ? "bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-900" : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
          }`}
          onClick={() => onChange(page)}
        >
          {page}
        </button>
      ))}
      <button type="button" className={`${btn} bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200`} disabled={currentPage === totalPages} onClick={() => onChange(currentPage + 1)}>
        Next
      </button>
    </nav>
  );
};

export default Pagination;
