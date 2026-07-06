# Decisions

Architecture and design decisions for the environments engineering machine.

## D-001: Library-only, no runtime

**Decision:** environments is a TypeScript library with no server, UI, or cloud dependency.

**Rationale:** Keeps the boundary clear. Other machines import and compose; environments does not become infrastructure.

## D-002: Valueless secret modeling

**Decision:** `EnvironmentVariable` stores name, required, present, and secret flags. No value field exists.

**Rationale:** Prevents accidental secret persistence. Presence is a modeled boolean from external reporting, not a fetched value.

## D-003: Declared satisfaction over live probes

**Decision:** Requirement `satisfied` is a declared field, not the result of system execution.

**Rationale:** Safe for v1. Upstream repositories (build, testing, resources) will report satisfaction. environments aggregates; it does not probe.

## D-004: Immutable-style updates

**Decision:** `addEnvironmentVariable()` and `addEnvironmentRequirement()` return new profile objects.

**Rationale:** Predictable data flow, easy comparison, no hidden mutation.

## D-005: Nine environment types

**Decision:** Fixed union of `local`, `development`, `test`, `ci`, `staging`, `production`, `container`, `cloud`, `offline`.

**Rationale:** Covers the personal digital ecosystem without open-ended string types. Extensible via metadata if needed.

## D-006: Six environment statuses

**Decision:** Fixed union of `planned`, `ready`, `degraded`, `blocked`, `deprecated`, `unknown`.

**Rationale:** Status communicates operational state separate from type. Health and readiness derive status from issues.

## D-007: Readiness separate from health

**Decision:** `createReadinessReport()` and `calculateEnvironmentHealth()` are distinct functions with overlapping but different outputs.

**Rationale:** Readiness answers "can we proceed?" with per-check detail. Health answers "how is it doing?" with a score and issue summary.

## D-008: No persistence layer

**Decision:** No database, file store, or state management in v1.

**Rationale:** environments is a pure modeling library. Persistence belongs to consuming applications.

## D-009: ESM with NodeNext

**Decision:** TypeScript compiles to ESM with `NodeNext` module resolution.

**Rationale:** Aligns with modern Node.js and ecosystem tooling.

## D-010: Consumer repository references as strings

**Decision:** `repository` and `identity` on `EnvironmentRecord` are optional strings, not typed imports.

**Rationale:** Avoids circular dependencies between engineering machines. Future contracts will define reference formats.
