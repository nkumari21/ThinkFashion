import "dotenv/config";

const defaults = {
  NODE_ENV: "development",
  PORT: "8000",
  CORS_ORIGIN: "http://localhost:5173",
  CLIENT_URL: "http://localhost:5173",
  ACCESS_TOKEN_SECRET: "dev-access-token-secret",
  ACCESS_TOKEN_EXPIRY: "1d",
  REFRESH_TOKEN_SECRET: "dev-refresh-token-secret",
  REFRESH_TOKEN_EXPIRY: "10d",
};

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  const missing = ["ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET", "MONGODB_URI"].filter(
    (key) => !process.env[key]
  );
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}

for (const [key, value] of Object.entries(defaults)) {
  if (!process.env[key]) process.env[key] = value;
}

const config = {
  isProduction,
  port: Number(process.env.PORT),
  mongodbUri: process.env.MONGODB_URI,
  corsOrigins: process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean),
  clientUrl: process.env.CLIENT_URL,
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
  },
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
  seedOnStart: process.env.SEED_ON_START !== "false",
  allowDemoPayments: process.env.ALLOW_DEMO_PAYMENTS === "true",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
};

export { config };
