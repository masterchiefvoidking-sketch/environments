import { describe, expect, it } from 'vitest';
import { createEnvironmentProfile, createEnvironmentRecord } from '../src/environment.js';
import { calculateEnvironmentHealth } from '../src/health.js';
import { addEnvironmentRequirement } from '../src/requirement.js';
import { addEnvironmentVariable } from '../src/variable.js';

describe('health', () => {
  it('reports healthy when all requirements are satisfied', () => {
    let profile = createEnvironmentProfile({
      id: 'profile-ready',
      name: 'Ready',
      type: 'staging',
    });

    profile = addEnvironmentVariable(profile, {
      name: 'DATABASE_URL',
      required: true,
      present: true,
      secret: true,
    });

    profile = addEnvironmentRequirement(profile, {
      id: 'req-node',
      category: 'tool',
      name: 'node',
      required: true,
      satisfied: true,
    });

    const record = createEnvironmentRecord({ id: 'env-ready', profile });
    const health = calculateEnvironmentHealth(record);

    expect(health.status).toBe('ready');
    expect(health.score).toBe(100);
    expect(health.issues).toHaveLength(0);
  });

  it('reports blocked when required items are missing', () => {
    let profile = createEnvironmentProfile({
      id: 'profile-blocked',
      name: 'Blocked',
      type: 'production',
      blockers: ['Manual approval pending'],
    });

    profile = addEnvironmentVariable(profile, {
      name: 'API_KEY',
      required: true,
      present: false,
      secret: true,
    });

    profile = addEnvironmentRequirement(profile, {
      id: 'req-build',
      category: 'build',
      name: 'build-artifact',
      required: true,
      satisfied: false,
    });

    const record = createEnvironmentRecord({ id: 'env-blocked', profile });
    const health = calculateEnvironmentHealth(record);

    expect(health.status).toBe('blocked');
    expect(health.score).toBeLessThan(100);
    expect(health.issues.some((issue) => issue.category === 'variable')).toBe(true);
    expect(health.issues.some((issue) => issue.category === 'build')).toBe(true);
    expect(health.issues.some((issue) => issue.category === 'blocker')).toBe(true);
  });

  it('reports degraded when only warnings are present', () => {
    const profile = createEnvironmentProfile({
      id: 'profile-degraded',
      name: 'Degraded',
      type: 'development',
      warnings: ['Using non-production package versions'],
    });

    const record = createEnvironmentRecord({ id: 'env-degraded', profile });
    const health = calculateEnvironmentHealth(record);

    expect(health.status).toBe('degraded');
    expect(health.issues).toHaveLength(1);
  });
});
