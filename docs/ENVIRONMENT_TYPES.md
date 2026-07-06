# Environment Types

environments supports nine environment types representing distinct runtime contexts.

## Types

| Type | Purpose |
|------|---------|
| `local` | Developer workstation or personal machine |
| `development` | Shared or persistent development environment |
| `test` | Automated or manual testing context |
| `ci` | Continuous integration pipeline environment |
| `staging` | Pre-production validation environment |
| `production` | Live production environment |
| `container` | Containerized runtime (modeled, not executed) |
| `cloud` | Cloud-hosted environment (modeled, not provisioned) |
| `offline` | Air-gapped or disconnected environment |

## Usage guidance

- A single codebase may have multiple environment records of different types
- Type affects readiness expectations (e.g. `production` typically has stricter requirements)
- Type does not imply infrastructure — a `container` type describes a container context without running one
- Type is set at profile creation and should not change for a given profile id

## Type vs status

| Concept | Question answered |
|---------|-------------------|
| **Type** | What kind of environment is this? |
| **Status** | What is the current operational state? |

Example: a `ci` environment with status `blocked` because a required tool is unsatisfied.

## Future integration

Environment types will map to expectations from:

- **testing** — test compatibility per type
- **build** — build artifact requirements per type
- **qualification** — qualification gates per type
- **deployment** — deployment targets per type (future)
