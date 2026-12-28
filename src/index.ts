import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import authRouter from "./modules/auth/routes.js";
import usersRouter from "./modules/users/routes.js";
import accountsRouter from "./modules/accounts/routes.js";
import categoriesRouter from "./modules/categories/routes.js";
import transactionsRouter from "./modules/transactions/routes.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);

// Allow only the configured frontend origins to access this API from browsers
const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Apply security headers and configure cross-origin access before the routes
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));

// Parse JSON and URL-encoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Provide a health-check endpoint
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "backend",
  });
});

// Mount each feature module under the API prefix
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/accounts", accountsRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/transactions", transactionsRouter);

// Start the HTTP server
app.listen(port, () => {
  console.log(`App running at http://localhost:${port}`);
});