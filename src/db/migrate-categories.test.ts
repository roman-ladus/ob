import Database from 'better-sqlite3';
import { describe, expect, it } from 'vitest';
import { normalizeInvalidPostCategories } from './migrate';

describe('normalizeInvalidPostCategories', () => {
  it('maps succesiuni and other unknown values to civil', () => {
    const db = new Database(':memory:');
    db.exec(`CREATE TABLE posts (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL)`);
    db.prepare(
      `INSERT INTO posts (category) VALUES ('succesiuni'), ('contraventional'), ('bogus')`,
    ).run();

    const changed = normalizeInvalidPostCategories(db);
    expect(changed).toBe(2);

    const rows = db.prepare('SELECT category FROM posts ORDER BY id').all() as {
      category: string;
    }[];
    expect(rows.map((r) => r.category)).toEqual(['civil', 'contraventional', 'civil']);
    db.close();
  });
});