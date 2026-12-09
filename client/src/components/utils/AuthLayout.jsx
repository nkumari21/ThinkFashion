import React from "react";
import { Link } from "react-router-dom";

export const authInputClass =
  "block h-12 w-full rounded-lg border border-gray-300 bg-white px-4 text-base text-ink placeholder:text-gray-400 transition focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-white dark:focus:ring-white";

export const authLabelClass = "mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-gray-700 dark:text-gray-300";

export const AuthDivider = ({ label = "or" }) => (
  <div className="my-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
    <span className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
    {label}
    <span className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
  </div>
);

export const AuthAlert = ({ tone = "error", children }) => (
  <p
    role={tone === "error" ? "alert" : "status"}
    className={`rounded-lg border px-4 py-3 text-sm ${
      tone === "error"
        ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        : "border-green-200 bg-green-50 text-green-700 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-300"
    }`}
  >
    {children}
  </p>
);

const AuthLayout = ({ image, eyebrow, title, subtitle, quote, children }) => (
  <div className="bg-white pt-[121px] dark:bg-gray-950 md:pt-16">
    <div className="relative h-36 overflow-hidden bg-ink sm:h-44 lg:hidden">
      <img src={image} alt="" className="h-full w-full object-cover object-[50%_30%]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <p className="absolute bottom-4 left-5 font-display text-2xl font-bold text-white">
        Think<em className="font-medium">Fashion</em>
      </p>
    </div>

    <div className="lg:grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
          <Link to="/" className="font-display text-3xl font-extrabold text-white">
            Think<em className="font-medium">Fashion</em>
          </Link>
          {quote && (
            <p className="mt-4 max-w-md font-display text-2xl leading-snug text-white/90 xl:text-3xl">{quote}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <div className="w-full max-w-md">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink dark:text-white sm:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  </div>
);

export default AuthLayout;
