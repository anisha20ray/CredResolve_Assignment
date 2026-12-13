# HTTP layer

The HTTP layer is deliberately thin:

- `routes/` owns endpoint registration and role middleware.
- `controllers/` owns request-to-service translation.
- `middleware/` owns async errors and normalized responses.
- `errors.js` provides the typed error contract shared by services and middleware.

No controller decides whether a case transition is legal. That belongs to the service and workflow layers.
