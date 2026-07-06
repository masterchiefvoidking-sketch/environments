import { describe, expect, it } from 'vitest';
import {
  createEnvironmentProfile,
  createEnvironmentRecord,
  updateEnvironmentStatus,
} from '../src/environment.js';

describe('environment', () => {
  const profile = createEnvironmentProfile({
    id: 'profile-dev',
    name: 'Development',
    type: 'development',
  });

  it('creates an environment profile with defaults', () => {
    expect(profile).toMatchObject({
      id: 'profile-dev',
      name: 'Development',
      type: 'development',
      variables: [],
      requirements: [],
      blockers: [],
      warnings: [],
    });
  });

  it('creates an environment record from a profile', () => {
    const record = createEnvironmentRecord({
      id: 'env-dev-1',
      profile,
      repository: 'repositories/app',
      identity: 'identity/user',
    });

    expect(record.id).toBe('env-dev-1');
    expect(record.status).toBe('planned');
    expect(record.profile).not.toBe(profile);
    expect(record.profile.id).toBe('profile-dev');
    expect(record.repository).toBe('repositories/app');
    expect(record.identity).toBe('identity/user');
    expect(record.createdAt).toBeTruthy();
    expect(record.updatedAt).toBeTruthy();
  });

  it('rejects empty profile id', () => {
    expect(() =>
      createEnvironmentProfile({
        id: ' ',
        name: 'Invalid',
        type: 'local',
      }),
    ).toThrow('Environment profile id is required');
  });

  it('rejects empty record id', () => {
    expect(() =>
      createEnvironmentRecord({
        id: '',
        profile,
      }),
    ).toThrow('Environment record id is required');
  });

  it('updates environment status and timestamp', () => {
    const record = createEnvironmentRecord({
      id: 'env-dev-2',
      profile,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const updated = updateEnvironmentStatus(record, 'ready');

    expect(updated.status).toBe('ready');
    expect(updated.updatedAt).not.toBe('2026-01-01T00:00:00.000Z');
  });
});
