import React from "react";
const avatarUrl = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=160&h=160&q=80`;

const testimonials = [
  {
    name: "Priya Sharma",
    avatar: avatarUrl("1494790108377-be9c29b29330"),
    position: "Verified buyer",
    description: "The fabric quality is excellent and the fit is exactly as described. Delivery was quick and the packaging was neat.",
  },
  {
    name: "Rahul Verma",
    avatar: avatarUrl("1507003211169-0a1dd7228f2d"),
    position: "Verified buyer",
    description: "Great hoodies at a fair price. Sizing was spot on and the colours have held up after many washes.",
  },
  {
    name: "Ananya Das",
    avatar: avatarUrl("1438761681033-6461ffad8d80"),
    position: "Verified buyer",
    description: "Ordered outfits for my kids and they loved them. Checkout was easy and support answered my questions fast.",
  },
];

const Star = () => (
  <svg className="w-4 fill-[#facc15]" viewBox="0 0 14 13" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M7 0L9.4687 3.60213L13.6574 4.83688L10.9944 8.29787L11.1145 12.6631L7 11.2L2.8855 12.6631L3.00556 8.29787L0.342604 4.83688L4.5313 3.60213L7 0Z" />
  </svg>
);

const Testimonials = () => {
  return (
    <section className="w-full bg-ink px-4 py-14 text-white dark:bg-black sm:px-6 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-300">Reviews</p>
        <h2 className="mt-2 max-w-2xl font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
          Loved by <em className="font-medium">thousands</em> of shoppers
        </h2>
        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
          {testimonials.map((item) => (
            <figure
              key={item.name}
              className="flex w-[85%] shrink-0 snap-start flex-col rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 md:w-auto lg:p-8"
            >
              <div className="flex space-x-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed text-gray-100">
                &ldquo;{item.description}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center">
                <img src={item.avatar} alt="" loading="lazy" className="h-11 w-11 rounded-full object-cover" />
                <div className="ml-3">
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-gray-400">{item.position}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
