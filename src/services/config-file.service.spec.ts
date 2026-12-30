import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { ConfigFileService, InvalidConfigError } from './config-file.service';

let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'album-folder-sync-'));
  mock.method(process, 'cwd', () => dir);
});

afterEach(() => {
  mock.restoreAll();
  fs.rmSync(dir, { recursive: true });
});

test('creates an empty config if the config folder does not exist', async () => {
  assert.deepEqual(await ConfigFileService.load(), []);
  assert.equal(fs.readFileSync(ConfigFileService.filePath, 'utf-8'), '[]');
});

test('creates an empty config if the config folder is empty', async () => {
  fs.mkdirSync(ConfigFileService.configDir);
  assert.deepEqual(await ConfigFileService.load(), []);
});

test('does not overwrite an existing config', async () => {
  const config = [
    { path: 'photos', albumId: '0b0b2c0e-7b0a-4c39-9d55-0a4c1f0f9a11', recursive: false },
  ];
  fs.mkdirSync(ConfigFileService.configDir);
  fs.writeFileSync(ConfigFileService.filePath, JSON.stringify(config));
  assert.deepEqual(await ConfigFileService.load(), config);
});

test('reports the invalid property', async () => {
  fs.mkdirSync(ConfigFileService.configDir);
  fs.writeFileSync(ConfigFileService.filePath, '[{ "path": "photos/", "albumId": "x" }]');
  await assert.rejects(ConfigFileService.load(), (err: Error) => {
    assert.ok(err instanceof InvalidConfigError);
    assert.match(err.message, /trailing slash/);
    assert.match(err.message, /albumId/);
    return true;
  });
});

test('reports invalid JSON', async () => {
  fs.mkdirSync(ConfigFileService.configDir);
  fs.writeFileSync(ConfigFileService.filePath, '[ // comment');
  await assert.rejects(ConfigFileService.load(), InvalidConfigError);
});
