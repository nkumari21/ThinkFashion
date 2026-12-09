import React from "react";
import { Link } from "react-router-dom";

const SectionHeading = ({ eyebrow, title, description, linkTo, linkLabel, center = false }) => (
  <div
    className={`flex flex-col gap-3 ${
      center ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"
    }`}
  >
    <div className="max-w-2xl">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="section-title mt-2">{title}</h2>
      {description && <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400 sm:text-base">{description}</p>}
    </div>
    {linkTo && (
      <Link to={linkTo} className="shrink-0 text-sm font-semibold underline underline-offset-4 hover:text-accent">
        {linkLabel}
      </Link>
    )}
  </div>
);

export default SectionHeading;
