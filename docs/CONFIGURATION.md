# Configuration

Configuration in environments is modeled through profiles, records, and metadata — not through config files or runtime injection.

## Profile configuration

An `EnvironmentProfile` holds the canonical configuration definition:

```typescript
createEnvironmentProfile({
  id: 'profile-staging',
  name: 'Staging',
  type: 'staging',
  description: 'Pre-production validation',
  metadata: {
    region: 'us-east-1',
    owner: 'platform-team',
  },
});
```

## Record configuration

An `EnvironmentRecord` adds instance-level context:

```typescript
createEnvironmentRecord({
  id: 'env-staging-1',
  profile,
  repository: 'repositories/my-app',
  identity: 'identity/platform-team',
  labels: {
    tier: 'staging',
    version: '2.1.0',
  },
});
```

## What configuration includes

- Environment type and status
- Variable requirements (names, required/present, secret flag)
- Tool, resource, package, build, and test requirements
- Blockers and warnings
- Metadata and labels

## What configuration excludes

- Secret values
- Runtime config file contents
- Environment variable actual values
- Infrastructure credentials
- Deployment manifests

## Validation

`validateEnvironment()` checks structural integrity:

- Required fields present
- Valid type and status enums
- No duplicate variable names or requirement ids
- Secret variables flagged appropriately

## Comparison

`compareEnvironments()` diffs two records including profile, status, repository, identity, and labels — useful for detecting configuration drift between environments.
