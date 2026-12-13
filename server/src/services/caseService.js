import { randomUUID } from "node:crypto";
import {
  addEvent,
  createCase as persistCase,
  getCase,
  listCases,
  listEvents,
  updateCase
} from "../store/index.js";
import { decide } from "../agent.js";
import { executeTool } from "../tools.js";
import { validateInput } from "../guardrails.js";
import { canTransition, requireTransition } from "../workflow.js";
import { invalid, notFound } from "../http/errors.js";

const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "BLOCKED", "DONE"];

function now() {
  return new Date().toISOString();
}

function validateMessage(message) {
  const result = validateInput(message);
  if (!result.ok) throw invalid(result.error);
  return result.value;
}

async function requireCase(caseId) {
  const record = await getCase(caseId);
  if (!record) throw notFound("Case");
  return record;
}

async function withTimeline(record) {
  return { ...record, timeline: await listEvents(record.id) };
}

async function applyDecision(record, decision, messages = []) {
  const updated = await updateCase(record.id, (current) => ({
    classification: decision.classification,
    confidence: decision.confidence,
    status: decision.status,
    decisions: [...current.decisions, decision],
    actions: [...current.actions, ...decision.actions],
    facts: decision.facts || current.facts,
    artifacts: decision.artifact ? [...current.artifacts, decision.artifact] : current.artifacts,
    messages: [...current.messages, ...messages, {
      id: randomUUID(),
      role: "assistant",
      content: decision.reply,
      createdAt: now()
    }]
  }));
  return updated;
}

export async function list() {
  return listCases();
}

export async function get(caseId) {
  return withTimeline(await requireCase(caseId));
}

export async function create({ message, title }) {
  const value = validateMessage(message);
  const record = await persistCase({ title, message: value });
  const decision = await decide(record.messages, record);
  const updated = await applyDecision(record, decision);
  await addEvent(record.id, { type: "case_created", summary: "Case created and initial decision generated" });
  return { ...await withTimeline(updated), decision };
}

export async function addMessage(caseId, message) {
  const record = await requireCase(caseId);
  const value = validateMessage(message);
  const userMessage = { id: randomUUID(), role: "user", content: value, createdAt: now() };
  const decision = await decide([...record.messages, userMessage], record);
  const updated = await applyDecision(record, decision, [userMessage]);
  await addEvent(record.id, { type: "agent_turn", summary: decision.reply, metadata: { actions: decision.actions } });
  return { ...await withTimeline(updated), decision };
}

export async function submitApproval(caseId, actor) {
  const record = await requireCase(caseId);
  if (!canTransition(record.status, "NEEDS_APPROVAL")) throw invalid(`Cannot submit ${record.status} for approval`);
  const updated = await updateCase(record.id, (current) => ({
    status: "NEEDS_APPROVAL",
    actions: [...current.actions, "approval_requested"],
    approvals: [...(current.approvals || []), { type: "requested", actor, createdAt: now() }]
  }));
  await addEvent(record.id, { type: "approval_requested", summary: "Human approval requested" });
  return withTimeline(updated);
}

export async function approve(caseId, actor) {
  const record = await requireCase(caseId);
  if (!canTransition(record.status, "VALIDATING")) throw invalid(`Cannot approve a case in ${record.status}`);
  const updated = await updateCase(record.id, (current) => ({
    status: "VALIDATING",
    actions: [...current.actions, "approval_approved"],
    approvals: [...(current.approvals || []), { type: "approved", actor, createdAt: now() }]
  }));
  await addEvent(record.id, { type: "approval_granted", summary: "Human approval granted; validation started" });
  return withTimeline(updated);
}

export async function reject(caseId, actor, reason) {
  const record = await requireCase(caseId);
  if (!canTransition(record.status, "REOPENED")) throw invalid(`Cannot reject a case in ${record.status}`);
  const rejectionReason = reason || "Human reviewer requested more investigation";
  const updated = await updateCase(record.id, (current) => ({
    status: "REOPENED",
    actions: [...current.actions, "approval_rejected"],
    approvals: [...(current.approvals || []), { type: "rejected", actor, reason: rejectionReason, createdAt: now() }],
    decisions: [...current.decisions, { type: "rejection", reason: rejectionReason }]
  }));
  await addEvent(record.id, { type: "approval_rejected", summary: rejectionReason });
  return withTimeline(updated);
}

export async function validate(caseId) {
  const record = await requireCase(caseId);
  if (record.status !== "VALIDATING") throw invalid("Case must be in VALIDATING state");
  const result = await executeTool("run_tests");
  const nextStatus = result.passed ? "RESOLVED" : "REOPENED";
  const updated = await updateCase(record.id, (current) => ({
    status: nextStatus,
    actions: [...current.actions, result.passed ? "validation_passed" : "validation_failed"],
    artifacts: [...current.artifacts, { type: "validation_report", result }]
  }));
  await addEvent(record.id, {
    type: "validation_completed",
    summary: result.passed ? "Validation passed; case resolved" : "Validation failed; case reopened",
    metadata: result
  });
  return { ...await withTimeline(updated), validation: result };
}

