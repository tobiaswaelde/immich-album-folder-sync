import * as assert from 'node:assert/strict';
import { test } from 'node:test';
import { HealthController } from './health.controller';

test('contains name and version without the npm_package_* environment variables', async () => {
  for (const key of Object.keys(process.env)) {
    if (key.startsWith('npm_package_')) delete process.env[key];
  }
  const status = await new HealthController().getHealthStatus();
  assert.equal(status.name, 'immich-album-folder-sync');
  assert.match(status.version, /^\d+\.\d+\.\d+/);
});
