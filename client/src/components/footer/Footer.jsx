import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa";

const sections = [
  {
    title: "Shop",
    links: [
      { label: "Men", to: "/products/Men" },
      { label: "Women", to: "/products/Women" },
      { label: "Kids", to: "/products/Kids" },
      { label: "New arrivals", to: "/search" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "My orders", to: "/orders" },
      { label: "Shipping & returns", to: "/orders" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Contact", href: "mailto:support@thinkfashion.com" },
    ],
  },
];

const socials = [
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "YouTube", href: "https://youtube.com", icon: FaYoutube },
];

const headingClass = "mb-5 text-[11px] font-semibold uppercase tracking-[0.3em] text-orange-300";
const linkClass = "text-sm text-gray-400 transition-colors hover:text-white focus:outline-none focus-visible:text-white";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-ink pb-24 font-sans text-white md:pb-0 dark:bg-black">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-14 sm:px-10 lg:px-16 lg:pt-20">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <Link to="/" className="font-display text-3xl font-extrabold tracking-tight">
              Think<em className="font-medium">Fashion</em>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-400">
              Considered everyday clothing for men, women and kids. Made to be worn often and kept for years.
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-gray-300 transition hover:border-accent hover:bg-accent hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {sections.map((section) => (
            <nav key={section.title} aria-label={section.title} className="md:col-span-2">
              <h2 className={headingClass}>{section.title}</h2>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a href={link.href} className={linkClass}>
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.to} className={linkClass}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="col-span-2 md:col-span-4">
            <h2 className={headingClass}>Newsletter</h2>
            <p className="font-display text-xl font-semibold leading-snug">
              10% off your <em className="font-medium">first order</em>
            </p>
            <p className="mt-2 text-sm text-gray-400">New drops and private sales. No spam, ever.</p>
            <form onSubmit={handleSubscribe} className="mt-5 flex items-center rounded-full border border-white/20 bg-white/5 p-1 focus-within:border-white/60">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 border-0 bg-transparent px-4 text-base text-white placeholder-gray-500 focus:outline-none focus:ring-0 sm:text-sm"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </form>
            {subscribed && <p className="mt-2 text-xs text-orange-300">Thanks! Check your inbox for your code.</p>}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} <span className="font-semibold text-gray-300">ThinkFashion</span>. All rights reserved.
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <span className="uppercase tracking-[0.2em] text-gray-600">We accept</span>
            <span className="text-gray-300">UPI &middot; Cards &middot; Netbanking</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
