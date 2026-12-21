import { resolve, sep } from 'node:path';

// Resolves a config path given on the command line, returning null unless it
// stays inside baseDir. This stops `../` and absolute paths from reading
// unrelated files.
export function resolveConfigPath(configPath: string, baseDir: string) {
  const root = resolve(baseDir);
  const filePath = resolve(root, configPath);
  // Filesystem roots already end in sep.
  const prefix = root.endsWith(sep) ? root : root + sep;
  return filePath.startsWith(prefix) ? filePath : null;
}
