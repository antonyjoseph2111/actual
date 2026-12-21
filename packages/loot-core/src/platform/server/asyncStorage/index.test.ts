import 'fake-indexeddb/auto';
import { closeDatabase } from '#platform/server/indexeddb';

import {
  getItem,
  multiGet,
  multiRemove,
  multiSet,
  removeItem,
  setItem,
} from './index';

describe('web async storage', () => {
  test('stores, reads and removes an item', async () => {
    await setItem('lastBudget', 'budget-1');
    expect(await getItem('lastBudget')).toBe('budget-1');

    await removeItem('lastBudget');
    expect(await getItem('lastBudget')).toBeUndefined();
  });

  test('rejects with the request error when reading an item fails', async () => {
    const originalGet = IDBObjectStore.prototype.get;
    const spy = vi
      .spyOn(IDBObjectStore.prototype, 'get')
      .mockImplementationOnce(function (this: IDBObjectStore, key) {
        const request = originalGet.call(this, key);
        this.transaction.abort();
        return request;
      });

    await expect(getItem('lastBudget')).rejects.toMatchObject({
      name: 'AbortError',
    });
    spy.mockRestore();
  });

  test('reads, writes and removes several items at once', async () => {
    await multiSet([
      ['lastBudget', 'budget-2'],
      ['max-months', '3'],
    ]);
    expect(await multiGet(['lastBudget', 'max-months'])).toEqual({
      lastBudget: 'budget-2',
      'max-months': '3',
    });

    await multiRemove(['lastBudget', 'max-months']);
    expect(await multiGet(['lastBudget', 'max-months'])).toEqual({
      lastBudget: undefined,
      'max-months': undefined,
    });
  });

  test('reopens the database after it was closed', async () => {
    await setItem('lastBudget', 'budget-3');
    await closeDatabase();

    expect(await getItem('lastBudget')).toBe('budget-3');
  });
});
