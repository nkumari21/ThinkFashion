import { useEffect, useState } from "react";
import { apiJson } from "../utils/api";

const useProducts = (path) => {
  const [state, setState] = useState({ products: [], totalProducts: 0, loading: true, error: null });

  useEffect(() => {
    if (!path) return undefined;
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    apiJson(path)
      .then((data) => {
        if (!active) return;
        const products = data?.products || [];
        setState({ products, totalProducts: data?.totalProducts ?? products.length, loading: false, error: null });
      })
      .catch(() => {
        if (active) setState({ products: [], totalProducts: 0, loading: false, error: "Could not load products. Please try again." });
      });
    return () => {
      active = false;
    };
  }, [path]);

  return state;
};

export default useProducts;
