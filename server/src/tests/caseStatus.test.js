import test from "node:test";
import assert from "node:assert/strict";
import { isTerminalCase, TICKET_STATUSES } from "../domain/caseStatus.js";

test("case status helpers identify terminal outcomes", () => {
  assert.equal(isTerminalCase("RESOLVED"), true);
  assert.equal(isTerminalCase("INVESTIGATING"), false);
});

test("ticket status vocabulary is explicit", () => {
  assert.deepEqual(TICKET_STATUSES, ["OPEN", "IN_PROGRESS", "BLOCKED", "DONE"]);
});
