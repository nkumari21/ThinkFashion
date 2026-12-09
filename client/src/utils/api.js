const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export const assetUrl = (src) => {
  if (!src || typeof src !== "string") return src;
  return src.startsWith("/") && !src.startsWith("//") ? `${API_BASE}${src}` : src;
};

export const apiUrl = (path) => `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;

const getToken = () => {
  try {
    return localStorage.getItem("accessToken");
  } catch {
    return null;
  }
};

export const apiFetch = (path, options = {}) => {
  const { headers, body, ...rest } = options;
  const isJsonBody =
    body !== undefined && body !== null && !(body instanceof FormData) && typeof body !== "string";
  const token = getToken();
  return fetch(apiUrl(path), {
    credentials: "include",
    ...rest,
    headers: {
      ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: isJsonBody ? JSON.stringify(body) : body,
  });
};

export const apiJson = async (path, options = {}) => {
  const res = await apiFetch(path, options);
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || (data && data.success === false)) {
    const message = (data && (data.message || data.error)) || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
};
