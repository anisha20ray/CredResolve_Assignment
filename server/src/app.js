import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { requestTelemetry } from "./observability.js";
import caseRoutes from "./http/routes/caseRoutes.js";
import healthRoutes from "./http/routes/healthRoutes.js";
import { errorHandler, notFoundHandler } from "./http/middleware/errorHandler.js";

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "100kb" }));
app.use(requestTelemetry);

app.use("/api/health", healthRoutes);
app.use("/api/cases", caseRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

