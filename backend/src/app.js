import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { adminRoutes } from "./routes/adminRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { companyRoutes } from "./routes/companyRoutes.js";
import { emissionRoutes } from "./routes/emissionRoutes.js";
import { marketplaceRoutes } from "./routes/marketplaceRoutes.js";
import { transactionRoutes } from "./routes/transactionRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: "1mb" }));

  if (env.nodeEnv !== "test") {
    app.use(morgan("dev"));
  }

  app.get("/health", (_req, res) => {
    res.json({
      success: true,
      name: "CarbonChain API",
      creditDefinition: "1 Carbon Credit = 1 metric ton of CO2 equivalent (tCO2e)",
      limitation:
        "Academic prototype only. It does not issue officially certified carbon credits or connect to a regulated registry."
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/companies", companyRoutes);
  app.use("/api/emissions", emissionRoutes);
  app.use("/api/marketplace", marketplaceRoutes);
  app.use("/api/transactions", transactionRoutes);
  app.use("/api/admin", adminRoutes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
