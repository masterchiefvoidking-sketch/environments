import { describe, expect, it } from 'vitest';
import { compareEnvironments } from '../src/compare.js';
import { createEnvironmentProfile, createEnvironmentRecord } from '../src/environment.js';
import { addEnvironmentVariable } from '../src/variable.js';

describe('compare', () => {
  const baseProfile = createEnvironmentProfile({
    id: 'profile-compare',
    name: 'Compare',
    type: 'development',
  });

  it('reports equal environments', () => {
    const left = createEnvironmentRecord({ id: 'env-left', profile: baseProfile });
    const right = createEnvironmentRecord({ id: 'env-right', profile: baseProfile });

    const comparison = compareEnvironments(left, right);

    expect(comparison.equal).toBe(true);
    expect(comparison.differences).toHaveLength(0);
  });

  it('detects profile differences', () => {
    const left = createEnvironmentRecord({ id: 'env-left', profile: baseProfile });

    const changedProfile = addEnvironmentVariable(baseProfile, {
      name: 'NODE_ENV',
      required: true,
      present: true,
      secret: false,
    });

    const right = createEnvironmentRecord({
      id: 'env-right',
      profile: changedProfile,
      status: 'ready',
    });

    const comparison = compareEnvironments(left, right);

    expect(comparison.equal).toBe(false);
    expect(comparison.differences.length).toBeGreaterThan(0);
    expect(comparison.differences.some((diff) => diff.path.includes('profile'))).toBe(
      true,
    );
  });

  it('detects status and metadata differences', () => {
    const left = createEnvironmentRecord({
      id: 'env-left',
      profile: baseProfile,
      repository: 'repositories/a',
    });

    const right = createEnvironmentRecord({
      id: 'env-right',
      profile: baseProfile,
      status: 'ready',
      repository: 'repositories/b',
    });

    const comparison = compareEnvironments(left, right);

    expect(comparison.equal).toBe(false);
    expect(comparison.differences.some((diff) => diff.path === 'status')).toBe(true);
    expect(comparison.differences.some((diff) => diff.path === 'repository')).toBe(
      true,
    );
  });
});
