import { describe, expect, it } from 'vitest';
import { createEnvironmentProfile } from '../src/environment.js';
import {
  addEnvironmentRequirement,
  createEnvironmentRequirement,
  getRequirementsByCategory,
  getUnsatisfiedRequirements,
} from '../src/requirement.js';

describe('requirement', () => {
  const baseProfile = createEnvironmentProfile({
    id: 'profile-ci',
    name: 'CI',
    type: 'ci',
  });

  it('creates and adds requirements', () => {
    const requirement = createEnvironmentRequirement({
      id: 'req-node',
      category: 'tool',
      name: 'node',
      required: true,
      satisfied: true,
      version: '>=20',
    });

    const profile = addEnvironmentRequirement(baseProfile, requirement);

    expect(profile.requirements).toHaveLength(1);
    expect(profile.requirements[0]?.name).toBe('node');
  });

  it('replaces requirements with the same id', () => {
    const first = addEnvironmentRequirement(
      baseProfile,
      createEnvironmentRequirement({
        id: 'req-build',
        category: 'build',
        name: 'build-system',
        required: true,
        satisfied: false,
      }),
    );

    const updated = addEnvironmentRequirement(
      first,
      createEnvironmentRequirement({
        id: 'req-build',
        category: 'build',
        name: 'build-system',
        required: true,
        satisfied: true,
      }),
    );

    expect(updated.requirements).toHaveLength(1);
    expect(updated.requirements[0]?.satisfied).toBe(true);
  });

  it('finds unsatisfied required requirements', () => {
    const profile = addEnvironmentRequirement(
      addEnvironmentRequirement(
        baseProfile,
        createEnvironmentRequirement({
          id: 'req-test-runner',
          category: 'test',
          name: 'vitest',
          required: true,
          satisfied: false,
        }),
      ),
      createEnvironmentRequirement({
        id: 'req-optional',
        category: 'tool',
        name: 'optional-tool',
        required: false,
        satisfied: false,
      }),
    );

    const unsatisfied = getUnsatisfiedRequirements(profile);

    expect(unsatisfied).toHaveLength(1);
    expect(unsatisfied[0]?.id).toBe('req-test-runner');
  });

  it('filters requirements by category', () => {
    const profile = addEnvironmentRequirement(
      addEnvironmentRequirement(
        baseProfile,
        createEnvironmentRequirement({
          id: 'req-package',
          category: 'package',
          name: 'app-package',
          required: true,
          satisfied: true,
        }),
      ),
      createEnvironmentRequirement({
        id: 'req-resource',
        category: 'resource',
        name: 'postgres',
        required: true,
        satisfied: true,
      }),
    );

    const packages = getRequirementsByCategory(profile, 'package');

    expect(packages).toHaveLength(1);
    expect(packages[0]?.name).toBe('app-package');
  });
});
