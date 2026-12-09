import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/header/Header";
import Footer from "./components/footer/Footer";
import AutoScroll from "./components/utils/AutoScroll";
import PrivateRoute from "./components/utils/PrivateRoute";
import OnlyAdminPrivateRoute from "./components/admin/OnlyAdminPrivateRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import Product from "./pages/Product";
import CategoryProducts from "./pages/CategoryProducts";
import ShoppingList from "./pages/ShoppingList";
import AllProducts from "./pages/AllProducts";
import Dashboard from "./pages/Dashboard";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import Orders from "./pages/Orders";
import NotFound from "./pages/NotFound";
import Wishlist from "./pages/Wishlist";

import AdminLogin from "./pages/admin/AdminLogin";
import Admin from "./pages/admin/Admin";
import AdminProduct from "./pages/admin/AdminProduct";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminComments from "./pages/admin/AdminComments";
import AddProduct from "./pages/admin/AddProduct";
import EditPage from "./pages/admin/EditPage";

const isAdminPath = (pathname) =>
  (pathname.startsWith("/admin") && pathname !== "/admin/login") ||
  pathname === "/add-product" ||
  pathname.startsWith("/product/edit/");

const StorefrontOnly = ({ children }) => {
  const { pathname } = useLocation();
  return isAdminPath(pathname) ? null : children;
};

function App() {
  return (
    <BrowserRouter>
      <AutoScroll />
      <StorefrontOnly>
        <Header />
      </StorefrontOnly>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/product/:productId" element={<Product />} />
          <Route path="/products/:categoryName" element={<CategoryProducts />} />
          <Route path="/products/:group/:categoryName" element={<CategoryProducts />} />
          <Route path="/shoppingList" element={<ShoppingList />} />
          <Route path="/search" element={<AllProducts />} />
          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<OnlyAdminPrivateRoute />}>
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/products" element={<AdminProduct />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/comments" element={<AdminComments />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/product/edit/:productId" element={<EditPage />} />
          </Route>

          <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/checkout-success" element={<CheckoutSuccess />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <StorefrontOnly>
        <Footer />
      </StorefrontOnly>
    </BrowserRouter>
  );
}

export default App;
