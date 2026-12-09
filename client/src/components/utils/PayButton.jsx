import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import { resetCart } from "../../redux/cart/cartSlice";
import { apiJson } from "../../utils/api";
import { loadRazorpay } from "../../utils/razorpay";
import TestCheckoutModal from "./TestCheckoutModal";

const friendlyError = (err) => {
  if (err?.message === "Failed to fetch") return "Unable to reach the server. Please try again.";
  if (err?.status === 409) return err.message || "Some items in your cart are out of stock.";
  if (err?.status === 401) return "Your session has expired. Please log in again.";
  return err?.message || "Payment failed. Please try again.";
};

const PayButton = ({ cartItems, className = "mt-6" }) => {
  const currentUser = useSelector((state) => state.user.currentUser);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [demoOrder, setDemoOrder] = useState(null);

  const payload = cartItems.map(({ _id, quantity, size, color }) => ({ _id, quantity, size, color }));

  const requestVerification = async (response) => {
    const data = await apiJson("/api/payment/verify", {
      method: "POST",
      body: { ...response, cartItems: payload },
    });
    return data?.data ?? data;
  };

  const completeOrder = (order) => {
    dispatch(resetCart());
    navigate("/checkout-success", { replace: true, state: { order } });
  };

  const verifyPayment = async (response) => {
    completeOrder(await requestVerification(response));
  };

  const verifyTestPayment = (paymentId) =>
    requestVerification({
      razorpay_order_id: demoOrder.orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: "demo",
    });

  const handleTestError = (err) => {
    setError(friendlyError(err));
    setDemoOrder(null);
  };

  const handleCheckout = async () => {
    if (!currentUser?._id) {
      navigate("/login", { state: { from: "/shoppingList" } });
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiJson("/api/payment/create-order", {
        method: "POST",
        body: { cartItems: payload },
      });
      const order = data?.data ?? data;

      if (order.demo) {
        setDemoOrder(order);
        setLoading(false);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Could not load the payment gateway. Check your connection and try again.");

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        order_id: order.orderId,
        name: "ThinkFashion",
        description: "Order payment",
        prefill: {
          name: currentUser.fullName || currentUser.username || "",
          email: currentUser.email || "",
        },
        theme: { color: "#333333" },
        handler: async (response) => {
          setLoading(true);
          try {
            await verifyPayment(response);
          } catch (err) {
            setError(friendlyError(err));
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      checkout.on("payment.failed", (response) => {
        setError(response?.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });
      checkout.open();
    } catch (err) {
      setError(friendlyError(err));
      setLoading(false);
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleCheckout}
        disabled={loading || cartItems.length === 0}
        className="tf-btn w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        <FaLock className="text-xs" />
        {loading ? "Processing..." : "Checkout"}
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}
      {demoOrder && (
        <TestCheckoutModal
          order={demoOrder}
          onVerify={verifyTestPayment}
          onSuccess={completeOrder}
          onError={handleTestError}
          onClose={() => setDemoOrder(null)}
        />
      )}
    </div>
  );
};

export default PayButton;
