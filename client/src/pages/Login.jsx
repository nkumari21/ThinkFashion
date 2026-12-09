import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  clearAuthStatus,
  signInFailure,
  signInStart,
  signInSuccess,
} from "../redux/user/userSlice";
import OAuth from "../components/utils/OAuth";
import AuthLayout, { AuthAlert, AuthDivider, authInputClass, authLabelClass } from "../components/utils/AuthLayout";
import { isFirebaseConfigured } from "../firebase";
import { apiJson } from "../utils/api";

const LOGIN_IMAGE = "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=80";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [oauthError, setOauthError] = useState(null);
  const { loading, error, currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const redirectTo = location.state?.from || "/";

  useEffect(() => {
    dispatch(clearAuthStatus());
  }, [dispatch]);

  useEffect(() => {
    if (currentUser) navigate(redirectTo, { replace: true });
  }, [currentUser, navigate, redirectTo]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setOauthError(null);
    dispatch(signInStart());
    try {
      const data = await apiJson("/api/users/login", {
        method: "POST",
        body: { email: formData.email.trim(), password: formData.password },
      });
      const { user, accessToken } = data.data;
      dispatch(signInSuccess({ user, accessToken }));
    } catch (err) {
      const message =
        err.status === 401 || err.status === 404
          ? "Invalid email or password."
          : err.message === "Failed to fetch"
          ? "Unable to reach the server. Please try again."
          : err.message;
      dispatch(signInFailure({ message }));
    }
  };

  const errorMessage = oauthError || (error ? error.message || "Something went wrong!" : null);

  return (
    <AuthLayout
      image={LOGIN_IMAGE}
      eyebrow="Welcome back"
      title="Sign in to your account"
      subtitle="Access your orders, saved cart and faster checkout."
      quote="Style is a way to say who you are without having to speak."
    >
      {location.state?.registered && !errorMessage && (
        <div className="mb-6">
          <AuthAlert tone="success">Account created. Please log in.</AuthAlert>
        </div>
      )}

      {isFirebaseConfigured && (
        <>
          <OAuth redirectTo={redirectTo} onError={setOauthError} />
          <AuthDivider />
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className={authLabelClass}>
            Email address
          </label>
          <input
            className={authInputClass}
            type="email"
            id="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={formData.email}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="password" className={authLabelClass}>
            Password
          </label>
          <input
            className={authInputClass}
            type="password"
            id="password"
            autoComplete="current-password"
            placeholder="Your password"
            required
            value={formData.password}
            onChange={handleChange}
          />
        </div>

        {errorMessage && <AuthAlert>{errorMessage}</AuthAlert>}

        <button type="submit" disabled={loading} className="tf-btn w-full disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
        New to ThinkFashion?{" "}
        <Link to="/signup" className="font-semibold text-ink underline underline-offset-4 hover:text-accent dark:text-white dark:hover:text-orange-300">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
