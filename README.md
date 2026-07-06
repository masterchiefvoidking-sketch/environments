# environments

The canonical environment management machine for the personal digital ecosystem.

**environments** models where software runs, what configuration it needs, what resources it has, and whether it is ready. It describes, validates, compares, and reports on runtime environments — without deploying software, running containers, managing secrets, or replacing CI or cloud platforms.

## What environments is

- A **modeling layer** for runtime environments (`EnvironmentRecord`, `EnvironmentProfile`)
- A **validation engine** for environment structure and consistency
- A **readiness evaluator** for required variables, tools, resources, and compatibility signals
- A **comparison tool** for diffing environment definitions across contexts
- A **health reporter** that aggregates issues into scores and statuses

## What environments is not

| Concern | Handled by | Not environments |
|---------|------------|------------------|
| Deploying software | deployment (future) | environments does not deploy |
| Running containers | containers (future) | environments does not run containers |
| Storing secrets | secrets manager (external) | environments models names and presence only |
| CI pipelines | CI provider | environments models CI as an environment type |
| Cloud provisioning | cloud provider | environments models cloud as an environment type |
| Package installation | packages | environments checks compatibility signals |
| Building artifacts | build | environments checks build compatibility signals |

## Relationship to other repositories

**Consumes** (future integrations):

- identity — who owns or operates an environment
- contracts — interface expectations
- repositories — which codebase an environment serves
- resources — required infrastructure
- packages — package compatibility
- build — build compatibility
- testing — test compatibility
- qualification — qualification gates

**Produces**:

- `EnvironmentRecord` — a concrete environment instance
- `EnvironmentProfile` — reusable environment definition
- `EnvironmentVariable` — variable requirements (no secret values)
- `EnvironmentRequirement` — tool, resource, package, build, and test requirements
- `EnvironmentHealth` — health score and issue summary
- `EnvironmentReadinessReport` — readiness evaluation with checks

## Example usage

```typescript
import {
  createEnvironmentProfile,
  createEnvironmentRecord,
  addEnvironmentVariable,
  addEnvironmentRequirement,
  validateEnvironment,
  calculateEnvironmentHealth,
  createReadinessReport,
  compareEnvironments,
} from '@ecosystem/environments';

const profile = createEnvironmentProfile({
  id: 'profile-ci',
  name: 'CI Pipeline',
  type: 'ci',
});

const withVariables = addEnvironmentVariable(profile, {
  name: 'DATABASE_URL',
  required: true,
  present: true,
  secret: true, // name and presence only — value never stored
});

const withRequirements = addEnvironmentRequirement(withVariables, {
  id: 'req-node',
  category: 'tool',
  name: 'node',
  required: true,
  satisfied: true,
  version: '>=20',
});

const record = createEnvironmentRecord({
  id: 'env-ci-main',
  profile: withRequirements,
  repository: 'repositories/my-app',
  status: 'planned',
});

const validation = validateEnvironment(record);
const health = calculateEnvironmentHealth(record);
const readiness = createReadinessReport(record);

console.log(validation.valid);   // true
console.log(health.status);      // 'ready'
console.log(readiness.ready);    // true
```

## Environment types

`local`, `development`, `test`, `ci`, `staging`, `production`, `container`, `cloud`, `offline`

## Environment statuses

`planned`, `ready`, `degraded`, `blocked`, `deprecated`, `unknown`

## Security boundary

environments **never stores secret values**. It models:

- Secret variable **names** (e.g. `DATABASE_URL`)
- Whether a secret is **required**
- Whether presence is **reported** (modeled, not fetched)

Values are always excluded from the model.

## Current limitations

- No system-level probes (no shell execution, no network checks)
- No live integration with identity, resources, packages, build, or testing repositories
- No persistence layer (in-memory/library use only)
- No deployment, container, or secrets orchestration
- Readiness checks are modeled from declared state, not runtime discovery

## Development

```bash
npm install
npm test
npm run build
npm run typecheck
npm run lint
npm audit
```

## Documentation

- [Environment Model](docs/ENVIRONMENT_MODEL.md)
- [Environment Types](docs/ENVIRONMENT_TYPES.md)
- [Configuration](docs/CONFIGURATION.md)
- [Variables](docs/VARIABLES.md)
- [Requirements](docs/REQUIREMENTS.md)
- [Readiness](docs/READINESS.md)
- [Non-Goals](docs/NON_GOALS.md)
- [Decisions](docs/DECISIONS.md)

## License

MIT
