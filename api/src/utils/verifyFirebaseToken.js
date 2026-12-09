import jwt from "jsonwebtoken";
import { ApiError } from "./ApiError.js";

const CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

let certCache = { certs: null, expiresAt: 0 };

const getCerts = async () => {
  if (certCache.certs && Date.now() < certCache.expiresAt) return certCache.certs;

  const response = await fetch(CERTS_URL);
  if (!response.ok) throw new ApiError(502, "Unable to fetch Google signing keys");

  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("cache-control") || "")?.[1] || 3600);
  certCache = { certs: await response.json(), expiresAt: Date.now() + maxAge * 1000 };
  return certCache.certs;
};

const verifyFirebaseIdToken = async (idToken, projectId) => {
  const decoded = jwt.decode(idToken, { complete: true });
  const cert = decoded?.header?.kid && (await getCerts())[decoded.header.kid];

  if (!cert) throw new ApiError(401, "Invalid Google ID token");

  try {
    return jwt.verify(idToken, cert, {
      algorithms: ["RS256"],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
    });
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid Google ID token");
  }
};

export { verifyFirebaseIdToken };
