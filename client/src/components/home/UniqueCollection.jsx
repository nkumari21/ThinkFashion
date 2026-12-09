import React from "react";
import ImageCard from "../card/ImageCard";
import SectionHeading from "./SectionHeading";
import useProducts from "../../hooks/useProducts";

const UniqueCollection = () => {
  const { products } = useProducts("/api/product/all?categoryName=Unique&perPage=6");

  if (products.length === 0) return null;

  return (
    <section className="w-full bg-white px-4 py-14 dark:bg-gray-950 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          center
          eyebrow="One of a kind"
          title="The unique collection"
          description="Statement pieces picked for those who like to stand out."
        />
        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {products.map((product) => (
            <div key={product._id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <ImageCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default UniqueCollection;
