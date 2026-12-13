# Architecture decision record

IssuePilot is intentionally a modular monolith for the assignment: one deployable API, explicit domain boundaries, deterministic sandbox integrations, and a replaceable persistence adapter.

## System boundary

```mermaid
flowchart TB
    Browser[React command center]
    API[Express composition root]
    Routes[Routes and role middleware]
    Controllers[HTTP controllers]
    Service[Case service]
    Domain[Workflow and domain rules]
    Agent[Agent decision engine]
    Memory[Requirement and duplicate memory]
    Tools[Guarded sandbox tools]
    Store[Store adapter]
    Postgres[(PostgreSQL + pgvector)]
    Files[(Local JSON file store)]
    Browser --> API --> Routes --> Controllers --> Service
    Service --> Domain
    Service --> Agent
    Agent --> Memory
    Agent --> Tools
    Service --> Store
    Store --> Postgres
    Store --> Files
```

## Request lifecycle

1. Express attaches request telemetry and parses a bounded JSON body.
2. A route applies role checks for actions such as approval, validation, and handoff.
3. The controller translates the HTTP request into a case service use case.
4. The service validates user input, loads the case, and coordinates the decision.
5. The agent gathers facts, checks duplicate memory, and chooses a deterministic workflow before using the LLM fallback.
6. Tools are checked by the tool guardrail and can read only authorised sandbox fixtures.
7. The service persists the decision, artifact, action, and audit event together at the application boundary.
8. The client renders the state, evidence, next question, approval gate, and ownership controls.

## State machine

```mermaid
stateDiagram-v2
    [*] --> GATHERING_CONTEXT
    GATHERING_CONTEXT --> CLASSIFIED
    CLASSIFIED --> INVESTIGATING
    CLASSIFIED --> PRD_DRAFT
    CLASSIFIED --> ESCALATED
    INVESTIGATING --> NEEDS_APPROVAL
    INVESTIGATING --> VALIDATING
    INVESTIGATING --> ESCALATED
    PRD_DRAFT --> NEEDS_APPROVAL
    PRD_DRAFT --> ESCALATED
    NEEDS_APPROVAL --> VALIDATING
    NEEDS_APPROVAL --> REOPENED
    NEEDS_APPROVAL --> ESCALATED
    VALIDATING --> RESOLVED
    VALIDATING --> REOPENED
    VALIDATING --> ESCALATED
    RESOLVED --> REOPENED
    ESCALATED --> REOPENED
    REOPENED --> GATHERING_CONTEXT
```

The `workflow.js` module is the source of truth for legal transitions. The case service calls it before every state-changing use case.

## Assignment design decisions

### Deterministic paths before open-ended generation

The five demonstration scenarios need repeatable outcomes. Bug, product, and configuration workflows therefore handle known evidence paths deterministically. The OpenAI agent remains available for general requests and tool calling, but it is guarded and has a deterministic fallback when no key is configured.

### Human approval is a state, not a button-only convention

Approval is persisted in the case record and audit trail. A proposed fix or PRD can move to `NEEDS_APPROVAL`, but it cannot silently become a production change. Validation is a separate state and runs after approval.

### File and PostgreSQL stores share a contract

`store/index.js` selects the adapter. Both adapters expose the same case, event, and embedding operations, which keeps the demo runnable locally while preserving a production-shaped persistence path.

### Output is evidence-first

Decisions contain classification, confidence, a concise reasoning summary, actions, evidence, facts, and an optional artifact. Hidden chain-of-thought is never returned to the client.

## Frontend boundaries

```text
App
  └── useCaseOperations
        ├── api.js
        └── AppShell
              ├── Dashboard
              └── CaseWorkspace
                    ├── conversation
                    ├── decision layer
                    ├── ownership actions
                    └── audit timeline
```

The visual system uses the same vocabulary as the domain: active work, confidence, evidence, approval, validation, ownership, and resolution. No frontend action bypasses the server state machine.

## Production gaps

- Replace demo role headers with a trusted identity gateway.
- Add distributed job execution for long-running investigations.
- Add optimistic concurrency for simultaneous reviewers.
- Add structured metrics and tracing sinks.
- Add a real pull-request provider after human approval.
