import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
const wide = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2400&h=1350&q=85`;

const slides = [
  {
    image: img("1515886657613-9f3515b0c78f"),
    wideImage: wide("1483985988355-763728e1935b"),
    wideAlt: "Model in a burgundy coat carrying shopping bags",
    alt: "Model in a bold yellow tracksuit",
    position: "object-[60%_30%]",
    eyebrow: "Winter Edit 2026",
    title: ["Dress", "loud.", "Live bold."],
    text: "Statement layers and everyday icons. Up to 50% off this season.",
    cta: { label: "Shop the sale", to: "/search" },
  },
  {
    image: img("1509631179647-0177331693ae"),
    wideImage: wide("1469334031218-e382a71b716b"),
    wideAlt: "Model in sunglasses against a yellow wall",
    alt: "Model in striped wide-leg trousers against a teal wall",
    position: "object-[50%_35%]",
    eyebrow: "Women",
    title: ["Own", "every", "room."],
    text: "Wide-leg tailoring, slinky gowns and pieces that make an entrance.",
    cta: { label: "Shop women", to: "/products/Women" },
  },
  {
    image: img("1520367445093-50dc08a59d9d"),
    wideImage: wide("1507679799987-c73779587ccf"),
    wideAlt: "Man buttoning a navy suit jacket",
    alt: "Man in a sharp blazer and shorts posing against an orange door",
    position: "object-[50%_30%]",
    eyebrow: "Men",
    title: ["Sharp", "meets", "street."],
    text: "Jackets, polos and panjabis cut for confidence.",
    cta: { label: "Shop men", to: "/products/Men" },
  },
  {
    image: img("1539109136881-3be0616acf4b"),
    wideImage: wide("1502716119720-b23a93e5fe1b"),
    wideAlt: "Model in a red polka-dot dress walking through a field",
    alt: "Model in a pale blue coat in a city square",
    position: "object-[50%_40%]",
    eyebrow: "Dresses",
    title: ["Made", "to", "twirl."],
    text: "Bold prints and flowing silhouettes for every occasion.",
    cta: { label: "Shop dresses", to: "/products/Women" },
  },
  {
    image: img("1550614000-4895a10e1bfd"),
    wideImage: wide("1496747611176-843222e1e57c"),
    wideAlt: "Model in a floral wrap dress by the sea",
    alt: "Two models in sequinned red outfits",
    position: "object-[50%_30%]",
    eyebrow: "Premium",
    title: ["Effortless", "everyday", "elegance."],
    text: "Flowing dresses, satin and gowns from our premium line.",
    cta: { label: "Explore premium", to: "/products/Women" },
  },
];

const INTERVAL = 5000;

const headingClass =
  "mt-4 max-w-xl font-display text-5xl font-extrabold leading-[0.95] text-white sm:text-6xl lg:text-7xl xl:text-8xl";

const navButton =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-white hover:text-ink";

const Hero = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef(null);

  const go = useCallback((next) => setActive((next + slides.length) % slides.length), []);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduceMotion) return undefined;
    const id = setTimeout(() => setActive((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearTimeout(id);
  }, [active, paused]);

  const onTouchStart = (e) => {
    touchStart.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    if (touchStart.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1));
  };

  return (
    <section
      className="relative mt-[120px] h-[70vh] min-h-[420px] overflow-hidden bg-ink md:mt-16 md:h-[85vh] md:max-h-[900px]"
      aria-roledescription="carousel"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((slide, i) => {
        const isActive = i === active;
        const Heading = i === 0 ? "h1" : "h2";
        return (
          <div
            key={slide.image}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
          >
            <picture>
              <source media="(min-width: 768px)" srcSet={slide.wideImage} />
              <img
              src={slide.image}
              alt={slide.wideAlt || slide.alt}
              loading={i === 0 ? "eager" : "lazy"}
              {...(i === 0 ? { fetchpriority: "high" } : {})}
              className={`absolute inset-0 h-full w-full object-cover ${slide.position} md:object-center transition-transform duration-[6000ms] ease-out ${
                isActive ? "scale-105" : "scale-100"
              }`}
              />
            </picture>
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 md:bg-gradient-to-r md:from-black/75 md:via-black/30 md:to-transparent" />
            <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-5 pb-16 sm:px-8 md:justify-center md:pb-0">
              <div
                className={`transition duration-700 ${
                  isActive ? "translate-y-0 opacity-100 delay-300" : "translate-y-4 opacity-0"
                }`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-orange-300">{slide.eyebrow}</p>
                <Heading className={headingClass}>
                  {slide.title[0]} <em className="font-medium">{slide.title[1]}</em>
                  <br />
                  {slide.title[2]}
                </Heading>
                <p className="mt-5 max-w-md text-base leading-relaxed text-gray-200 sm:text-lg">{slide.text}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to={slide.cta.to} tabIndex={isActive ? 0 : -1} className="tf-btn-light">
                    {slide.cta.label}
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className="absolute inset-x-0 bottom-4 z-20 mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-1">
          {slides.map((slide, i) => (
            <button
              key={slide.image}
              type="button"
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === active}
              onClick={() => go(i)}
              className="flex h-8 items-center px-1"
            >
              <span
                className={`block h-1 rounded-full transition-all duration-500 ${
                  i === active ? "w-10 bg-white" : "w-4 bg-white/40 hover:bg-white/70"
                }`}
              />
            </button>
          ))}
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" aria-label="Previous slide" onClick={() => go(active - 1)} className={navButton}>
            &larr;
          </button>
          <button type="button" aria-label="Next slide" onClick={() => go(active + 1)} className={navButton}>
            &rarr;
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
