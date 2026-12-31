import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createDemo} from './server.mjs'

async function setup(t) {
  const server = createDemo().listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(() => {server.close(); server.closeAllConnections()})
  const url = 'http://127.0.0.1:' + server.address().port
  const post = (path,data) => fetch(url+path,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
  })
  return {url,post}
}
const sample = {crop:'Paddy',weight:12}
test('rejects unknown crops and invalid quantities',async t => {
  const {post} = await setup(t)
  for (const body of [null,{...sample,crop:'unknown'},...[-1,0,1.5,101].map(weight=>({...sample,weight}))])
    assert.equal((await post('/book',body)).status,400)
})
test('serves in order and rejects stale operator requests',async t => {
  const {post} = await setup(t)
  const first = await (await post('/book',sample)).json()
  const second = await (await post('/book',sample)).json()
  assert.equal((await post('/advance',second)).status,409)
  const serving = await (await post('/advance',first)).json()
  assert.equal(serving.status,'Serving')
  assert.equal((await post('/advance',first)).status,409)
  assert.equal((await (await post('/advance',serving)).json()).status,'Completed')
  assert.equal((await post('/advance',second)).status,200)
})
test('both connected clients receive the same new token', {timeout:5000}, async t => {
  const {url,post} = await setup(t)
  const read = async reader => new TextDecoder().decode((await reader.read()).value)
  const clients = await Promise.all([1,2].map(async () => (await fetch(url+'/events')).body.getReader()))
  for (const reader of clients) assert.equal(await read(reader),'data: []\n\n')
  const added = await (await post('/book',sample)).json()
  for (const reader of clients) {
    assert.equal(await read(reader),'data: '+JSON.stringify([added])+'\n\n')
    await reader.cancel()
  }
})

test('accepts JSON with charset and rejects non-JSON media types', async t => {
  const {url} = await setup(t)
  const book = headers => fetch(url+'/book', {
    method:'POST', headers, body:Buffer.from(JSON.stringify(sample))
  })
  for (const type of [null, 'text/plain', 'application/jsonp']) {
    const response = await book(type ? {'Content-Type':type} : {})
    assert.equal(response.status,415)
  }
  const response = await book({'Content-Type':'Application/JSON; charset=UTF-8'})
  assert.equal(response.status,200)
  assert.deepEqual(await response.json(), {...sample,id:1,status:'Waiting'})
})
