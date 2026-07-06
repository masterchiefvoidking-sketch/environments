# Environment Model

The environments machine models runtime contexts as structured, validated data.

## Core entities

### EnvironmentProfile

A reusable definition of what an environment needs:

- Identity (`id`, `name`, `type`)
- Variables (configuration requirements)
- Requirements (tools, resources, packages, build, test)
- Blockers and warnings
- Optional metadata

### EnvironmentRecord

A concrete instance of an environment:

- Links to a profile
- Current status (`planned`, `ready`, `degraded`, `blocked`, `deprecated`, `unknown`)
- Timestamps (`createdAt`, `updatedAt`)
- Optional links to `repository` and `identity`
- Optional labels for classification

### EnvironmentVariable

Models a configuration variable without storing values:

```typescript
{
  name: 'DATABASE_URL',
  required: true,
  present: true,
  secret: true,
  description?: 'Primary database connection'
}
```

### EnvironmentRequirement

Models a dependency the environment must satisfy:

```typescript
{
  id: 'req-postgres',
  category: 'resource',
  name: 'postgres',
  required: true,
  satisfied: true,
  version?: '16'
}
```

Categories: `tool`, `resource`, `package`, `build`, `test`, `other`

### EnvironmentHealth

Aggregated health assessment:

- `score` (0–100)
- `status` (derived from issues)
- `issues` (errors, warnings, info)
- `summary` (human-readable)

### EnvironmentReadinessReport

Readiness evaluation output:

- `ready` boolean
- `status`
- `checks` (per-variable, per-requirement, blockers, warnings)
- `blockers` and `warnings` lists
- `generatedAt` timestamp

## Data flow

```
EnvironmentProfile
       │
       ▼
EnvironmentRecord ──► validateEnvironment()
       │
       ├──► calculateEnvironmentHealth()
       │
       ├──► createReadinessReport()
       │
       └──► compareEnvironments() ◄── other EnvironmentRecord
```

## Design principles

1. **Declarative** — environments describe state; they do not mutate runtime
2. **Valueless secrets** — secret names and presence only
3. **Composable** — profiles are built incrementally via add functions
4. **Inspectable** — all outputs are plain JSON-serializable objects
5. **Boundary-respecting** — no deployment, containers, or secret storage
