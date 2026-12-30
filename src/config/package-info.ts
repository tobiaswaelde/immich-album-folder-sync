import * as fs from 'node:fs';
import * as path from 'node:path';

type PackageInfo = {
  name: string;
  version: string;
  description?: string;
  author?: { name?: string; email?: string; url?: string };
};

/**
 * Information from the `package.json`. Read from the file, because the `npm_package_*` environment
 * variables are only set if the app is started by a package manager.
 */
export const PACKAGE_INFO: PackageInfo = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../package.json'), 'utf-8'),
);
