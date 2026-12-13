# Backend guide

The server is a modular monolith with explicit boundaries.

```text
app.js
  -> routes
  -> controllers
  -> services
  -> workflow / agent / tools
  -> store adapter
```

Routes contain URL and role wiring. Controllers translate HTTP payloads into use-case calls. Services coordinate state changes and audit events. Domain and workflow modules decide what is legal. Stores persist data without deciding business meaning.

This shape keeps the API easy to test and makes a future split into workers or separate services possible without moving HTTP concerns into domain code.
