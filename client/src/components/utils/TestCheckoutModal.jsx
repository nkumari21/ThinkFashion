import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaCheck, FaCreditCard, FaExclamation, FaLock, FaMobileAlt, FaTimes, FaUniversity } from "react-icons/fa";
import { formatPaise } from "../../utils/format";

const METHODS = [
  { id: "upi", label: "UPI", icon: FaMobileAlt },
  { id: "card", label: "Card", icon: FaCreditCard },
  { id: "netbanking", label: "Netbanking", icon: FaUniversity },
];

const BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra Bank"];

const PROCESSING_MS = 1500;
const SUCCESS_MS = 1200;
const FAILURE_UPI = "failure@upi";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const inputClass =
  "mt-1 w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-gray-400 focus:border-ink focus:ring-1 focus:ring-ink dark:border-white/15 dark:bg-gray-800 dark:text-gray-100 dark:focus:border-white dark:focus:ring-white";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const formatCardNumber = (value) =>
  value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

const validate = (method, form) => {
  if (method === "upi") {
    return /^[\w.-]+@[\w.-]+$/.test(form.upi.trim()) ? null : "Enter a valid UPI ID, for example success@upi.";
  }
  if (method === "card") {
    if (form.cardNumber.replace(/\s/g, "").length !== 16) return "Card number must be 16 digits.";
    const match = /^(\d{2})\/(\d{2})$/.exec(form.expiry);
    if (!match || Number(match[1]) < 1 || Number(match[1]) > 12) return "Expiry must be in MM/YY format.";
    if (!/^\d{3}$/.test(form.cvv)) return "CVV must be 3 digits.";
    if (!form.cardName.trim()) return "Enter the name on the card.";
    return null;
  }
  return form.bank ? null : "Select your bank.";
};

const Spinner = () => (
  <span
    className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-black/10 border-t-ink dark:border-white/15 dark:border-t-white"
    aria-hidden="true"
  />
);

