import * as assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { ConfigFileService } from '../../services/config-file.service';
import { ImmichService } from '../../services/immich-service';
import { SyncService } from './sync.service';

const albumId = '0b0b2c0e-7b0a-4c39-9d55-0a4c1f0f9a11';

afterEach(() => mock.restoreAll());

/** Run a sync against stubbed folders and return the folders that got synced. */
async function syncedFolders(path: string, recursive: boolean, folders: string[]) {
  mock.method(ConfigFileService, 'load', async () => [{ path, albumId, recursive }]);
  mock.method(ImmichService.prototype, 'getUniqueOriginalPaths', async () => new Set(folders));
  mock.method(ImmichService.prototype, 'getAlbumInfo', async () => ({ albumName: 'Album' }));
  mock.method(ImmichService.prototype, 'addAssetsToAlbum', async () => []);
  const getAssets = mock.method(
    ImmichService.prototype,
    'getAssetsByOriginalPath',
    async (): Promise<any[]> => [{ id: 'asset' }],
  );

  await new SyncService().syncNow();
  return getAssets.mock.calls.map((call) => (call.arguments as unknown[])[0]);
}

const folders = ['photos/2024', 'photos/2024/a', 'photos/2024/a/b', 'photos/2024-private'];

test('recursive sync includes the folder and its subfolders, but no siblings', async () => {
  assert.deepEqual(await syncedFolders('photos/2024', true, folders), folders.slice(0, 3));
});

test('recursive sync works if only subfolders contain assets', async () => {
  assert.deepEqual(await syncedFolders('photos', true, folders), folders);
});

test('non-recursive sync includes only the folder itself', async () => {
  assert.deepEqual(await syncedFolders('photos/2024', false, folders), ['photos/2024']);
});
