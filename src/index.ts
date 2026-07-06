export type {
  CreateEnvironmentProfileInput,
  CreateEnvironmentRecordInput,
  EnvironmentComparison,
  EnvironmentDifference,
  EnvironmentHealth,
  EnvironmentProfile,
  EnvironmentReadinessReport,
  EnvironmentRecord,
  EnvironmentRequirement,
  EnvironmentStatus,
  EnvironmentType,
  EnvironmentVariable,
  HealthIssue,
  HealthSeverity,
  ReadinessCheck,
  ReadinessCheckCategory,
  RequirementCategory,
  ValidationIssue,
  ValidationResult,
} from './types.js';

export {
  ENVIRONMENT_STATUSES,
  ENVIRONMENT_TYPES,
} from './types.js';

export {
  createEnvironmentProfile,
  createEnvironmentRecord,
  updateEnvironmentStatus,
} from './environment.js';

export {
  addEnvironmentVariable,
  createEnvironmentVariable,
  getMissingRequiredVariables,
  getSecretVariables,
} from './variable.js';

export {
  addEnvironmentRequirement,
  createEnvironmentRequirement,
  getRequirementsByCategory,
  getUnsatisfiedRequirements,
} from './requirement.js';

export { calculateEnvironmentHealth } from './health.js';

export {
  createReadinessReport,
  validateReadinessReport,
} from './readiness.js';

export { compareEnvironments } from './compare.js';

export { validateEnvironment } from './validate.js';
