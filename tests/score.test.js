import test from 'node:test'
import assert from 'node:assert/strict'
import {roomTrack} from '../src/score.js'
import {places} from '../src/city.js'

test('the street theme follows the player to outdoor spots and the station platform',()=>{
  assert.equal(roomTrack(null),'street')
  for(const at of ['plaza','roof','station']){
    assert.equal(roomTrack({inside:true,at,floor:0}),'street')
  }
  for(const {id} of places)assert.equal(roomTrack({at:id,inside:false,floor:0}),'street')
  const opening={inside:true,at:'home',floor:1,phase:'opening',beat:'river',dates:[{what:'Walk'}]}
  assert.equal(roomTrack(opening),'street')
  assert.equal(roomTrack({...opening,beat:'rest.music'}),'rooms')
})

test('music changes with individual floors and both training rigs share one arrangement',()=>{
  const tracks=id=>places.find(p=>p.id===id).floors.map((_,floor)=>roomTrack({inside:true,at:id,floor}))
  assert.deepEqual(tracks('station'),['street','rooms','arcade','workshop'])
  assert.deepEqual(tracks('home'),['rooms','rooms','workshop'])
  assert.deepEqual(tracks('sophia'),['rooms','rooms'])
  assert.deepEqual(tracks('books'),['rooms','rooms'])
})
