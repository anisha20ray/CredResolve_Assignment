# Assignment coverage map

| Requirement | Evidence in the project |
|---|---|
| Requirement gathering | `memory/requirements.js` and multi-turn messages |
| Dynamic classification | `agent.js` plus deterministic workflows |
| Autonomous investigation | `workflows/bugWorkflow.js` and `tools.js` |
| Product management | `workflows/productWorkflow.js` |
| Ownership and follow-ups | `caseService.js` ownership use cases |
| Persistent memory | file store or PostgreSQL adapter |
| Human-in-the-loop | approval states and role middleware |
| Auditability | `case_events` / timeline responses |
| Quality evaluation | server tests and `tests/evaluation` |
