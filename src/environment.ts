import type {
  CreateEnvironmentProfileInput,
  CreateEnvironmentRecordInput,
  EnvironmentProfile,
  EnvironmentRecord,
  EnvironmentStatus,
} from './types.js';

function cloneProfile(profile: EnvironmentProfile): EnvironmentProfile {
  return {
    ...profile,
    variables: [...profile.variables],
    requirements: [...profile.requirements],
    blockers: [...profile.blockers],
    warnings: [...profile.warnings],
    ...(profile.metadata !== undefined ? { metadata: { ...profile.metadata } } : {}),
  };
}

export function createEnvironmentProfile(
  input: CreateEnvironmentProfileInput,
): EnvironmentProfile {
  if (!input.id.trim()) {
    throw new Error('Environment profile id is required');
  }
  if (!input.name.trim()) {
    throw new Error('Environment profile name is required');
  }

  return {
    id: input.id,
    name: input.name,
    type: input.type,
    ...(input.description !== undefined ? { description: input.description } : {}),
    variables: input.variables ? [...input.variables] : [],
    requirements: input.requirements ? [...input.requirements] : [],
    blockers: input.blockers ? [...input.blockers] : [],
    warnings: input.warnings ? [...input.warnings] : [],
    ...(input.metadata !== undefined ? { metadata: { ...input.metadata } } : {}),
  };
}

export function createEnvironmentRecord(
  input: CreateEnvironmentRecordInput,
): EnvironmentRecord {
  if (!input.id.trim()) {
    throw new Error('Environment record id is required');
  }

  const now = new Date().toISOString();
  const createdAt = input.createdAt ?? now;
  const updatedAt = input.updatedAt ?? createdAt;

  return {
    id: input.id,
    profile: cloneProfile(input.profile),
    status: input.status ?? 'planned',
    createdAt,
    updatedAt,
    ...(input.repository !== undefined ? { repository: input.repository } : {}),
    ...(input.identity !== undefined ? { identity: input.identity } : {}),
    ...(input.labels !== undefined ? { labels: { ...input.labels } } : {}),
  };
}

export function updateEnvironmentStatus(
  record: EnvironmentRecord,
  status: EnvironmentStatus,
): EnvironmentRecord {
  return {
    ...record,
    status,
    updatedAt: new Date().toISOString(),
  };
}
