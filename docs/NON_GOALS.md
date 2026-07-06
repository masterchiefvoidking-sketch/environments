# Non-Goals

Explicit boundaries for the environments repository.

## environments will not

### Deploy software

Deployment is the responsibility of a future **deployment** engineering machine. environments describes target environments; it does not push artifacts, run rollout strategies, or manage release pipelines.

### Run containers

Container execution belongs to a future **containers** machine and runtime infrastructure. environments may model a `container` environment type but does not start, stop, or inspect containers.

### Manage secrets

Secret storage and rotation belong to dedicated secrets infrastructure. environments models secret variable names, requirements, and presence flags only. It never stores, encrypts, decrypts, or transmits secret values.

### Replace CI providers

CI systems (GitHub Actions, Jenkins, etc.) execute pipelines. environments models `ci` as an environment type and evaluates readiness from declared state. It does not define workflows, trigger jobs, or manage runners.

### Replace cloud providers

Cloud platforms provision infrastructure. environments models `cloud` as an environment type. It does not create VMs, databases, load balancers, or IAM policies.

### Act as an operating system

environments does not manage OS packages, kernel configuration, or system services.

### Act as a package manager

Package installation belongs to **packages**. environments checks package compatibility via requirement satisfaction signals.

### Provide a UI or server

This is a library. No web interface, no API server, no cloud dependency.

### Execute system-level checks (v1)

Version 0.1.0 evaluates modeled state only. Shell probes, network checks, and live discovery are intentionally excluded until safe integration patterns are established.

## What environments does instead

- Models environment structure
- Validates model integrity
- Compares environment definitions
- Calculates health from declared issues
- Produces readiness reports from declared satisfaction

These capabilities form the foundation that deployment, containers, terminal, workbench, and engineering machines will consume.
