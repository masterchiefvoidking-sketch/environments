import type {
  EnvironmentComparison,
  EnvironmentDifference,
  EnvironmentRecord,
} from './types.js';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function compareValues(
  path: string,
  left: unknown,
  right: unknown,
  differences: EnvironmentDifference[],
): void {
  if (left === right) {
    return;
  }

  if (Array.isArray(left) && Array.isArray(right)) {
    const maxLength = Math.max(left.length, right.length);
    for (let index = 0; index < maxLength; index += 1) {
      const leftItem = left[index];
      const rightItem = right[index];
      const itemPath = `${path}[${index}]`;

      if (index >= left.length) {
        differences.push({
          path: itemPath,
          left: undefined,
          right: rightItem,
          kind: 'added',
        });
      } else if (index >= right.length) {
        differences.push({
          path: itemPath,
          left: leftItem,
          right: undefined,
          kind: 'removed',
        });
      } else {
        compareValues(itemPath, leftItem, rightItem, differences);
      }
    }
    return;
  }

  if (isPlainObject(left) && isPlainObject(right)) {
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const key of keys) {
      const keyPath = path ? `${path}.${key}` : key;
      if (!(key in left)) {
        differences.push({
          path: keyPath,
          left: undefined,
          right: right[key],
          kind: 'added',
        });
      } else if (!(key in right)) {
        differences.push({
          path: keyPath,
          left: left[key],
          right: undefined,
          kind: 'removed',
        });
      } else {
        compareValues(keyPath, left[key], right[key], differences);
      }
    }
    return;
  }

  differences.push({
    path,
    left,
    right,
    kind: 'changed',
  });
}

export function compareEnvironments(
  left: EnvironmentRecord,
  right: EnvironmentRecord,
): EnvironmentComparison {
  const differences: EnvironmentDifference[] = [];

  compareValues('status', left.status, right.status, differences);
  compareValues('profile', left.profile, right.profile, differences);
  compareValues('repository', left.repository, right.repository, differences);
  compareValues('identity', left.identity, right.identity, differences);
  compareValues('labels', left.labels, right.labels, differences);

  return {
    leftId: left.id,
    rightId: right.id,
    equal: differences.length === 0,
    differences,
  };
}
