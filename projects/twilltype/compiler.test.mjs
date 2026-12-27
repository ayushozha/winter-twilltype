import test from 'node:test'
import assert from 'node:assert/strict'
import {compile,DraftError,csv} from './compiler.mjs'
import {examples} from './examples.mjs'
test('the stripe maps every crossing to its shaft and source',()=>{
 const d=compile(examples.stripe)
 assert.deepEqual([d.shafts,d.ends.length,d.picks.length,d.floats.length],[4,32,32,0])
 assert.equal(d.ends[13].name,'indigo')
 assert.equal(d.ends[13].line,6)
 assert.deepEqual(d.picks[9],{name:'oat',raised:[2,3],line:9})
 assert.equal(d.grid[9][13],true)
 assert.equal(d.grid[9][12],false)
 assert.match(csv(d),/^pick,weft,hex,raised_shafts,source_line\r\n1,oat,#f1d59f,"1 2",9\r\n/)
})
test('plain weave alternates perfectly through nested repeats',()=>{
 const d=compile(examples.gingham)
 for(let y=0;y<32;y++)for(let x=0;x<32;x++)assert.equal(d.grid[y][x],x%2===y%2)
 assert.equal(d.floats.length,0)
 assert.deepEqual(d.picks.slice(0,5).map(p=>p.name),['cream','cream','cream','cream','rose'])
})
test('each allowed rotation works on all 2 to 16 shaft looms',()=>{
 for(let n=2;n<=16;n++)for(let offset=-16;offset<=16;offset++){
  const src=['loom '+n,'yarn a #d2d2d2','thread 1 a '+Array.from({length:n},(_,j)=>j+1).join(' '),'repeat 15 shift '+offset,'pick a 1','end'].join('\n')
  const d=compile(src)
  for(let i=0;i<15;i++){
   assert.equal(d.grid[i].filter(Boolean).length,1)
   assert.equal(d.grid[i].indexOf(true),(offset*i+16*15*n)%n)
  }
 }
})
test('negative shifts, front and back, and strict finite float limit',()=>{
 assert.deepEqual(compile(examples.reverse).picks[1].raised,[1,4])
 const d=compile(examples.stripe.replace('shift 1','shift 0'))
 assert.equal(d.floats.length,32)
 assert.ok(d.floats.every(f=>f.length===32&&f.axis==='warp'))
 assert.equal(d.floats.filter(f=>f.face==='back').length,16)
 assert.equal(compile(examples.stripe.replace('limit 3','limit 2')).floats.length,0)
 assert.ok(compile(examples.stripe.replace('limit 3','limit 1')).floats.some(f=>f.axis==='weft'))
})
test('reports source lines, rejects malformed and excessive input',()=>{
 const src=examples.stripe
 assert.throws(()=>compile(src.replace('pick oat 1 2','pick oat 1 5')),e=>e instanceof DraftError&&e.line===9)
 for(const s of ['',null,'loom 1','repeat 2','end',src+'\nend',src+'\nloom 2',src+'\nlimit 6',src+'\npick z 1',src+'\nyarn brick #001122',src+'\npick oat 1 1',src+'\npick oat 1 2 3 4',src+'\nthread 1 oat 1',src.replace('end',''),src.replace('repeat 32','repeat 97'),src.replace('repeat 32','repeat 0'),src.replace('thread 3','thread 50'),src+'\nrepeat 96\nrepeat 96\npick oat 2\nend\nend',src+'\nalert(1)','/'.repeat(12001),'\n'.repeat(256)])assert.throws(()=>compile(s),DraftError)
 assert.deepEqual(compile(src.replaceAll('\n',' // ok\r\n')).grid,compile(src).grid)
})
