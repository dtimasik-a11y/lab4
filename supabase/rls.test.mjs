import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { test } from 'node:test';

test('authenticated users can only read and change their own film', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  const a = '00000000-0000-4000-8000-000000000001';
  const b = '00000000-0000-4000-8000-000000000002';
  await db.exec(`
    create role authenticated;
    create role anon;
    create schema auth;
    grant usage on schema auth to authenticated;
    create function auth.uid() returns uuid language sql stable as
      $$ select current_setting('request.jwt.claim.sub')::uuid $$;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${a}'), ('${b}');
  `);
  await db.exec(await readFile(new URL('./migrations/202612120001_film_mood.sql', import.meta.url), 'utf8'));
  const login = id => db.exec(`set role authenticated; set request.jwt.claim.sub = '${id}'`);
  const insert = id => db.query(`insert into last_films(user_id,genre,mood,company,movie)
    values ($1, 'drama','happy','solo', $2)`, [id, JSON.stringify({
      title: 'Test', year: 2020, originalTitle: 'Test', durationMinutes: 90, synopsis: 'Demo', reason: 'Demo',
    })]);
  await db.exec('set role anon');
  await assert.rejects(db.query('select * from film_options'), {code: '42501'});
  await login(a);
  assert.equal((await db.query('select * from film_options')).rows.length, 16);
  await assert.rejects(db.query("update film_options set label='X'"), {code: '42501'});
  await assert.rejects(insert(b), {code: '42501'});
  await insert(a);
  await assert.rejects(db.query('update last_films set user_id=$1', [b]), {code: '42501'});
  await login(b);
  await insert(b);
  assert.deepEqual((await db.query('select * from last_films where user_id=$1', [a])).rows, []);
  const update = () => db.query("update last_films set genre='comedy' where user_id=$1", [a]);
  assert.equal((await update()).affectedRows, 0);
  await login(a);
  assert.deepEqual((await db.query('select genre from last_films')).rows, [{genre:'drama'}]);
  assert.equal((await update()).affectedRows, 1);
});
