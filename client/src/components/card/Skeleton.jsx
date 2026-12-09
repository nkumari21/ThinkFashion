import React from "react";

const Skeleton = () => {
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="aspect-[3/4] w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700"></div>
      <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700"></div>
      <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200 dark:bg-gray-700"></div>
    </div>
  );
};

export default Skeleton;