const TestCheckoutModal = ({ order, onVerify, onSuccess, onError, onClose }) => {
  const dialogRef = useRef(null);
  const mountedRef = useRef(true);
  const [method, setMethod] = useState("upi");
  const [form, setForm] = useState({ upi: "", cardNumber: "", expiry: "", cvv: "", cardName: "", bank: "" });
  const [fieldError, setFieldError] = useState(null);
  const [status, setStatus] = useState("form");

  const busy = status === "processing" || status === "success";
  const amount = formatPaise(order.amount);

  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  useEffect(() => {
    mountedRef.current = true;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector(FOCUSABLE)?.focus();
    return () => {
      mountedRef.current = false;
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const nodes = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE));
      if (nodes.length === 0) {
        e.preventDefault();
        dialogRef.current.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!dialogRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    if (status === "failed" || status === "form") {
      dialogRef.current?.querySelector("[data-autofocus]")?.focus();
    } else {
      dialogRef.current?.focus();
    }
  }, [status, method]);

  const update = (field) => (e) => {
    let { value } = e.target;
    if (field === "cardNumber") value = formatCardNumber(value);
    if (field === "expiry") value = formatExpiry(value);
    if (field === "cvv") value = value.replace(/\D/g, "").slice(0, 3);
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldError(null);
  };

  const pay = async (forceFailure = false) => {
    const problem = forceFailure ? null : validate(method, form);
    if (problem) {
      setFieldError(problem);
      return;
    }
    setFieldError(null);
    setStatus("processing");
    await wait(PROCESSING_MS);
    if (!mountedRef.current) return;

    if (forceFailure || (method === "upi" && form.upi.trim().toLowerCase() === FAILURE_UPI)) {
      setStatus("failed");
      return;
    }

    try {
      const verified = await onVerify(`pay_test_${Date.now()}`);
      if (!mountedRef.current) return;
      setStatus("success");
      await wait(SUCCESS_MS);
      if (mountedRef.current) onSuccess(verified);
    } catch (err) {
      if (mountedRef.current) onError(err);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    pay();
  };

  const breakdown = order.breakdown;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex bg-black/60 backdrop-blur-sm sm:items-center sm:justify-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="test-checkout-title"
        tabIndex={-1}
        className="flex h-full w-full flex-col overflow-hidden bg-white text-ink shadow-2xl outline-none dark:bg-gray-900 dark:text-gray-100 sm:h-auto sm:max-h-[92vh] sm:max-w-md sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-black/10 px-5 py-4 dark:border-white/10">
          <div className="min-w-0">
            <h2 id="test-checkout-title" className="flex items-center gap-2 font-display text-xl font-bold">
              <FaLock className="text-sm text-accent dark:text-orange-300" aria-hidden="true" />
              ThinkFashion Secure Checkout
            </h2>
            <span className="mt-2 inline-flex items-center rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-900 dark:border-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
              Test mode — no real money is charged
            </span>
          </div>
          <button
            type="button"
            onClick={close}
            disabled={busy}
            aria-label="Close checkout"
            className="rounded-full p-2 text-gray-500 transition hover:bg-black/5 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <FaTimes />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <dl className="space-y-2 rounded-xl bg-cream px-4 py-4 text-sm dark:bg-gray-800">
            {breakdown && (
              <>
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd>{formatPaise(breakdown.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Shipping</dt>
                  <dd>{breakdown.shipping ? formatPaise(breakdown.shipping) : "Free"}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Tax</dt>
                  <dd>{formatPaise(breakdown.tax)}</dd>
                </div>
              </>
            )}
            <div className="flex items-center justify-between border-t border-black/10 pt-3 dark:border-white/10">
              <dt className="font-semibold">Total</dt>
              <dd className="text-lg font-semibold">{amount}</dd>
            </div>
          </dl>

          {status === "processing" && (
            <div className="flex flex-col items-center py-12 text-center" role="status" aria-live="polite">
              <Spinner />
              <p className="mt-5 font-semibold">Processing your payment</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Please don&apos;t close this window.</p>
            </div>
          )}

          {status === "success" && (
            <div className="flex flex-col items-center py-12 text-center" role="status" aria-live="polite">
              <span className="flex h-16 w-16 animate-[tf-pop_0.4s_ease-out] items-center justify-center rounded-full bg-emerald-600 text-2xl text-white shadow-lg">
                <FaCheck aria-hidden="true" />
              </span>
              <p className="mt-5 font-display text-xl font-bold">Payment successful</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{amount} paid. Taking you to your order...</p>
              <style>{"@keyframes tf-pop{0%{transform:scale(.4);opacity:0}70%{transform:scale(1.1);opacity:1}100%{transform:scale(1)}}"}</style>
            </div>
          )}

          {status === "failed" && (
            <div className="flex flex-col items-center py-10 text-center" role="alert">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-2xl text-red-600 dark:bg-red-950/60 dark:text-red-300">
                <FaExclamation aria-hidden="true" />
              </span>
              <p className="mt-5 font-display text-xl font-bold">Payment didn&apos;t go through</p>
              <p className="mt-1 max-w-xs text-sm text-gray-500 dark:text-gray-400">
                The test payment was declined. Your cart is unchanged and nothing was charged.
              </p>
              <div className="mt-6 grid w-full grid-cols-2 gap-3">
                <button type="button" onClick={onClose} className="tf-btn-outline px-4">
                  Cancel
                </button>
                <button type="button" data-autofocus onClick={() => setStatus("form")} className="tf-btn px-4">
                  Try again
                </button>
              </div>
            </div>
          )}

          {status === "form" && (
            <form onSubmit={onSubmit} noValidate className="mt-5">
              <div role="tablist" aria-label="Payment method" className="grid grid-cols-3 gap-2">
                {METHODS.map(({ id, label, icon: Icon }) => {
                  const active = method === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-controls={`pay-panel-${id}`}
                      onClick={() => {
                        setMethod(id);
                        setFieldError(null);
                      }}
                      className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active
                          ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink"
                          : "border-black/15 hover:border-ink dark:border-white/15 dark:hover:border-white"
                      }`}
                    >
                      <Icon className="text-base" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
              </div>

              <div id={`pay-panel-${method}`} role="tabpanel" className="mt-5 space-y-4">
                {method === "upi" && (
                  <label className="block text-sm font-medium">
                    UPI ID
                    <input
                      data-autofocus
                      type="text"
                      inputMode="email"
                      autoComplete="off"
                      value={form.upi}
                      onChange={update("upi")}
                      placeholder="yourname@bank"
                      className={inputClass}
                    />
                    <span className="mt-1 block text-xs font-normal text-gray-500 dark:text-gray-400">
                      Test hint: use success@upi
                    </span>
                  </label>
                )}

                {method === "card" && (
                  <>
                    <label className="block text-sm font-medium">
                      Card number
                      <input
                        data-autofocus
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={form.cardNumber}
                        onChange={update("cardNumber")}
                        placeholder="4111 1111 1111 1111"
                        className={inputClass}
                      />
                      <span className="mt-1 block text-xs font-normal text-gray-500 dark:text-gray-400">
                        Test hint: 4111 1111 1111 1111, any future expiry and CVV
                      </span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block text-sm font-medium">
                        Expiry
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={form.expiry}
                          onChange={update("expiry")}
                          placeholder="MM/YY"
                          className={inputClass}
                        />
                      </label>
                      <label className="block text-sm font-medium">
                        CVV
                        <input
                          type="password"
                          inputMode="numeric"
                          autoComplete="off"
                          value={form.cvv}
                          onChange={update("cvv")}
                          placeholder="123"
                          className={inputClass}
                        />
                      </label>
                    </div>
                    <label className="block text-sm font-medium">
                      Name on card
                      <input
                        type="text"
                        autoComplete="off"
                        value={form.cardName}
                        onChange={update("cardName")}
                        placeholder="Full name"
                        className={inputClass}
                      />
                    </label>
                  </>
                )}

                {method === "netbanking" && (
                  <label className="block text-sm font-medium">
                    Bank
                    <select data-autofocus value={form.bank} onChange={update("bank")} className={inputClass}>
                      <option value="">Select your bank</option>
                      {BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {fieldError && (
                <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
                  {fieldError}
                </p>
              )}

              <button type="submit" className="tf-btn mt-6 w-full">
                <FaLock className="text-xs" aria-hidden="true" />
                Pay {amount}
              </button>
              <div className="mt-4 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={close}
                  className="font-semibold uppercase tracking-wider text-gray-600 underline-offset-4 hover:underline dark:text-gray-300"
                >
                  Back to cart
                </button>
                <button
                  type="button"
                  onClick={() => pay(true)}
                  className="text-gray-500 underline underline-offset-4 hover:text-ink dark:text-gray-400 dark:hover:text-white"
                >
                  Simulate failure
                </button>
              </div>
              <p className="mt-2 text-right text-[11px] text-gray-400 dark:text-gray-500">
                Or pay with UPI ID {FAILURE_UPI}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TestCheckoutModal;