export async function createTicket(caseId, input = {}) {
  const record = await requireCase(caseId);
  const ticket = {
    type: "engineering_ticket",
    id: `ENG-${randomUUID().slice(0, 8).toUpperCase()}`,
    title: input.title || record.title,
    description: input.description || "Generated from the approved case investigation",
    status: "OPEN"
  };
  const updated = await updateCase(record.id, (current) => ({
    artifacts: [...current.artifacts, ticket],
    actions: [...current.actions, "engineering_ticket_created"]
  }));
  await addEvent(record.id, { type: "ticket_created", summary: `${ticket.id} created for human engineering follow-up` });
  return { ...await withTimeline(updated), ticket };
}

export async function createFollowUp(caseId, input = {}) {
  const record = await requireCase(caseId);
  if (!input.message?.trim()) throw invalid("message is required");
  const followUp = {
    id: randomUUID(),
    message: input.message.trim(),
    owner: input.owner || "IssuePilot",
    dueAt: input.dueAt || null,
    status: "PENDING",
    createdAt: now()
  };
  const updated = await updateCase(record.id, (current) => ({
    followUps: [...(current.followUps || []), followUp],
    actions: [...current.actions, "follow_up_created"]
  }));
  await addEvent(record.id, { type: "follow_up_created", summary: followUp.message, metadata: followUp });
  return { ...await withTimeline(updated), followUp };
}

export async function updateTicket(caseId, ticketId, status) {
  const record = await requireCase(caseId);
  if (!TICKET_STATUSES.includes(status)) throw invalid("Invalid ticket status");
  let changed = false;
  const artifacts = record.artifacts.map((artifact) => {
    if (artifact.id !== ticketId) return artifact;
    changed = true;
    return { ...artifact, status, updatedAt: now() };
  });
  if (!changed) throw notFound("Ticket");
  const updated = await updateCase(record.id, (current) => ({
    artifacts,
    actions: [...current.actions, `ticket_${status.toLowerCase()}`]
  }));
  await addEvent(record.id, { type: "ticket_status_changed", summary: `${ticketId} moved to ${status}` });
  return withTimeline(updated);
}

export async function completeFollowUp(caseId, followUpId) {
  const record = await requireCase(caseId);
  let changed = false;
  const followUps = (record.followUps || []).map((followUp) => {
    if (followUp.id !== followUpId) return followUp;
    changed = true;
    return { ...followUp, status: "COMPLETED", completedAt: now() };
  });
  if (!changed) throw notFound("Follow-up");
  const updated = await updateCase(record.id, (current) => ({
    followUps,
    actions: [...current.actions, "follow_up_completed"]
  }));
  await addEvent(record.id, { type: "follow_up_completed", summary: "Follow-up completed" });
  return withTimeline(updated);
}

export async function reopen(caseId, reason) {
  const record = await requireCase(caseId);
  if (!canTransition(record.status, "REOPENED")) throw invalid(`Cannot reopen a case in ${record.status}`);
  const reopenReason = reason || "The delivered solution did not address the original problem";
  const updated = await updateCase(record.id, (current) => ({
    status: "REOPENED",
    actions: [...current.actions, "case_reopened"],
    decisions: [...current.decisions, { type: "reopen", reason: reopenReason }]
  }));
  await addEvent(record.id, { type: "case_reopened", summary: reopenReason });
  return withTimeline(updated);
}

export async function updateOwnership(caseId, input = {}) {
  const record = await requireCase(caseId);
  const updated = await updateCase(record.id, (current) => ({
    owner: input.owner ?? current.owner,
    dueAt: input.dueAt ?? current.dueAt,
    blockers: input.blockers ?? current.blockers,
    dependencies: input.dependencies ?? current.dependencies,
    actions: [...current.actions, "ownership_updated"]
  }));
  await addEvent(record.id, {
    type: "ownership_updated",
    summary: "Owner, due date, blockers, or dependencies updated",
    metadata: input
  });
  return withTimeline(updated);
}

export async function addCorrection(caseId, actor, correctionText) {
  const record = await requireCase(caseId);
  if (!correctionText?.trim()) throw invalid("correction is required");
  const correction = { id: randomUUID(), correction: correctionText.trim(), actor, createdAt: now() };
  const updated = await updateCase(record.id, (current) => ({
    corrections: [...(current.corrections || []), correction],
    decisions: [...current.decisions, { type: "human_correction", correction }]
  }));
  await addEvent(record.id, { type: "human_correction", summary: correction.correction, metadata: correction });
  return { ...await withTimeline(updated), correction };
}

export async function changeStatus(caseId, status) {
  const record = await requireCase(caseId);
  if (!canTransition(record.status, status)) throw invalid(`Cannot move ${record.status} to ${status}`);
  requireTransition(record.status, status);
  const updated = await updateCase(record.id, () => ({ status }));
  await addEvent(record.id, { type: "status_changed", summary: `${record.status} → ${status}` });
  return withTimeline(updated);
}
