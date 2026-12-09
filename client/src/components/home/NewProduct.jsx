import React from "react";
import ProductGrid from "../card/ProductGrid";
import SectionHeading from "./SectionHeading";
import useProducts from "../../hooks/useProducts";

const NewProduct = () => {
  const { products, loading, error } = useProducts("/api/product/all?page=1&perPage=8");

  return (
    <section className="w-full bg-white px-4 py-14 dark:bg-gray-950 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Just landed"
          title="New arrivals"
          description="Fresh drops, added every week."
          linkTo="/search"
          linkLabel="Shop all new"
        />
        <div className="mt-8">
          <ProductGrid products={products} loading={loading} error={error} />
        </div>
      </div>
    </section>
  );
};

export default NewProduct;
