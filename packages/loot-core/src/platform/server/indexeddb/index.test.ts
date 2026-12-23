import 'fake-indexeddb/auto';
import { closeDatabase, del, getDatabase, getStore } from './index';

describe('web indexeddb', () => {
  afterAll(async () => {
    await closeDatabase();
  });

  test('rejects a failed delete with the request error', async () => {
    const db = await getDatabase();
    const { trans, store } = getStore(db!, 'files');

    const deletion = del(store, '/documents/foo.txt');
    // Aborting fails the pending request
    trans.abort();

    await expect(deletion).rejects.toMatchObject({ name: 'AbortError' });
  });
});
