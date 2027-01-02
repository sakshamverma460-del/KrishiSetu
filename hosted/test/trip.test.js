import test from 'node:test'
import assert from 'node:assert/strict'
import {planTrip} from '../src/api/trip.js'
test('IST departure includes drive and buffer',()=>{
 const trip=planTrip('2027-01-02','09:00',45,15,0)
 assert.equal(trip.leave,Date.parse('2027-01-02T08:00:00+05:30'))
 assert.equal(planTrip('2027-01-02','09:00',45,15,trip.leave).feasible,false)
})
test('invalid times cannot produce a departure',()=>{
 for(const n of [0,481,NaN,1.5,-1]) assert.equal(planTrip('2027-01-02','09:00',n,15),null)
})
