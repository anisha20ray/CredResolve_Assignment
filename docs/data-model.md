# Case data model

```text
Case
├── messages[]       conversation turns
├── facts[]          gathered requirement facts
├── decisions[]      structured agent decisions
├── artifacts[]      PRDs, investigations, tickets, validation reports
├── approvals[]      request, approval, rejection records
├── followUps[]      ownership checkpoints
├── corrections[]    human feedback
└── timeline[]       append-only audit events
```

The model is intentionally additive. New agent turns append messages and decisions; they do not overwrite prior evidence or silently discard conflicting positions.
