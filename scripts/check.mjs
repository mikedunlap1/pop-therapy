import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';import {spawnSync} from 'node:child_process';
import theme from '../src/themes/daisy/index.js';import {Round,connectedGroup} from '../src/engine/rules.js';
for(const f of ['src/main.js','src/engine/scene.js','src/engine/rules.js','src/engine/audio.js','src/engine/storage.js','scripts/cache.mjs','scripts/build.mjs']){const r=spawnSync(process.execPath,['--check',f],{encoding:'utf8'});assert.equal(r.status,0,r.stderr)}
assert.equal(theme.items.length,8);const root=await access('public/assets/daisy/logo.webp').then(()=> 'public',()=> 'dist');for(const i of theme.items)await access(root+i.asset);for(const f of ['background','mascot','peek','seated','resting','logo'])await access(root+theme[f]);
const r=new Round('rush',50);assert.equal(r.remaining(100),60);assert.equal(r.hit(1,100).points,100);assert.equal(r.remaining(100+59000),1);assert.equal(r.hit(1,60100),null);assert(r.ended);
r.reset('combo');assert.equal(r.hit(3,200).points,540);assert.equal(r.hit(2,300).multiplier,2);r.tick(1500);assert.equal(r.multiplier,1);assert.equal(r.hit(45,1600).powerReady,true);assert.equal(r.power,0);assert.equal(r.hit(12,1700,{sweep:true}).points,600);assert.equal(r.power,0);
const a={x:0,y:0,r:10,item:{id:'ball'}},b={x:18,y:0,r:10,item:{id:'ball'}},c={x:36,y:0,r:10,item:{id:'ball'}},d={x:17,y:0,r:10,item:{id:'poop'}};assert.deepEqual(connectedGroup(a,[a,b,c,d],1),[a,b,c]);
console.log('PASS syntax, assets, scoring, matching, combo decay, timer, Zoomies power');
