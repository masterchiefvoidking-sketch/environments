/**
 * Canonical types for the environments engineering machine.
 */

export const ENVIRONMENT_TYPES = [
  'local',
  'development',
  'test',
  'ci',
  'staging',
  'production',
  'container',
  'cloud',
  'offline',
] as const;

export type EnvironmentType = (typeof ENVIRONMENT_TYPES)[number];

export const ENVIRONMENT_STATUSES = [
  'planned',
  'ready',
  'degraded',
  'blocked',
  'deprecated',
  'unknown',
] as const;

export type EnvironmentStatus = (typeof ENVIRONMENT_STATUSES)[number];

export type RequirementCategory =
  | 'tool'
  | 'resource'
  | 'package'
  | 'build'
  | 'test'
  | 'other';

export type ReadinessCheckCategory =
  | 'variable'
  | 'tool'
  | 'resource'
  | 'package'
  | 'build'
  | 'test'
  | 'blocker'
  | 'warning';

export type HealthSeverity = 'error' | 'warning' | 'info';

/**
 * Models a variable requirement without storing secret values.
 */
export interface EnvironmentVariable {
  name: string;
  required: boolean;
  present: boolean;
  secret: boolean;
  description?: string;
}

export interface EnvironmentRequirement {
  id: string;
  category: RequirementCategory;
  name: string;
  required: boolean;
  satisfied: boolean;
  description?: string;
  version?: string;
}

export interface EnvironmentProfile {
  id: string;
  name: string;
  type: EnvironmentType;
  description?: string;
  variables: EnvironmentVariable[];
  requirements: EnvironmentRequirement[];
  blockers: string[];
  warnings: string[];
  metadata?: Record<string, string>;
}

export interface EnvironmentRecord {
  id: string;
  profile: EnvironmentProfile;
  status: EnvironmentStatus;
  createdAt: string;
  updatedAt: string;
  repository?: string;
  identity?: string;
  labels?: Record<string, string>;
}

export interface HealthIssue {
  severity: HealthSeverity;
  category: string;
  message: string;
}

export interface EnvironmentHealth {
  score: number;
  status: EnvironmentStatus;
  issues: HealthIssue[];
  summary: string;
}

export interface ReadinessCheck {
  id: string;
  name: string;
  category: ReadinessCheckCategory;
  passed: boolean;
  message: string;
}

export interface EnvironmentReadinessReport {
  environmentId: string;
  profileId: string;
  ready: boolean;
  status: EnvironmentStatus;
  checks: ReadinessCheck[];
  blockers: string[];
  warnings: string[];
  generatedAt: string;
}

export interface ValidationIssue {
  path: string;
  message: string;
  severity: HealthSeverity;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface EnvironmentDifference {
  path: string;
  left: unknown;
  right: unknown;
  kind: 'added' | 'removed' | 'changed';
}

export interface EnvironmentComparison {
  leftId: string;
  rightId: string;
  equal: boolean;
  differences: EnvironmentDifference[];
}

export interface CreateEnvironmentProfileInput {
  id: string;
  name: string;
  type: EnvironmentType;
  description?: string;
  variables?: EnvironmentVariable[];
  requirements?: EnvironmentRequirement[];
  blockers?: string[];
  warnings?: string[];
  metadata?: Record<string, string>;
}

export interface CreateEnvironmentRecordInput {
  id: string;
  profile: EnvironmentProfile;
  status?: EnvironmentStatus;
  repository?: string;
  identity?: string;
  labels?: Record<string, string>;
  createdAt?: string;
  updatedAt?: string;
}
