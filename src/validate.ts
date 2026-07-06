import {
  ENVIRONMENT_STATUSES,
  ENVIRONMENT_TYPES,
  type EnvironmentProfile,
  type EnvironmentRecord,
  type EnvironmentVariable,
  type ValidationIssue,
  type ValidationResult,
} from './types.js';

function addIssue(
  issues: ValidationIssue[],
  path: string,
  message: string,
  severity: ValidationIssue['severity'] = 'error',
): void {
  issues.push({ path, message, severity });
}

function validateVariable(
  variable: EnvironmentVariable,
  index: number,
  issues: ValidationIssue[],
): void {
  const basePath = `profile.variables[${index}]`;

  if (!variable.name.trim()) {
    addIssue(issues, `${basePath}.name`, 'Variable name is required');
  }

  if (variable.secret && variable.present) {
    addIssue(
      issues,
      `${basePath}.present`,
      'Secret variables must not indicate value presence in stored models',
      'warning',
    );
  }
}

function validateProfile(profile: EnvironmentProfile, issues: ValidationIssue[]): void {
  if (!profile.id.trim()) {
    addIssue(issues, 'profile.id', 'Profile id is required');
  }
  if (!profile.name.trim()) {
    addIssue(issues, 'profile.name', 'Profile name is required');
  }
  if (!ENVIRONMENT_TYPES.includes(profile.type)) {
    addIssue(issues, 'profile.type', `Invalid environment type: ${profile.type}`);
  }

  const variableNames = new Set<string>();
  profile.variables.forEach((variable, index) => {
    validateVariable(variable, index, issues);
    if (variableNames.has(variable.name)) {
      addIssue(
        issues,
        `profile.variables[${index}].name`,
        `Duplicate variable name: ${variable.name}`,
      );
    }
    variableNames.add(variable.name);
  });

  const requirementIds = new Set<string>();
  profile.requirements.forEach((requirement, index) => {
    if (!requirement.id.trim()) {
      addIssue(issues, `profile.requirements[${index}].id`, 'Requirement id is required');
    }
    if (!requirement.name.trim()) {
      addIssue(
        issues,
        `profile.requirements[${index}].name`,
        'Requirement name is required',
      );
    }
    if (requirementIds.has(requirement.id)) {
      addIssue(
        issues,
        `profile.requirements[${index}].id`,
        `Duplicate requirement id: ${requirement.id}`,
      );
    }
    requirementIds.add(requirement.id);
  });
}

export function validateEnvironment(record: EnvironmentRecord): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (!record.id.trim()) {
    addIssue(issues, 'id', 'Environment id is required');
  }
  if (!record.createdAt.trim()) {
    addIssue(issues, 'createdAt', 'createdAt is required');
  }
  if (!record.updatedAt.trim()) {
    addIssue(issues, 'updatedAt', 'updatedAt is required');
  }
  if (!ENVIRONMENT_STATUSES.includes(record.status)) {
    addIssue(issues, 'status', `Invalid environment status: ${record.status}`);
  }

  validateProfile(record.profile, issues);

  return {
    valid: issues.length === 0,
    issues,
  };
}
