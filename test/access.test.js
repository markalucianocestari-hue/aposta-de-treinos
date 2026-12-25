// Aplica a migration num Postgres em memória e confere quem pode ler e escrever o quê.
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, expect, test } from 'vitest';

const [ORG, ANA, BIA, OUT] = [1, 2, 3, 4].map((n) => `00000000-0000-4000-8000-00000000000${n}`);
let pg, code;
const as = (uid, sql, args = []) => pg.transaction(async (t) => {
  await t.query("select set_config('test.uid', $1, true)", [uid]);
  await t.exec('set local role authenticated');
  return (await t.query(sql, args)).rows;
});
const put = (uid, path, data = {}) => as(uid, 'insert into records(path,data) values($1,$2) on conflict(path) do update set data=excluded.data returning path', [path, data]);
const day = (n) => new Date(Date.now() - 3 * 36e5 + n * 864e5).toISOString().slice(0, 10);

beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(`create role anon; create role authenticated; create publication supabase_realtime;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create schema storage; create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects(bucket_id text, name text); alter table storage.objects enable row level security;
    create function storage.foldername(n text) returns text[] language sql as $$ select (string_to_array(n, '/'))[1:array_length(string_to_array(n, '/'), 1) - 1] $$;
    grant usage on schema auth, storage to authenticated, anon; grant all on storage.objects to authenticated;`);
  for (const f of readdirSync('supabase/migrations').sort()) await pg.exec(readFileSync('supabase/migrations/' + f, 'utf8'));
  await pg.query('insert into auth.users select unnest($1::uuid[])', [[ORG, ANA, BIA, OUT]]);
  expect((await as(ORG, 'select join_bet() r'))[0].r).toBe('organizer');
  code = (await as(ORG, 'select code from invite'))[0].code;
  for (const u of [ANA, BIA]) expect((await as(u, 'select join_bet($1) r', [code]))[0].r).toBe('member');
}, 60000);

test('sem convite não entra nem lê', async () => {
  await expect(as(OUT, 'select join_bet()')).rejects.toThrow(/Convite/);
  await expect(as(OUT, "select join_bet('errado')")).rejects.toThrow(/Convite/);
  await put(ORG, 'config/contract', { goal: 12 });
  expect(await as(OUT, 'select * from records')).toEqual([]);
  expect(await as(OUT, 'select * from participants')).toEqual([]);
  await expect(put(OUT, `members/${OUT}`)).rejects.toThrow(/row-level/);
});
test('só o organizador vê o convite e mexe em regras e caixa', async () => {
  expect(await as(ANA, 'select * from invite')).toEqual([]);
  for (const p of ['config/contract', 'ledger/x', 'results/mid', 'draws/x']) {
    await expect(put(ANA, p)).rejects.toThrow(/row-level/);
    await put(ORG, p);
  }
  expect(await as(ANA, "delete from records where path='ledger/x' returning path")).toEqual([]);
  expect(await as(ORG, "delete from records where path='ledger/x' returning path")).toHaveLength(1);
  await expect(as(ANA, `insert into participants values('${OUT}','member')`)).rejects.toThrow(/permission/);
  await expect(as(ANA, "update participants set role='organizer'")).rejects.toThrow(/permission/);
});
test('cada um escreve só o seu, nem o organizador altera', async () => {
  for (const c of ['members', 'votes', 'signatures', 'reviews']) {
    await put(ANA, `${c}/${ANA}`);
    await expect(put(BIA, `${c}/${ANA}`)).rejects.toThrow(/row-level/);
    await expect(put(ORG, `${c}/${ANA}`)).rejects.toThrow(/row-level/);
  }
  expect(await as(ORG, `delete from records where path='signatures/${ANA}' returning path`)).toEqual([]);
});
test('treino só no próprio dia', async () => {
  await put(ANA, `workouts/${ANA}/items/${day(0)}`, { shots: [] });
  await expect(put(ANA, `workouts/${ANA}/items/${day(-3)}`)).rejects.toThrow(/row-level/);
  await expect(put(ANA, `workouts/${ANA}/items/${day(3)}`)).rejects.toThrow(/row-level/);
  await expect(put(BIA, `workouts/${ANA}/items/${day(0)}`)).rejects.toThrow(/row-level/);
  await expect(put(ANA, 'outra/coisa')).rejects.toThrow(/row-level/);
});
test('fotos: envia na própria pasta, grupo vê, de fora não', async () => {
  const up = (u, n) => as(u, "insert into storage.objects values('treinos',$1)", [n]);
  await up(ANA, `${ANA}/a.jpg`);
  await expect(up(BIA, `${ANA}/b.jpg`)).rejects.toThrow(/row-level/);
  await expect(up(OUT, `${OUT}/c.jpg`)).rejects.toThrow(/row-level/);
  expect(await as(BIA, 'select * from storage.objects')).toHaveLength(1);
  expect(await as(OUT, 'select * from storage.objects')).toEqual([]);
  expect(await as(BIA, 'delete from storage.objects returning name')).toEqual([]);
});
test('removido perde o acesso, e o organizador não se remove', async () => {
  expect(await as(ANA, `delete from participants where user_id='${BIA}' returning user_id`)).toEqual([]);
  expect(await as(ORG, `delete from participants where user_id='${BIA}' returning user_id`)).toHaveLength(1);
  expect(await as(BIA, 'select * from records')).toEqual([]);
  expect(await as(ORG, `delete from participants where user_id='${ORG}' returning user_id`)).toEqual([]);
});
