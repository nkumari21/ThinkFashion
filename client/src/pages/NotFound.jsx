import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="flex min-h-[80vh] items-center justify-center bg-white px-4 pb-16 pt-[9rem] text-center dark:bg-gray-950 md:pt-28">
    <div className="max-w-lg">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 font-display text-[6rem] font-bold leading-none tracking-tight text-ink dark:text-white sm:text-[9rem]">
        4<em className="font-medium text-accent dark:text-orange-300">0</em>4
      </h1>
      <h2 className="mt-4 font-display text-2xl font-bold text-ink dark:text-white sm:text-3xl">This look is out of season</h2>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-gray-500 dark:text-gray-400">
        The page you are looking for does not exist or has moved. Let us take you somewhere more stylish.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/" className="tf-btn">
          Back to home
        </Link>
        <Link to="/search" className="tf-btn-outline">
          Shop all
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
