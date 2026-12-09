import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OAuth from "../components/utils/OAuth";
import AuthLayout, { AuthAlert, AuthDivider, authInputClass, authLabelClass } from "../components/utils/AuthLayout";
import { isFirebaseConfigured } from "../firebase";

const SIGNUP_IMAGE = "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=80";
import { apiJson } from "../utils/api";

function SignUp() {
  const [formData, setFormData] = useState({ fullName: "", username: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await apiJson("/api/users/register", {
        method: "POST",
        body: {
          fullName: formData.fullName.trim(),
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
        },
      });
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Unable to reach the server. Please try again."
          : err.message || "Something went wrong!"
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { id: "fullName", label: "Full name", type: "text", autoComplete: "name", placeholder: "Jane Doe" },
    { id: "username", label: "Username", type: "text", autoComplete: "username", placeholder: "janedoe" },
    { id: "email", label: "Email address", type: "email", autoComplete: "email", placeholder: "you@example.com" },
    { id: "password", label: "Password", type: "password", autoComplete: "new-password", placeholder: "At least 6 characters" },
  ];

  return (
    <AuthLayout
      image={SIGNUP_IMAGE}
      eyebrow="Join ThinkFashion"
      title="Create your account"
      subtitle="Track orders, save your favourites and check out in seconds."
      quote="New season, new you. Discover pieces made to be lived in."
    >
      {isFirebaseConfigured && (
        <>
          <OAuth />
          <AuthDivider />
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {fields.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className={authLabelClass}>
              {field.label}
            </label>
            <input
              id={field.id}
              name={field.id}
              type={field.type}
              required
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              className={authInputClass}
              value={formData[field.id]}
              onChange={handleChange}
            />
          </div>
        ))}

        <label htmlFor="remember-me" className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            required
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-ink focus:ring-ink dark:border-gray-600 dark:bg-gray-900"
          />
          <span>
            I accept the <span className="font-semibold text-ink dark:text-white">Terms and Conditions</span>
          </span>
        </label>

        {error && <AuthAlert>{error}</AuthAlert>}

        <button type="submit" disabled={loading} className="tf-btn w-full disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-ink underline underline-offset-4 hover:text-accent dark:text-white dark:hover:text-orange-300">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

export default SignUp;
