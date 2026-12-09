import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { signInStart, signInSuccess, signInFailure } from "../../redux/user/userSlice";
import { apiFetch, apiJson } from "../../utils/api";
import { HiShieldCheck } from "react-icons/hi";
import { authInputClass, authLabelClass } from "../../components/utils/AuthLayout";

export default function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { currentUser } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/admin";

  if (currentUser?.isAdmin) return <Navigate to={redirectTo} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    dispatch(signInStart());
    try {
      const data = await apiJson("/api/users/login", { method: "POST", body: form });
      const { user, accessToken } = data.data || {};
      if (!user?.isAdmin) {
        await apiFetch("/api/users/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${accessToken}` },
        }).catch(() => null);
        throw new Error("This account does not have admin access.");
      }
      dispatch(signInSuccess({ user, accessToken }));
      navigate(redirectTo, { replace: true });
    } catch (err) {
      dispatch(signInFailure({ message: err.message }));
      setErrorMsg(err.status === 401 || err.status === 404 ? "Invalid email or password." : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 pb-16 pt-[9rem] dark:bg-gray-950 md:pt-28">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-black/5 dark:border-gray-800 dark:bg-gray-900">
        <div className="bg-ink px-8 py-7 text-white">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
            <HiShieldCheck className="text-xl" />
          </span>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.3em] text-orange-300">Store admin</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Admin sign in</h1>
          <p className="mt-1 text-sm text-white/70">Sign in to manage products, orders and customers.</p>
        </div>

        <div className="px-6 py-7 sm:px-8">
          {errorMsg && (
            <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {errorMsg}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className={authLabelClass}>Email</span>
              <input
                type="email"
                name="email"
                autoComplete="username"
                value={form.email}
                onChange={handleChange}
                required
                className={authInputClass}
              />
            </label>
            <label className="block">
              <span className={authLabelClass}>Password</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                required
                className={authInputClass}
              />
            </label>
            <button type="submit" disabled={submitting} className="tf-btn w-full disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
