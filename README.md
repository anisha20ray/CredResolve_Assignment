# IssuePilot

IssuePilot is an AI-native operations command center for turning incomplete business and engineering requests into owned, reviewable outcomes.

It is aligned to the assignment scenarios: ambiguous bugs, incomplete product requirements, configuration issues that look like bugs, conflicting stakeholder requirements, and failed autonomous resolutions.

The existing behavior contract is preserved: the system gathers context, classifies a request, uses authorised evidence, proposes a resolution or PRD, pauses for approval, validates the result, and keeps ownership visible after the first decision.

## What the system does

```mermaid
flowchart LR
    A[User request] --> B[Input guardrail]
    B --> C[Case service]
    C --> D[Requirement memory]
    D --> E[Duplicate search]
    E --> F{Decision path}
    F -->|Bug| G[Bug investigation]
    F -->|Feature| H[PRD workflow]
    F -->|Configuration| I[Policy workflow]
    F -->|Unknown| J[Agent orchestration]
    G --> K[Evidence and artifact]
    H --> K
    I --> K
    J --> K
    K --> L[Output guardrail]
    L --> M[Human approval]
    M --> N[Validation]
    N --> O{Outcome}
    O -->|Passed| P[Resolved and remembered]
    O -->|Failed| Q[Reopened or escalated]
    P --> R[Follow-ups and tickets]
    Q --> R
```

## Run locally

Requirements: Node.js 20 or newer. PostgreSQL and `pgvector` are optional; the default file store keeps the demo runnable without Docker.

```powershell
Set-Location "C:\Users\jaish\OneDrive\Desktop\AnsihaAssignment"
npm install
npm run install:all
if (!(Test-Path ".\server\.env")) { Copy-Item ".\.env.example" ".\server\.env" }
npm run dev
```

Open `http://localhost:5173`. The Express API runs at `http://localhost:5000`.

```powershell
npm test --prefix server
npm run evaluate
npm run build --prefix client
```

## How a request moves through the system

```mermaid
sequenceDiagram
    actor User
    participant UI as React command center
    participant Route as Express route
    participant Controller
    participant Service as Case service
    participant Agent as Decision engine
    participant Tools as Sandbox tools
    participant Store as File/Postgres store
    User->>UI: Describe a problem
    UI->>Route: POST /api/cases
    Route->>Controller: Role check and dispatch
    Controller->>Service: create(request)
    Service->>Store: Persist initial case
    Service->>Agent: Decide with facts and history
    Agent->>Tools: Execute authorised evidence tools
    Tools-->>Agent: Evidence and results
    Agent-->>Service: Structured decision
    Service->>Store: Persist decision and audit event
    Service-->>UI: Case, classification, next question
    User->>UI: Add context or approve
    UI->>Route: Action endpoint
    Route->>Controller: Authorise request
    Controller->>Service: Apply transition
    Service->>Store: Persist new state and event
    Service-->>UI: Updated timeline
```

## Backend structure

The backend follows `route -> controller -> service -> workflow/agent -> store`.

```text
server/src/
├── http/
│   ├── controllers/       # Translate HTTP input to use cases
│   ├── middleware/        # Error normalization and cross-cutting concerns
│   ├── routes/            # URL and role wiring only
│   ├── asyncHandler.js    # Promise-to-Express adapter
│   └── errors.js          # Typed service errors
├── services/              # Case use cases and audit orchestration
├── domain/                # Shared domain status rules
├── workflows/             # Bug, product, and configuration decisions
├── memory/                # Requirement facts and duplicate detection
├── database/              # Pool and SQL schema setup
├── store/                 # File and PostgreSQL persistence adapters
├── agent.js               # Structured agent loop and fallback
├── tools.js               # Authorised sandbox registry
├── workflow.js            # State machine transitions
├── guardrails.js          # Input, tool, and output boundaries
└── app.js                 # Express composition root
```

| Layer | Owns | Does not own |
|---|---|---|
| Route | URL, verb, role middleware | Business logic |
| Controller | Request-to-use-case translation | Persistence or state rules |
| Service | Complete case action | Express response details |
| Workflow | Valid state transitions | Database writes |
| Agent | Guarded structured decisions | Production changes |
| Tool registry | Approved sandbox evidence | Arbitrary command execution |
| Store | Persistence and embeddings | Product meaning |

## Frontend structure

The client is organized by feature instead of keeping the dashboard and case workflow in one component.

```text
client/src/
├── App.jsx                   # Composition and feature selection
├── api.js                    # JSON API client
├── hooks/useCaseOperations.js# Case state and action orchestration
├── components/
│   ├── AppShell.jsx          # Navigation, header, global errors
│   ├── Dashboard.jsx         # Metrics, composer, queue, system pulse
│   ├── CaseWorkspace.jsx     # Conversation, decisions, actions, timeline
│   ├── ui.jsx                # Shared panels, buttons, badges
│   ├── icons.jsx             # Consistent inline icon set
│   └── formatters.js         # Status and date display helpers
└── styles.css                # Responsive visual system
```

## Workflow state machine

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

Invalid transitions are rejected. A failed validation never becomes `RESOLVED`; it reopens or escalates with evidence preserved.

## Assignment scenario mapping

| Scenario | Implementation path | Expected behavior |
|---|---|---|
| Ambiguous bug | `bugWorkflow.js` + requirement memory | Ask for expected, actual, and affected-user context |
| Ambiguous requirement | `productWorkflow.js` | Ask for baseline, target, users, and business impact |
| Incorrect initial classification | `configurationWorkflow.js` | Inspect approved policy and logs before calling it a bug |
| Conflicting information | Product conflict branch | Preserve both positions and request approval |
| Failed autonomous resolution | `validate` service use case | Store the test result and reopen or escalate |

## Evidence, memory, and persistence

The agent can search logs, policy, sample records, APIs, source, tests, and historical knowledge under `sandbox/`. It may propose a fix or pull request, but it never claims that production code changed.

The file store is the default local adapter. PostgreSQL adds durable cases, audit events, and `pgvector` embeddings. Duplicate detection combines semantic similarity, lexical overlap, and negation awareness.

## API surface

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Storage and semantic-search readiness |
| GET | `/api/cases` | Recent cases |
| GET | `/api/cases/:id` | Case plus audit timeline |
| POST | `/api/cases` | Create and classify a case |
| POST | `/api/cases/:id/messages` | Continue context gathering |
| POST | `/api/cases/:id/submit-approval` | Request human approval |
| POST | `/api/cases/:id/approve` | Approve and start validation |
| POST | `/api/cases/:id/reject` | Reopen for more evidence |
| POST | `/api/cases/:id/validate` | Run deterministic validation |
| POST | `/api/cases/:id/tickets` | Create an engineering handoff |
| PATCH | `/api/cases/:id/tickets/:ticketId` | Update ticket status |
| POST | `/api/cases/:id/follow-ups` | Add an ownership checkpoint |
| POST | `/api/cases/:id/follow-ups/:followUpId/complete` | Complete a checkpoint |

## Documentation

- [`docs/architecture.md`](docs/architecture.md) - system boundaries and state machine
- [`docs/demo-script.md`](docs/demo-script.md) - end-to-end demonstration steps
- [`docs/evaluation.md`](docs/evaluation.md) - deterministic evaluation scenarios
- [`docs/limitations.md`](docs/limitations.md) - known limitations and production gaps
