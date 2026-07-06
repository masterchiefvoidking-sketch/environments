# Requirements

Environment requirements model dependencies an environment must satisfy.

## Model

```typescript
interface EnvironmentRequirement {
  id: string;
  category: RequirementCategory;
  name: string;
  required: boolean;
  satisfied: boolean;
  description?: string;
  version?: string;
}
```

## Categories

| Category | Examples |
|----------|----------|
| `tool` | node, docker-cli, kubectl |
| `resource` | postgres, redis, s3-bucket |
| `package` | app package compatibility |
| `build` | build system, artifact availability |
| `test` | test runner, test suite compatibility |
| `other` | uncategorized requirements |

## Operations

- `createEnvironmentRequirement()` — create a requirement
- `addEnvironmentRequirement()` — add or replace on a profile
- `getUnsatisfiedRequirements()` — find required but unsatisfied items
- `getRequirementsByCategory()` — filter by category

## Satisfaction model

Requirements are **declared**, not probed. The `satisfied` field is set by upstream systems or manual input:

- **build** repository reports build compatibility → `satisfied: true`
- **testing** repository reports test compatibility → `satisfied: true`
- **resources** repository reports resource availability → `satisfied: true`

environments evaluates the declared state; it does not execute system checks.

## Readiness integration

`createReadinessReport()` generates per-requirement checks:

```
tool node is required and satisfied (version: >=20)
resource postgres is required and unsatisfied
package app is required and satisfied
build build-artifact is required and satisfied
test vitest is required and satisfied
```

Failed required checks contribute to `ready: false`.

## Health integration

Unsatisfied required requirements produce error-level health issues and reduce the health score.

## Future integration

| Repository | Requirement source |
|------------|-------------------|
| packages | Package compatibility |
| build | Build artifact compatibility |
| testing | Test suite compatibility |
| resources | Resource availability |
| qualification | Qualification gate status |
