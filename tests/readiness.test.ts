import { describe, expect, it } from 'vitest';
import { createEnvironmentProfile, createEnvironmentRecord } from '../src/environment.js';
import {
  createReadinessReport,
  validateReadinessReport,
} from '../src/readiness.js';
import { addEnvironmentRequirement } from '../src/requirement.js';
import { addEnvironmentVariable } from '../src/variable.js';

describe('readiness', () => {
  it('creates a ready report when all modeled checks pass', () => {
    let profile = createEnvironmentProfile({
      id: 'profile-readiness',
      name: 'Readiness',
      type: 'ci',
    });

    profile = addEnvironmentVariable(profile, {
      name: 'CI',
      required: true,
      present: true,
      secret: false,
    });

    profile = addEnvironmentRequirement(profile, {
      id: 'req-test',
      category: 'test',
      name: 'vitest',
      required: true,
      satisfied: true,
    });

    profile = addEnvironmentRequirement(profile, {
      id: 'req-package',
      category: 'package',
      name: 'app',
      required: true,
      satisfied: true,
    });

    const record = createEnvironmentRecord({ id: 'env-readiness', profile });
    const report = createReadinessReport(record);

    expect(report.ready).toBe(true);
    expect(report.status).toBe('ready');
    expect(report.checks.some((check) => check.category === 'variable')).toBe(true);
    expect(report.checks.some((check) => check.category === 'test')).toBe(true);
    expect(validateReadinessReport(report).valid).toBe(true);
  });

  it('creates a not-ready report with blockers and failed checks', () => {
    let profile = createEnvironmentProfile({
      id: 'profile-not-ready',
      name: 'Not Ready',
      type: 'production',
      blockers: ['Change window closed'],
      warnings: ['Certificate expires soon'],
    });

    profile = addEnvironmentVariable(profile, {
      name: 'DATABASE_URL',
      required: true,
      present: false,
      secret: true,
    });

    profile = addEnvironmentRequirement(profile, {
      id: 'req-resource',
      category: 'resource',
      name: 'database',
      required: true,
      satisfied: false,
    });

    const record = createEnvironmentRecord({ id: 'env-not-ready', profile });
    const report = createReadinessReport(record);

    expect(report.ready).toBe(false);
    expect(report.status).toBe('blocked');
    expect(report.blockers).toContain('Change window closed');
    expect(report.warnings).toContain('Certificate expires soon');
    expect(report.checks.filter((check) => !check.passed).length).toBeGreaterThan(0);
    expect(validateReadinessReport(report).valid).toBe(true);
  });

  it('validates inconsistent readiness reports', () => {
    const report = createReadinessReport(
      createEnvironmentRecord({
        id: 'env-invalid-report',
        profile: createEnvironmentProfile({
          id: 'profile-invalid',
          name: 'Invalid',
          type: 'test',
        }),
      }),
    );

    const inconsistent = {
      ...report,
      ready: true,
      status: 'blocked' as const,
      checks: report.checks.map((check) => ({ ...check, passed: false })),
    };

    const validation = validateReadinessReport(inconsistent);

    expect(validation.valid).toBe(false);
    expect(validation.issues.length).toBeGreaterThan(0);
  });
});
