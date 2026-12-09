import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { fileURLToPath } from "url";
import { config } from "./config/env.js";

import userRouter from "./routes/user.route.js";
import productRouter from "./routes/product.route.js";
import paymentRouter from "./routes/payment.route.js";
import orderRouter from "./routes/order.route.js";
import commentRouter from "./routes/comment.route.js";
import { errorHandler, notFound } from "./middleware/error.middleware.js";

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || config.corsOrigins.includes(origin));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({ success: true, message: "ThinkFashion API is running" });
});

app.use("/api/users", userRouter);
app.use("/api/product", productRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/order", orderRouter);
app.use("/api/comment", commentRouter);

app.use(notFound);
app.use(errorHandler);

export { app };
