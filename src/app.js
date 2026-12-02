require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const path = require("path");

const apiRoutes = require("./routes");

const {
  generalLimiter,
} = require("./middlewares/rate-limit.middleware");

const {
  notFound,
} = require("./middlewares/not-found.middleware");

const {
  errorHandler,
} = require("./middlewares/error.middleware");

const app = express();

if (process.env.TRUST_PROXY === "true") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

const isProduction = process.env.NODE_ENV === "production";

const allowedOrigins = (
  process.env.FRONTEND_URL ||
  "http://localhost:5173,http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const isLocalDevOrigin = (origin) =>
  !isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);

console.log("Allowed frontend origins:", allowedOrigins);

app.use(
  cors({
    origin(origin, callback) {
      const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : origin;

      if (
        !normalizedOrigin ||
        allowedOrigins.includes(normalizedOrigin) ||
        isLocalDevOrigin(normalizedOrigin)
      ) {
        return callback(null, true);
      }

      return callback(
        new Error(`Origin not allowed by CORS: ${origin}`)
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    exposedHeaders: [
      "X-Guest-Token",
    ],
  })
);

app.use(express.json({ limit: "10mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

app.use(cookieParser());

app.use(compression());

app.use(
  "/uploads",
  express.static(
    path.join(process.cwd(), "uploads"),
    {
      index: false,
      dotfiles: "deny",
    }
  )
);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BIXZO API is running",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/v1", generalLimiter);

app.use("/api/v1", apiRoutes);

app.use(notFound);

app.use(errorHandler);

module.exports = app;
