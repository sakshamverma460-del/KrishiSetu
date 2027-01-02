import {test} from 'node:test'
import assert from 'node:assert/strict'
import {indiaDate,compareCentres} from '../src/api/availability.js'
const centres=['Basti','Lucknow'].map(centre_name=>({centre_name}))
const now=Date.parse('2027-01-01T19:00:00Z')
const day='2027-01-02'
const row={centre:'Basti',day,slot:'09:00'}
test('India date after midnight and inclusive booking limit',()=>{
  assert.equal(indiaDate(0,now),day)
  assert.ok(compareCentres(centres,[],indiaDate(31,now),now)[0].next)
  assert.equal(compareCentres(centres,[],indiaDate(32,now),now)[0].next,undefined)
})
test('counts isolate mandis and dates and ignore cancellations',()=>{
  const [a,b]=compareCentres(centres,[row,{...row,status:'Cancelled'},{...row,day:'2027-01-01'}],day,now)
  assert.equal(a.next.remaining_capacity,9)
  assert.equal(b.next.remaining_capacity,10)
})
test('skips full and elapsed windows',()=>{
  assert.equal(compareCentres(centres,Array(10).fill(row),day,now)[0].next.time_window,'11:00')
  assert.equal(compareCentres(centres,[],day,Date.parse(day+'T15:00:00+05:30'))[0].next,undefined)
})
test('invalid data cannot look like empty centres',()=>{
  assert.throws(()=>compareCentres(centres,[{}],day,now))
})
