import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite()
const ids=[1,2,3,4].map(n=>'00000000-0000-4000-8000-00000000000'+n)
await db.exec(`create role anon; create role authenticated; create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
insert into auth.users values ${ids.map(id=>"('"+id+"')").join(',')};`)
await db.exec(readFileSync('supabase/migrations/20261231000100_queue.sql','utf8'))
await db.exec(`insert into ks.staff values ('${ids[2]}','Basti Mandi'),('${ids[3]}',null);set role anon;`)
const run=async(action,data={})=>(await db.query('select public.ks_queue($1::jsonb) as x',[JSON.stringify({action,...data})])).rows[0].x
await assert.rejects(run('list'),/permission denied/)
const as=i=>db.exec("reset role;set role authenticated;set test.uid='"+ids[i]+"';")
await as(0)
const input={centre:'Basti Mandi',crop:'Wheat',quantity:2,farmer:'Sample',day:new Date(Date.now()+172800000).toISOString().slice(0,10),slot:'09:00'}
const {id}=await run('book',input)
await assert.rejects(run('book',input),/Duplicate/)
await as(1)
assert.equal((await run('list')).rows.length,0)
await assert.rejects(run('cancel',{id}),/unavailable/)
await db.exec('reset role;update ks.tickets set day=current_date-1')
await as(2)
await run('call',{id})
await run('weigh',{id,weight:200,rate:1200,grade:'A'})
await assert.rejects(run('paid',{id,reference:'T01'}),/unavailable/)
await as(3)
await run('paid',{id,reference:'T01'})
await as(0)
assert.equal((await run('list')).rows[0].status,'Paid')
console.log('Passed guest, farmer, operator and admin tests')
await db.close()
