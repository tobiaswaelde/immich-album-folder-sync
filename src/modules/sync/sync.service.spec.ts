import * as assert from 'node:assert/strict';
import { AxiosError, AxiosHeaders } from 'axios';
import { afterEach, mock, test } from 'node:test';
import { inspect } from 'node:util';
import { ConfigFileService } from '../../services/config-file.service';
import { Logger } from '@nestjs/common';
import { ImmichService } from '../../services/immich-service';
import { AddAssetResult } from '../../types/immich/add-asset-result';
import { SyncService } from './sync.service';

const albumId = '0b0b2c0e-7b0a-4c39-9d55-0a4c1f0f9a11';

afterEach(() => mock.restoreAll());

/** Run a sync against a stubbed Immich server. */
async function runSync(
  path: string,
  recursive: boolean,
  folders: string[],
  addResults: AddAssetResult[] = [],
) {
  mock.method(ConfigFileService, 'load', async () => [{ path, albumId, recursive }]);
  mock.method(ImmichService.prototype, 'getUniqueOriginalPaths', async () => new Set(folders));
  mock.method(ImmichService.prototype, 'getAlbumInfo', async () => ({ albumName: 'Album' }));
  mock.method(ImmichService.prototype, 'addAssetsToAlbum', async () => addResults);
  const getAssets = mock.method(
    ImmichService.prototype,
    'getAssetsByOriginalPath',
    async (): Promise<any[]> => [{ id: 'asset' }],
  );

  const result = await new SyncService().syncNow();
  return { result, synced: getAssets.mock.calls.map((call) => (call.arguments as unknown[])[0]) };
}

const folders = ['photos/2024', 'photos/2024/a', 'photos/2024/a/b', 'photos/2024-private'];

test('recursive sync includes the folder and its subfolders, but no siblings', async () => {
  const { synced } = await runSync('photos/2024', true, folders);
  assert.deepEqual(synced, folders.slice(0, 3));
});

test('recursive sync works if only subfolders contain assets', async () => {
  const { synced } = await runSync('photos', true, folders);
  assert.deepEqual(synced, folders);
});

test('non-recursive sync includes only the folder itself', async () => {
  const { synced } = await runSync('photos/2024', false, folders);
  assert.deepEqual(synced, ['photos/2024']);
});

test('a folder counts as failed if Immich rejects assets', async () => {
  const { result } = await runSync(
    'photos',
    false,
    ['photos'],
    [
      { id: 'a', success: true },
      { id: 'b', success: false, error: 'no_permission' },
    ],
  );
  assert.deepEqual({ ...(result as object) }, { success: 0, failed: 1 });
});

test('assets that are already in the album are not a failure', async () => {
  const { result } = await runSync(
    'photos',
    false,
    ['photos'],
    [
      { id: 'a', success: true },
      { id: 'b', success: false, error: 'duplicate' },
    ],
  );
  assert.deepEqual({ ...(result as object) }, { success: 1, failed: 0 });
});

/** Create an error like axios does for a rejected request, including the API key in the headers. */
function axiosError(status: number) {
  const config = { headers: new AxiosHeaders({ 'x-api-key': 'SECRET' }) };
  const data = { message: 'Immich says no' };
  const response = { status, data, statusText: '', headers: {}, config };
  return new AxiosError(`Request failed with status code ${status}`, '', config, {}, response);
}

test('an album that fails to load counts as failed, but does not stop the sync', async () => {
  mock.method(ConfigFileService, 'load', async () => [
    { path: 'a', albumId: 'broken', recursive: false },
    { path: 'b', albumId, recursive: false },
  ]);
  mock.method(ImmichService.prototype, 'getUniqueOriginalPaths', async () => new Set(['a', 'b']));
  mock.method(ImmichService.prototype, 'getAlbumInfo', async (id: string) => {
    if (id === 'broken') throw axiosError(403);
    return { albumName: 'Album' };
  });
  mock.method(ImmichService.prototype, 'getAssetsByOriginalPath', async (): Promise<any[]> => []);
  mock.method(ImmichService.prototype, 'addAssetsToAlbum', async () => []);

  const result = await new SyncService().syncNow();
  assert.deepEqual({ ...(result as object) }, { success: 1, failed: 1 });
});

test('the API key is not logged if a request fails', async () => {
  const logged: unknown[] = [];
  mock.method(Logger.prototype, 'error', (...args: unknown[]) => logged.push(...args));
  mock.method(console, 'error', (...args: unknown[]) => logged.push(...args));
  mock.method(ImmichService.prototype, 'getUniqueOriginalPaths', async () => {
    throw axiosError(401);
  });

  await new SyncService().syncNow();
  assert.match(inspect(logged), /401: Immich says no/);
  assert.doesNotMatch(inspect(logged, { depth: null }), /SECRET/);
});

test('only missing albums are treated as not found', async () => {
  const service = new ImmichService();
  const respondWith = (status: number) =>
    mock.method((service as any).api, 'get', async () => {
      throw axiosError(status);
    });

  respondWith(400);
  assert.equal(await service.getAlbumInfo(albumId), null);
  respondWith(401);
  await assert.rejects(service.getAlbumInfo(albumId), /401/);
});
