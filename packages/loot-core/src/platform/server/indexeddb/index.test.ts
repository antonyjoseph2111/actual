import 'fake-indexeddb/auto';
import { closeDatabase, getStore, openDatabase, set } from '.';

describe('indexeddb', () => {
  afterAll(async () => {
    await closeDatabase();
  });

  it('rejects a failed write with an Error carrying the cause', async () => {
    const { trans, store } = getStore(await openDatabase(), 'files');
    const write = set(store, { filepath: '/a', contents: 'a' });
    trans.abort();

    await expect(write).rejects.toMatchObject({
      message: 'Failed to write to IndexedDB',
      cause: { name: 'AbortError' },
    });
  });
});
