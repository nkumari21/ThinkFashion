import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { createTransform, persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
import userReducer from "./user/userSlice.js";
import cartReducer from "./cart/cartSlice.js";
import themeReducer from "./theme/themeSlice.js";
import wishlistReducer from "./wishlist/wishlistSlice.js";
import recentlyViewedReducer from "./recentlyViewed/recentlyViewedSlice.js";
import authMiddleware from "./authMiddleware.js";

const rootReducer = combineReducers({
  user: userReducer,
  cart: cartReducer,
  theme: themeReducer,
  wishlist: wishlistReducer,
  recentlyViewed: recentlyViewedReducer,
});

const resetTransientStatus = createTransform(
  (inbound) => inbound,
  (outbound) => ({ ...outbound, loading: false, error: false }),
  { whitelist: ["user", "cart"] }
);

const persistConfig = {
  key: "root",
  version: 1,
  storage,
  transforms: [resetTransientStatus],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(authMiddleware),
});

export const persistor = persistStore(store);
