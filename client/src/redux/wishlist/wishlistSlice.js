import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
};

const pickProduct = ({ _id, name, price, productImage, category, stock }) => ({
  _id,
  name,
  price,
  productImage,
  category: category ? { name: category.name, type: category.type } : undefined,
  stock,
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist(state, action) {
      const index = state.items.findIndex((item) => item._id === action.payload._id);
      if (index !== -1) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift(pickProduct(action.payload));
      }
    },
    removeFromWishlist(state, action) {
      state.items = state.items.filter((item) => item._id !== action.payload);
    },
    clearWishlist() {
      return initialState;
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
