import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateFailure, updateStart, updateSuccess } from "../../redux/user/userSlice";
import { apiJson, assetUrl } from "../../utils/api";
import { HiCamera } from "react-icons/hi";
import avatar from "../../assets/avatar.jpeg";

const fieldClass =
  "block h-12 w-full rounded-lg border border-gray-300 bg-white px-4 text-base text-ink focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100 dark:focus:border-white dark:focus:ring-white";

const DashProfile = () => {
  const { currentUser, loading, accessToken } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const fileInput = useRef(null);
  const [form, setForm] = useState({
    fullName: currentUser?.fullName || "",
    username: currentUser?.username || "",
    email: currentUser?.email || "",
  });
  const [message, setMessage] = useState(null);

  const saveUser = (user) => dispatch(updateSuccess({ user, accessToken }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    dispatch(updateStart());
    try {
      const data = await apiJson("/api/users/update-account", { method: "PATCH", body: form });
      saveUser(data.data);
      setMessage({ type: "success", text: "Profile updated." });
    } catch (err) {
      dispatch(updateFailure({ message: err.message }));
      setMessage({ type: "error", text: err.message });
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setMessage(null);
    const body = new FormData();
    body.append("avatar", file);
    dispatch(updateStart());
    try {
      const data = await apiJson("/api/users/avatar", { method: "PATCH", body });
      saveUser(data.data);
      setMessage({ type: "success", text: "Profile picture updated." });
    } catch (err) {
      dispatch(updateFailure({ message: err.message }));
      setMessage({ type: "error", text: err.message });
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col items-start gap-5 border-b border-gray-200 bg-cream px-5 py-6 dark:border-gray-800 dark:bg-gray-900/60 sm:flex-row sm:items-center sm:px-8">
        <div className="relative">
          <img
            src={assetUrl(currentUser?.avatar) || avatar}
            referrerPolicy="no-referrer"
            onError={(e) => { e.currentTarget.src = avatar; }}
            alt="Profile"
            className="h-20 w-20 rounded-full object-cover ring-4 ring-white dark:ring-gray-800 sm:h-24 sm:w-24"
          />
          <button
            type="button"
            aria-label="Change photo"
            onClick={() => fileInput.current?.click()}
            disabled={loading}
            className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white shadow-md transition hover:bg-black/80 disabled:opacity-60 dark:bg-white dark:text-ink"
          >
            <HiCamera className="text-base" />
          </button>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-2xl font-bold text-ink dark:text-white">
            {currentUser?.fullName || currentUser?.username}
          </h2>
          <p className="truncate text-sm text-gray-500 dark:text-gray-400">{currentUser?.email}</p>
          <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">Tap the camera to update your photo.</p>
        </div>
        <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 px-5 py-6 sm:px-8 sm:py-8">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink dark:text-gray-100">Personal details</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Update your name, username and email address.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            { id: "fullName", label: "Full name", type: "text", autoComplete: "name" },
            { id: "username", label: "Username", type: "text", autoComplete: "username" },
            { id: "email", label: "Email", type: "email", autoComplete: "email", wide: true },
          ].map((field) => (
            <label key={field.id} className={`block ${field.wide ? "sm:col-span-2" : ""}`}>
              <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">{field.label}</span>
              <input
                type={field.type}
                autoComplete={field.autoComplete}
                value={form[field.id]}
                onChange={(e) => setForm({ ...form, [field.id]: e.target.value })}
                className={fieldClass}
                required
              />
            </label>
          ))}
        </div>
        {message && (
          <p
            role={message.type === "error" ? "alert" : "status"}
            className={`rounded-lg border px-4 py-3 text-sm ${
              message.type === "error"
                ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                : "border-green-200 bg-green-50 text-green-700 dark:border-green-900/60 dark:bg-green-950/40 dark:text-green-300"
            }`}
          >
            {message.text}
          </p>
        )}
        <div className="flex justify-end border-t border-gray-200 pt-5 dark:border-gray-800">
          <button type="submit" disabled={loading} className="tf-btn w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
            {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DashProfile;
