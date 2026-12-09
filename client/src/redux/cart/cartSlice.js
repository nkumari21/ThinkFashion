import { createSlice } from "@reduxjs/toolkit";
import { priceBreakdown } from "../../utils/pricing";

const initialState = {
  loading: false,
  cartItems: [],
  subtotal: 0,
  tax: 0,
  shippingCharges: 0,
  total: 0,
  shippingInfo: {
    address: "",
    city: "",
    state: "",
    country: "",
    pinCode: "",
  },
};

 const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action) {
      const { _id } = action.payload;
      const quantity = Number(action.payload.quantity) > 0 ? Number(action.payload.quantity) : 1;
      const index = state.cartItems.findIndex((item) => item._id === _id);

      if (index !== -1) {
        state.cartItems[index].quantity += quantity;
      } else {
        state.cartItems.push({ ...action.payload, quantity });
      }
    },

    removeCartItem(state, action) {
      state.cartItems = state.cartItems.filter((item) => item._id !== action.payload);
    },
    incrementQuantity(state, action) {
        const { productId } = action.payload;
        const index = state.cartItems.findIndex((item) => item._id === productId);
        if (index !== -1) {
            state.cartItems[index].quantity += 1;
        }
    },

    decrementQuantity(state, action) {
        const { productId } = action.payload;
        const index = state.cartItems.findIndex((item) => item._id === productId);
        if (index !== -1 && state.cartItems[index].quantity > 1) {
          state.cartItems[index].quantity -= 1;
        }
    },

    calculatePrice(state) {
      const { subtotal, shipping, tax, total } = priceBreakdown(state.cartItems);
      state.subtotal = subtotal / 100;
      state.shippingCharges = shipping / 100;
      state.tax = tax / 100;
      state.total = total / 100;
    },

    saveShippingInfo(state, action) {
      state.shippingInfo = action.payload;
    },
    resetCart() {
      return initialState;
    },
  },
});


export const {
    addToCart,
    removeCartItem,
    calculatePrice,
    saveShippingInfo,
    resetCart,
    incrementQuantity,
    decrementQuantity

} = cartSlice.actions;

export default cartSlice.reducer