import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeLine, findTicket } from '../src/api/queue.js'

test('printed token and numeric ID resolve only within current records', () => {
  const tickets = [{id: 17}]
  for (const value of [' ks-000017 ', '17']) assert.equal(findTicket(tickets,value)?.id,17)
  for (const value of ['KS-000001','KS-17','1.7e1','17/extra','']) assert.equal(findTicket(tickets,value),undefined)
})
test('in-service tickets precede bookings sorted by time and ID', () => {
  const items = [
    {id:1,status:'BOOKED',slot_time_window:'11:00'},
    {id:2,status:'CANCELLED'},
    {id:3,status:'IN_INSPECTION'},
    {id:5,status:'BOOKED',slot_time_window:'09:00'},
    {id:4,status:'BOOKED',slot_time_window:'09:00'},
    {id:6,status:'PROCURED'}
  ]
  assert.deepEqual(activeLine(items).map(t=>t.id),[3,4,5,1])
})
