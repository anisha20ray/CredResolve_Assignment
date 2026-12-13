# Frontend guide

The client separates application state, feature composition, and visual primitives.

```text
App
  -> useCaseOperations
  -> AppShell
  -> Dashboard or CaseWorkspace
  -> shared UI primitives
  -> api.js
```

The dashboard exposes metrics, queue state, readiness, and scenario shortcuts. The case workspace exposes conversation, confidence, evidence, approvals, tickets, follow-ups, and the audit trail. Both surfaces use the same status labels and formatting helpers.
