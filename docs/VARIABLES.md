# Variables

Environment variables are modeled as requirements, not as key-value stores.

## Model

```typescript
interface EnvironmentVariable {
  name: string;
  required: boolean;
  present: boolean;
  secret: boolean;
  description?: string;
}
```

## Security boundary

**Secret values are never stored.**

For a secret variable like `DATABASE_URL`:

| Field | Stored | Example |
|-------|--------|---------|
| `name` | Yes | `DATABASE_URL` |
| `required` | Yes | `true` |
| `present` | Yes (modeled) | `true` |
| `secret` | Yes | `true` |
| `value` | **Never** | — |

The `present` field indicates whether the variable is reported as available in the target environment. For secrets, this is a modeled signal from an external source — environments does not verify or fetch values.

## Operations

- `createEnvironmentVariable()` — create a variable definition
- `addEnvironmentVariable()` — add or replace a variable on a profile
- `getMissingRequiredVariables()` — find required variables that are not present
- `getSecretVariables()` — list secret variables (names only)

## Readiness

Readiness checks evaluate:

- Required variables are present
- Optional variables are reported (informational)
- Secret variables are noted without value inspection

## Validation warnings

`validateEnvironment()` emits a warning when a secret variable has `present: true`, reminding consumers that presence of secret values should not be persisted in the model.

## Future integration

Variable requirements may be populated from:

- **contracts** — required configuration contracts
- **packages** — package-defined env requirements
- **resources** — resource connection requirements

Values will always remain outside this repository.
