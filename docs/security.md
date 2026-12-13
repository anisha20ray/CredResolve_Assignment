# Safety and security boundaries

- OpenAI credentials remain on the server.
- User input is bounded before it reaches the agent.
- Tool calls pass through an allow-list and argument guardrail.
- Tools read only files under `sandbox/`.
- Production changes are never claimed as completed by the agent.
- Approval and validation are persisted, role-gated actions.
- The demo actor defaults to an operator; production should supply identity through a trusted gateway.
