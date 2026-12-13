# API contract

The client only depends on JSON responses from `/api`.

| Operation | Route | Role gate |
|---|---|---|
| Create case | `POST /cases` | none |
| Continue conversation | `POST /cases/:id/messages` | none |
| Request approval | `POST /cases/:id/submit-approval` | operator, administrator |
| Approve | `POST /cases/:id/approve` | reviewer, administrator |
| Validate | `POST /cases/:id/validate` | operator, reviewer, administrator |
| Add ticket | `POST /cases/:id/tickets` | operator, administrator |
| Add follow-up | `POST /cases/:id/follow-ups` | operator, administrator |

Errors use `{ "error": "message" }` with a matching HTTP status. Service errors are normalized by one middleware boundary.
