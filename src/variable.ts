import type { EnvironmentProfile, EnvironmentVariable } from './types.js';

function assertVariableName(name: string): void {
  if (!name.trim()) {
    throw new Error('Environment variable name is required');
  }
}

export function createEnvironmentVariable(
  input: EnvironmentVariable,
): EnvironmentVariable {
  assertVariableName(input.name);

  return {
    name: input.name,
    required: input.required,
    present: input.present,
    secret: input.secret,
    ...(input.description !== undefined ? { description: input.description } : {}),
  };
}

export function addEnvironmentVariable(
  profile: EnvironmentProfile,
  variable: EnvironmentVariable,
): EnvironmentProfile {
  assertVariableName(variable.name);

  const existingIndex = profile.variables.findIndex(
    (item) => item.name === variable.name,
  );

  const variables =
    existingIndex >= 0
      ? profile.variables.map((item, index) =>
          index === existingIndex ? createEnvironmentVariable(variable) : item,
        )
      : [...profile.variables, createEnvironmentVariable(variable)];

  return {
    ...profile,
    variables,
  };
}

export function getMissingRequiredVariables(
  profile: EnvironmentProfile,
): EnvironmentVariable[] {
  return profile.variables.filter(
    (variable) => variable.required && !variable.present,
  );
}

export function getSecretVariables(
  profile: EnvironmentProfile,
): EnvironmentVariable[] {
  return profile.variables.filter((variable) => variable.secret);
}
