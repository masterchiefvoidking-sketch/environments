import type { EnvironmentProfile, EnvironmentRequirement } from './types.js';

function assertRequirementId(id: string): void {
  if (!id.trim()) {
    throw new Error('Environment requirement id is required');
  }
}

export function createEnvironmentRequirement(
  input: EnvironmentRequirement,
): EnvironmentRequirement {
  assertRequirementId(input.id);
  if (!input.name.trim()) {
    throw new Error('Environment requirement name is required');
  }

  return {
    id: input.id,
    category: input.category,
    name: input.name,
    required: input.required,
    satisfied: input.satisfied,
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.version !== undefined ? { version: input.version } : {}),
  };
}

export function addEnvironmentRequirement(
  profile: EnvironmentProfile,
  requirement: EnvironmentRequirement,
): EnvironmentProfile {
  assertRequirementId(requirement.id);

  const existingIndex = profile.requirements.findIndex(
    (item) => item.id === requirement.id,
  );

  const requirements =
    existingIndex >= 0
      ? profile.requirements.map((item, index) =>
          index === existingIndex
            ? createEnvironmentRequirement(requirement)
            : item,
        )
      : [...profile.requirements, createEnvironmentRequirement(requirement)];

  return {
    ...profile,
    requirements,
  };
}

export function getUnsatisfiedRequirements(
  profile: EnvironmentProfile,
): EnvironmentRequirement[] {
  return profile.requirements.filter(
    (requirement) => requirement.required && !requirement.satisfied,
  );
}

export function getRequirementsByCategory(
  profile: EnvironmentProfile,
  category: EnvironmentRequirement['category'],
): EnvironmentRequirement[] {
  return profile.requirements.filter(
    (requirement) => requirement.category === category,
  );
}
