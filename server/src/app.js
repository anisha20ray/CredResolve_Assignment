import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { requestTelemetry } from "./observability.js";
import apiRoutes from "./http/routes/index.js";
import { errorHandler, notFoundHandler } from "./http/middleware/errorHandler.js";

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "100kb" }));
app.use(requestTelemetry);

app.use("/api", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

