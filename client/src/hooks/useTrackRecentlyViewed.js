import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { addRecentlyViewed } from "../redux/recentlyViewed/recentlyViewedSlice";

const useTrackRecentlyViewed = (product) => {
  const dispatch = useDispatch();
  const productId = product?._id;

  useEffect(() => {
    if (productId && product?.name) dispatch(addRecentlyViewed(product));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, productId]);
};

export default useTrackRecentlyViewed;
