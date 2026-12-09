const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let loader = null;

export const loadRazorpay = () => {
  if (typeof window !== "undefined" && window.Razorpay) return Promise.resolve(true);
  if (loader) return loader;
  loader = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      loader = null;
      script.remove();
      resolve(false);
    };
    document.body.appendChild(script);
  });
  return loader;
};
