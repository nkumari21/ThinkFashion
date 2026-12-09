import React from "react";
import { Link } from "react-router-dom";

const img = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const stats = [
  { value: "30+", label: "New styles monthly" },
  { value: "4.8", label: "Average rating" },
  { value: "7 day", label: "Easy returns" },
];

const About = () => {
  return (
    <section className="w-full bg-cream px-4 py-14 dark:bg-gray-900 sm:px-6 lg:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="grid grid-cols-5 gap-3 sm:gap-4">
          <img
            src={img("1524504388940-b1c1722653e1")}
            alt="Model in a sheer black top in the studio"
            loading="lazy"
            className="col-span-3 aspect-[3/4] w-full rounded-2xl object-cover"
          />
          <div className="col-span-2 flex flex-col gap-3 sm:gap-4">
            <img
              src={img("1483985988355-763728e1935b", 800)}
              alt="Shopper carrying bags in a city street"
              loading="lazy"
              className="aspect-square w-full rounded-2xl object-cover"
            />
            <img
              src={img("1490481651871-ab68de25d43d", 800)}
              alt="Rail of curated clothing"
              loading="lazy"
              className="aspect-[3/4] w-full flex-1 rounded-2xl object-cover"
            />
          </div>
        </div>
        <div>
          <p className="eyebrow">Our story</p>
          <h2 className="section-title mt-2">
            Comfort and confidence, <em className="font-medium">hand in hand.</em>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-gray-700 dark:text-gray-300">
            We focus on carefully selecting clothing that is comfortable, looks great, and makes you confident.
            Beyond fabric, design, and fit, every piece goes through strict quality checks so you get what you
            truly deserve.
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-gray-300 py-6 dark:border-gray-700">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-2xl font-bold sm:text-3xl">{stat.value}</dd>
                <dd className="mt-1 text-xs text-gray-600 dark:text-gray-400 sm:text-sm">{stat.label}</dd>
              </div>
            ))}
          </dl>
          <Link to="/search" className="tf-btn mt-8">
            Discover the collection
          </Link>
        </div>
      </div>
    </section>
  );
};

export default About;
