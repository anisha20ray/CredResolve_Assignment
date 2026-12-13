import test from "node:test";
import assert from "node:assert/strict";
import { ServiceError, invalid, notFound } from "../http/errors.js";

test("service errors preserve status and details", () => {
  const error = invalid("Invalid request", { field: "message" });
  assert.equal(error instanceof ServiceError, true);
  assert.equal(error.status, 400);
  assert.deepEqual(error.details, { field: "message" });
});

test("not found errors use a 404 status", () => {
  assert.equal(notFound("Case").status, 404);
});
