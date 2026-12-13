# Decision log

## Modular monolith

The project keeps one deployable server because the assignment prioritizes an understandable end-to-end system. The boundaries are explicit so workers and external integrations can be added later.

## Deterministic scenario workflows

The mandatory demo scenarios need stable evidence and repeatable outcomes. Deterministic workflows handle known signals while the structured agent fallback handles general requests.

## File store default

File mode keeps setup lightweight for review and demonstration. PostgreSQL remains available for durable memory and semantic search.
