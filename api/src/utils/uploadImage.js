import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { v2 as cloudinary } from "cloudinary";
import { config } from "../config/env.js";
import { ApiError } from "./ApiError.js";

const { cloudName, apiKey, apiSecret } = config.cloudinary;
const isCloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret);

if (isCloudinaryConfigured) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
}

const uploadDir = fileURLToPath(new URL("../../public/temp", import.meta.url));

const extensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
};

const uploadToCloudinary = async (file) => {
  const fileUri = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  try {
    const result = await cloudinary.uploader.upload(fileUri, {
      invalidate: true,
      resource_type: "auto",
      filename_override: file.originalname,
      folder: "thinkfashion",
      use_filename: true,
    });
    return result.secure_url;
  } catch (error) {
    throw new ApiError(502, error?.message || "Error uploading image");
  }
};

const saveLocally = async (file) => {
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${extensions[file.mimetype] || ""}`;
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, fileName), file.buffer);
  return `/temp/${fileName}`;
};

const toDataUri = (file) => `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;

const uploadImage = async (file) => {
  if (isCloudinaryConfigured) return uploadToCloudinary(file);
  if (process.env.VERCEL) return toDataUri(file);
  return saveLocally(file);
};

export { uploadImage, isCloudinaryConfigured };
