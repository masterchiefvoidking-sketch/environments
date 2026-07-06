import type {
  EnvironmentHealth,
  EnvironmentRecord,
  EnvironmentStatus,
  HealthIssue,
} from './types.js';
import { getMissingRequiredVariables } from './variable.js';
import { getUnsatisfiedRequirements } from './requirement.js';

function deriveStatusFromIssues(issues: HealthIssue[]): EnvironmentStatus {
  if (issues.some((issue) => issue.severity === 'error')) {
    return 'blocked';
  }
  if (issues.some((issue) => issue.severity === 'warning')) {
    return 'degraded';
  }
  return 'ready';
}

function calculateScore(issues: HealthIssue[]): number {
  let score = 100;

  for (const issue of issues) {
    if (issue.severity === 'error') {
      score -= 25;
    } else if (issue.severity === 'warning') {
      score -= 10;
    } else {
      score -= 2;
    }
  }

  return Math.max(0, Math.min(100, score));
}

export function calculateEnvironmentHealth(
  record: EnvironmentRecord,
): EnvironmentHealth {
  const issues: HealthIssue[] = [];
  const { profile } = record;

  for (const variable of getMissingRequiredVariables(profile)) {
    issues.push({
      severity: 'error',
      category: 'variable',
      message: `Required variable "${variable.name}" is not present`,
    });
  }

  for (const requirement of getUnsatisfiedRequirements(profile)) {
    issues.push({
      severity: 'error',
      category: requirement.category,
      message: `Required ${requirement.category} "${requirement.name}" is not satisfied`,
    });
  }

  for (const blocker of profile.blockers) {
    issues.push({
      severity: 'error',
      category: 'blocker',
      message: blocker,
    });
  }

  for (const warning of profile.warnings) {
    issues.push({
      severity: 'warning',
      category: 'warning',
      message: warning,
    });
  }

  if (record.status === 'deprecated') {
    issues.push({
      severity: 'warning',
      category: 'status',
      message: 'Environment is deprecated',
    });
  }

  const status = deriveStatusFromIssues(issues);
  const score = calculateScore(issues);

  let summary: string;
  if (issues.length === 0) {
    summary = 'Environment is healthy with no outstanding issues';
  } else {
    const errors = issues.filter((issue) => issue.severity === 'error').length;
    const warnings = issues.filter((issue) => issue.severity === 'warning').length;
    summary = `Environment has ${errors} error(s) and ${warnings} warning(s)`;
  }

  return {
    score,
    status,
    issues,
    summary,
  };
}
