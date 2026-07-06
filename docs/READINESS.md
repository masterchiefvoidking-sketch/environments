# Readiness

Readiness evaluates whether an environment is prepared to run software based on modeled state.

## Evaluation dimensions

| Dimension | Source | Check |
|-----------|--------|-------|
| Required variables present | `EnvironmentVariable` | `present === true` for required vars |
| Required tools present | `EnvironmentRequirement` (tool) | `satisfied === true` |
| Required resources available | `EnvironmentRequirement` (resource) | `satisfied === true` |
| Package compatibility | `EnvironmentRequirement` (package) | `satisfied === true` |
| Build compatibility | `EnvironmentRequirement` (build) | `satisfied === true` |
| Test compatibility | `EnvironmentRequirement` (test) | `satisfied === true` |
| Known blockers | `profile.blockers` | Any blocker → not ready |
| Warnings | `profile.warnings` | Informational, does not block readiness |

## Report structure

```typescript
interface EnvironmentReadinessReport {
  environmentId: string;
  profileId: string;
  ready: boolean;
  status: EnvironmentStatus;
  checks: ReadinessCheck[];
  blockers: string[];
  warnings: string[];
  generatedAt: string;
}
```

## Ready determination

An environment is **ready** when:

1. All readiness checks pass (no failed checks)
2. No missing required variables
3. No blockers on the profile

Warnings do not prevent readiness but are included in the report.

## Status derivation

| Condition | Status |
|-----------|--------|
| Ready | `ready` |
| Errors but not fully blocked | `degraded` |
| Blockers or critical failures | `blocked` |
| Otherwise | `planned` |

## Report validation

`validateReadinessReport()` ensures internal consistency:

- Required fields present
- `ready` flag matches check outcomes
- Status aligns with readiness (no `ready: true` + `blocked` status)

## What readiness does not do

- Execute shell commands to verify tools
- Probe network endpoints for resources
- Install or resolve packages
- Run builds or tests
- Access secret values

All checks operate on declared model state. System-level verification is deferred to future integrations that feed satisfaction signals into the model.
