import { Router } from "express";
import { semanticSearchAvailable, storageMode } from "../../store/index.js";

const router = Router();

router.get("/", (_req, res) => res.json({
  ok: true,
  service: "issuepilot",
  storage: storageMode,
  semanticSearch: semanticSearchAvailable
}));

export default router;
