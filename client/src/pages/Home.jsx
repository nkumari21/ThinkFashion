import React from "react";
import Hero from "../components/home/Hero";
import CategoryTiles from "../components/home/CategoryTiles";
import Bar from "../components/home/Bar";
import NewProduct from "../components/home/NewProduct";
import UniqueCollection from "../components/home/UniqueCollection";
import Gallery from "../components/home/Gallery";
import About from "../components/home/About";
import PremiumCollection from "../components/home/PremiumCollection";
import Testimonials from "../components/home/Testimonials";
import RecentlyViewed from "../components/home/RecentlyViewed";

const Home = () => {
  return (
    <div>
      <Hero />
      <CategoryTiles />
      <NewProduct />
      <PremiumCollection />
      <Bar />
      <UniqueCollection />
      <About />
      <Gallery />
      <Testimonials />
      <RecentlyViewed />
    </div>
  );
};

export default Home;
