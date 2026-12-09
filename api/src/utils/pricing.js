// Keep in sync with client/src/utils/pricing.js. All amounts are integer paise.
export const FREE_SHIPPING_THRESHOLD = 99900;
export const SHIPPING_FEE = 4900;
export const TAX_RATE = 0.1;

export const toPaise = (rupees) => Math.round(Number(rupees) * 100);

export const priceBreakdown = (lines) => {
  const subtotal = lines.reduce((sum, { price, quantity }) => sum + toPaise(price) * quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
};
