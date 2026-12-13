import { semanticSearchAvailable, storageMode } from "../../store/index.js";

export function getHealth(_req, res) {
  return res.json({ ok: true, service: "issuepilot", storage: storageMode, semanticSearch: semanticSearchAvailable });
}
