import { createSlice } from "@reduxjs/toolkit";

export const RECENTLY_VIEWED_LIMIT = 8;

const initialState = {
  items: [],
};

const recentlyViewedSlice = createSlice({
  name: "recentlyViewed",
  initialState,
  reducers: {
    addRecentlyViewed(state, action) {
      const { _id, name, price, productImage, category, stock } = action.payload;
      if (!_id) return;
      const rest = state.items.filter((item) => item._id !== _id);
      state.items = [
        {
          _id,
          name,
          price,
          productImage,
          category: category ? { name: category.name, type: category.type } : undefined,
          stock,
        },
        ...rest,
      ].slice(0, RECENTLY_VIEWED_LIMIT);
    },
    clearRecentlyViewed() {
      return initialState;
    },
  },
});

export const { addRecentlyViewed, clearRecentlyViewed } = recentlyViewedSlice.actions;

export default recentlyViewedSlice.reducer;
