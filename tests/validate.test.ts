import { describe, expect, it } from 'vitest';
import { createEnvironmentProfile, createEnvironmentRecord } from '../src/environment.js';
import { addEnvironmentVariable } from '../src/variable.js';
import { validateEnvironment } from '../src/validate.js';

describe('validate', () => {
  it('validates a well-formed environment record', () => {
    const profile = createEnvironmentProfile({
      id: 'profile-valid',
      name: 'Valid',
      type: 'local',
    });

    const record = createEnvironmentRecord({ id: 'env-valid', profile });
    const result = validateEnvironment(record);

    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it('detects duplicate variable names', () => {
    const profile = createEnvironmentProfile({
      id: 'profile-dup-vars',
      name: 'Duplicate Vars',
      type: 'test',
      variables: [
        {
          name: 'DUPLICATE',
          required: true,
          present: true,
          secret: false,
        },
        {
          name: 'DUPLICATE',
          required: false,
          present: false,
          secret: false,
        },
      ],
    });

    const record = createEnvironmentRecord({ id: 'env-dup-vars', profile });
    const result = validateEnvironment(record);

    expect(result.valid).toBe(false);
    expect(result.issues.some((issue) => issue.message.includes('Duplicate variable'))).toBe(
      true,
    );
  });

  it('warns when secret variables claim presence', () => {
    const profile = addEnvironmentVariable(
      createEnvironmentProfile({
        id: 'profile-secret',
        name: 'Secret',
        type: 'production',
      }),
      {
        name: 'API_KEY',
        required: true,
        present: true,
        secret: true,
      },
    );

    const record = createEnvironmentRecord({ id: 'env-secret', profile });
    const result = validateEnvironment(record);

    expect(result.issues.some((issue) => issue.severity === 'warning')).toBe(true);
  });
});
