import { buildDataFileIndex } from '@actual-app/core/default-filesystem';

describe('buildDataFileIndex', () => {
  it('lists the default db, then the migrations in alphabetical order', () => {
    expect(buildDataFileIndex(['2_second.sql', '1_first.js'])).toBe(
      'default-db.sqlite\nmigrations/1_first.js\nmigrations/2_second.sql\n',
    );
  });
});
