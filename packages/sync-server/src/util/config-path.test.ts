import { resolve } from 'node:path';

import { resolveConfigPath } from './config-path';

describe('resolveConfigPath', () => {
  const baseDir = resolve('/srv/actual');

  it.each(['config.json', './nested/config.json', '..config.json'])(
    'resolves %s inside the base directory',
    configPath => {
      expect(resolveConfigPath(configPath, baseDir)).toBe(
        resolve(baseDir, configPath),
      );
    },
  );

  it('accepts an absolute path inside the base directory', () => {
    const configPath = resolve(baseDir, 'config.json');

    expect(resolveConfigPath(configPath, baseDir)).toBe(configPath);
  });

  it.each([
    '../config.json',
    'nested/../../config.json',
    '../actual-other/config.json',
    '/etc/passwd',
    '.',
  ])('rejects %s', configPath => {
    expect(resolveConfigPath(configPath, baseDir)).toBeNull();
  });

  it('accepts a filesystem root as the base directory', () => {
    expect(resolveConfigPath('config.json', resolve('/'))).toBe(
      resolve('/config.json'),
    );
  });
});
