import test from "node:test";
import assert from "node:assert/strict";
import { create, get } from "../services/caseService.js";

test("case service rejects empty input before persistence", async () => {
  await assert.rejects(() => create({ message: "" }), /A non-empty request is required/);
});

test("case service reports missing cases consistently", async () => {
  await assert.rejects(() => get("missing-case"), /Case not found/);
});
