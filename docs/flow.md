# End-to-end flow

## 1. Intake

The operator submits one natural-language message. The input guardrail rejects empty or oversized messages before a case is written.

## 2. Context and memory

The agent combines the conversation with remembered facts, identifies missing context, and checks historical cases for duplicates. Negation is preserved so opposite reports do not collapse into one issue.

## 3. Decision path

Known assignment scenarios use deterministic workflows for repeatability. The bug path gathers logs, records, API evidence, source, knowledge, reproduction, and tests. The product path builds a structured PRD only when the requirement is measurable. The configuration path checks policy and matching logs.

## 4. Review and validation

The system stores the evidence and proposes a next action. Human approval is required before validation. A passing validation resolves the case; a failure reopens or escalates it.

## 5. Ownership

Tickets, follow-ups, blockers, due dates, approvals, and audit events remain on the case after the first decision. This keeps responsibility visible instead of ending the workflow at classification.
