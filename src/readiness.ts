import type {
  EnvironmentReadinessReport,
  EnvironmentRecord,
  EnvironmentStatus,
  ReadinessCheck,
} from './types.js';
import { calculateEnvironmentHealth } from './health.js';
import { getRequirementsByCategory } from './requirement.js';
import { getMissingRequiredVariables } from './variable.js';

function deriveReadinessStatus(
  ready: boolean,
  healthStatus: EnvironmentStatus,
): EnvironmentStatus {
  if (ready) {
    return 'ready';
  }
  if (healthStatus === 'blocked') {
    return 'blocked';
  }
  if (healthStatus === 'degraded') {
    return 'degraded';
  }
  return 'planned';
}

function buildVariableChecks(record: EnvironmentRecord): ReadinessCheck[] {
  return record.profile.variables.map((variable) => {
    const passed = !variable.required || variable.present;
    const requirement = variable.required ? 'required' : 'optional';
    const presence = variable.present ? 'present' : 'missing';
    const secretNote = variable.secret ? ' (secret name only; value not stored)' : '';

    return {
      id: `variable:${variable.name}`,
      name: variable.name,
      category: 'variable',
      passed,
      message: `Variable ${variable.name} is ${requirement} and ${presence}${secretNote}`,
    };
  });
}

function buildRequirementChecks(
  record: EnvironmentRecord,
  category: ReadinessCheck['category'],
): ReadinessCheck[] {
  if (category === 'variable' || category === 'blocker' || category === 'warning') {
    return [];
  }

  return getRequirementsByCategory(record.profile, category).map((requirement) => {
    const passed = !requirement.required || requirement.satisfied;
    const requirementLabel = requirement.required ? 'required' : 'optional';
    const state = requirement.satisfied ? 'satisfied' : 'unsatisfied';
    const version = requirement.version ? ` (version: ${requirement.version})` : '';

    return {
      id: `requirement:${requirement.id}`,
      name: requirement.name,
      category,
      passed,
      message: `${category} ${requirement.name} is ${requirementLabel} and ${state}${version}`,
    };
  });
}

export function createReadinessReport(
  record: EnvironmentRecord,
): EnvironmentReadinessReport {
  const health = calculateEnvironmentHealth(record);
  const checks: ReadinessCheck[] = [
    ...buildVariableChecks(record),
    ...buildRequirementChecks(record, 'tool'),
    ...buildRequirementChecks(record, 'resource'),
    ...buildRequirementChecks(record, 'package'),
    ...buildRequirementChecks(record, 'build'),
    ...buildRequirementChecks(record, 'test'),
  ];

  for (const blocker of record.profile.blockers) {
    checks.push({
      id: `blocker:${blocker}`,
      name: blocker,
      category: 'blocker',
      passed: false,
      message: blocker,
    });
  }

  for (const warning of record.profile.warnings) {
    checks.push({
      id: `warning:${warning}`,
      name: warning,
      category: 'warning',
      passed: true,
      message: warning,
    });
  }

  const failedChecks = checks.filter((check) => !check.passed);
  const ready =
    failedChecks.length === 0 &&
    getMissingRequiredVariables(record.profile).length === 0 &&
    record.profile.blockers.length === 0;

  return {
    environmentId: record.id,
    profileId: record.profile.id,
    ready,
    status: deriveReadinessStatus(ready, health.status),
    checks,
    blockers: [...record.profile.blockers],
    warnings: [...record.profile.warnings],
    generatedAt: new Date().toISOString(),
  };
}

export function validateReadinessReport(
  report: EnvironmentReadinessReport,
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  if (!report.environmentId.trim()) {
    issues.push('environmentId is required');
  }
  if (!report.profileId.trim()) {
    issues.push('profileId is required');
  }
  if (!report.generatedAt.trim()) {
    issues.push('generatedAt is required');
  }

  const failedChecks = report.checks.filter((check) => !check.passed);
  const expectedReady =
    failedChecks.length === 0 && report.blockers.length === 0;

  if (report.ready !== expectedReady) {
    issues.push(
      `ready flag (${String(report.ready)}) does not match check outcomes`,
    );
  }

  if (report.ready && report.status === 'blocked') {
    issues.push('ready report cannot have blocked status');
  }

  if (!report.ready && report.status === 'ready') {
    issues.push('not-ready report cannot have ready status');
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
