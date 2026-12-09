import React from "react";
import { Link } from "react-router-dom";
import ProductGrid from "../card/ProductGrid";
import useProducts from "../../hooks/useProducts";

const bannerImage =
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80";

const PremiumCollection = () => {
  const { products, loading, error } = useProducts(
    "/api/product/all?categoryName=Women&categoryType=Premium&perPage=8"
  );

  return (
    <section className="w-full bg-ink px-4 py-14 text-white dark:bg-black sm:px-6 lg:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="relative overflow-hidden rounded-2xl lg:sticky lg:top-24">
            <img src={bannerImage} alt="Premium women's collection" loading="lazy" className="aspect-[4/5] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-300">The Premium Line</p>
              <h2 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">
                Premium <em className="font-medium">women</em>
              </h2>
              <p className="mt-2 text-sm text-gray-200">Gowns, couture-inspired dresses and elevated basics.</p>
              <Link to="/products/Women" className="tf-btn-light mt-5">
                Explore
              </Link>
            </div>
          </div>
        </div>
        <div className="dark lg:col-span-8">
          <ProductGrid
            products={products}
            loading={loading}
            error={error}
            skeletonCount={4}
            className="md:grid-cols-2 lg:grid-cols-3"
          />
        </div>
      </div>
    </section>
  );
};

export default PremiumCollection;
