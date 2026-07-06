import { describe, expect, it } from 'vitest';
import { createEnvironmentProfile } from '../src/environment.js';
import {
  addEnvironmentVariable,
  createEnvironmentVariable,
  getMissingRequiredVariables,
  getSecretVariables,
} from '../src/variable.js';

describe('variable', () => {
  const baseProfile = createEnvironmentProfile({
    id: 'profile-test',
    name: 'Test',
    type: 'test',
  });

  it('creates and adds environment variables', () => {
    const variable = createEnvironmentVariable({
      name: 'DATABASE_URL',
      required: true,
      present: true,
      secret: true,
      description: 'Database connection (name only)',
    });

    const profile = addEnvironmentVariable(baseProfile, variable);

    expect(profile.variables).toHaveLength(1);
    expect(profile.variables[0]).toMatchObject({
      name: 'DATABASE_URL',
      required: true,
      present: true,
      secret: true,
    });
  });

  it('replaces an existing variable with the same name', () => {
    const first = addEnvironmentVariable(
      baseProfile,
      createEnvironmentVariable({
        name: 'API_KEY',
        required: true,
        present: false,
        secret: true,
      }),
    );

    const updated = addEnvironmentVariable(
      first,
      createEnvironmentVariable({
        name: 'API_KEY',
        required: true,
        present: true,
        secret: true,
      }),
    );

    expect(updated.variables).toHaveLength(1);
    expect(updated.variables[0]?.present).toBe(true);
  });

  it('finds missing required variables', () => {
    const profile = addEnvironmentVariable(
      addEnvironmentVariable(
        baseProfile,
        createEnvironmentVariable({
          name: 'REQUIRED_MISSING',
          required: true,
          present: false,
          secret: false,
        }),
      ),
      createEnvironmentVariable({
        name: 'OPTIONAL_MISSING',
        required: false,
        present: false,
        secret: false,
      }),
    );

    const missing = getMissingRequiredVariables(profile);

    expect(missing).toHaveLength(1);
    expect(missing[0]?.name).toBe('REQUIRED_MISSING');
  });

  it('lists secret variables without storing values', () => {
    const profile = addEnvironmentVariable(
      baseProfile,
      createEnvironmentVariable({
        name: 'TOKEN',
        required: true,
        present: true,
        secret: true,
      }),
    );

    const secrets = getSecretVariables(profile);

    expect(secrets).toHaveLength(1);
    expect(secrets[0]).not.toHaveProperty('value');
  });

  it('rejects empty variable names', () => {
    expect(() =>
      createEnvironmentVariable({
        name: '  ',
        required: false,
        present: false,
        secret: false,
      }),
    ).toThrow('Environment variable name is required');
  });
});
