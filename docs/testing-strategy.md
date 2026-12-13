# Testing strategy

```text
Pure unit tests
  -> guardrails, roles, duplicate scoring, facts, workflow transitions
Workflow tests
  -> bug, product, configuration, conflict, failed validation paths
Evaluation runner
  -> ten assignment cases and expected outcomes
Build checks
  -> client production bundle and server module loading
```

The evaluation runner is deterministic and does not require an OpenAI key. This makes regressions visible during architectural changes.
