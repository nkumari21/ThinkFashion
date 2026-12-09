import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { app, isFirebaseConfigured } from "../../firebase";
import { signInSuccess } from "../../redux/user/userSlice";
import { apiJson } from "../../utils/api";

const popupClosedCodes = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export default function OAuth({ redirectTo = "/", onError }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  if (!isFirebaseConfigured) return null;

  const handleGoogleClick = async () => {
    setLoading(true);
    onError?.(null);
    try {
      const { GoogleAuthProvider, getAuth, signInWithPopup } = await import("firebase/auth");
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(getAuth(app), provider);

      const idToken = await result.user.getIdToken();
      const data = await apiJson("/api/users/google", {
        method: "POST",
        body: { idToken },
      });

      const { user, accessToken } = data.data;
      dispatch(signInSuccess({ user, accessToken }));
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (popupClosedCodes.includes(error?.code)) return;
      if (error?.status === 503) {
        onError?.("Google sign-in is not available right now. Please use email and password.");
      } else if (error?.code === "auth/popup-blocked") {
        onError?.("The sign-in popup was blocked. Please allow popups and try again.");
      } else {
        onError?.(error?.status ? error.message : "Could not sign in with Google. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleClick}
      disabled={loading}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-gray-400 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:hover:bg-gray-100 dark:focus-visible:ring-offset-gray-950"
    >
      <FcGoogle className="h-5 w-5 shrink-0" aria-hidden="true" />
      {loading ? "Connecting to Google..." : "Continue with Google"}
    </button>
  );
}
