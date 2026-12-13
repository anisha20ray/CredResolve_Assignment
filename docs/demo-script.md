# Demo script

This is a short end-to-end demonstration for the local, no-Docker setup.

## Start

From PowerShell:

```powershell
Set-Location 'C:\Users\jaish\OneDrive\Desktop\AnsihaAssignment'
npm install
npm run install:all
npm run dev
```

Open `http://localhost:5173`. The server listens on `http://localhost:5000`.

## Bug path

Create a new case with:

> The collection dashboard is showing incorrect numbers.

Review the evidence, stale-cache root cause, proposed pull request, and `NEEDS_APPROVAL` status. Approve it, run validation, and inspect the audit trail. The local sandbox never changes production.

## Product path

Create a new case with:

> We need AI to improve agent productivity.

Answer the questions with:

> Support agents. The current baseline is 20 tasks per day. The target is 30 tasks per day. The business impact is reducing handling time.

The case becomes a versioned `PRD_DRAFT` with alternatives, dependencies, edge cases, acceptance criteria, success metrics, and an approval request.

## Ownership path

In any case, add a follow-up with an optional due date. Create an engineering ticket when a case is escalated or reopened, change its status, and inspect the timeline. Every action is persisted as an auditable case event.

## Configuration and recovery paths

Create a case with:

> The system is not allowing agents to call customers after 7 PM. Please fix this.

Review the approved quiet-hours policy and matching logs. The system should classify this as a configuration issue instead of immediately treating it as a software defect.

For a failed autonomous resolution, use a request that mentions failing tests. The case must preserve the failed validation evidence and reopen or escalate instead of claiming resolution.

## Deterministic verification

```powershell
npm test --prefix server
npm run evaluate
npm run build --prefix client
```
