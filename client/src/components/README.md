# Client components

Components are grouped around the operator workflow:

- `AppShell` provides navigation and global feedback.
- `Dashboard` shows queue health and starts cases.
- `CaseWorkspace` exposes evidence, decisions, approval, validation, and ownership.
- `ui`, `icons`, and `formatters` keep visual language consistent.

State orchestration stays in `hooks/useCaseOperations.js`, so feature components remain focused on rendering and user intent.
