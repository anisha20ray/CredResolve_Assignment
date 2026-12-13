import { Router } from "express";
import caseRoutes from "./caseRoutes.js";
import healthRoutes from "./healthRoutes.js";

const apiRoutes = Router();

apiRoutes.use("/health", healthRoutes);
apiRoutes.use("/cases", caseRoutes);

export default apiRoutes;
