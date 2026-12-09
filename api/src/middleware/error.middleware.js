import mongoose from "mongoose";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const normalizeError = (err) => {
  if (err instanceof ApiError) return err;
  if (err instanceof mongoose.Error.CastError) {
    return new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return new ApiError(400, messages.join(", ") || err.message, messages);
  }
  if (err?.code === 11000) {
    const fields = Object.keys(err.keyValue || {}).join(", ");
    return new ApiError(409, `Duplicate value for ${fields || "unique field"}`);
  }
  if (err instanceof multer.MulterError) return new ApiError(400, err.message);
  if (err?.type === "entity.parse.failed") return new ApiError(400, "Malformed JSON body");
  if (err?.type === "entity.too.large") return new ApiError(413, "Request body too large");
  return new ApiError(err?.statusCode || err?.status || 500, err?.message || "Internal Server Error");
};

export const errorHandler = (err, req, res, next) => {
  const apiError = normalizeError(err);
  const statusCode = apiError.statusCode >= 400 && apiError.statusCode < 600 ? apiError.statusCode : 500;

  if (statusCode >= 500) console.error(err);

  if (res.headersSent) return next(err);

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 && process.env.NODE_ENV === "production" ? "Internal Server Error" : apiError.message,
    statusCode,
    errors: apiError.errors || [],
  });
};
