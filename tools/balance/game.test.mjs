import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as g from './game.mjs';
import {replay,search} from './search.mjs';
import {references} from './checks.mjs';
const z=g.scenario(0);
function play(plan,scenario=z) {
  let s=g.initial(scenario);
  for(const [i,m] of plan.entries()) {
    assert(g.orders(s,i+1,scenario).includes(m));
    s=g.step(s,m,i+1,scenario);
    if(s.lost) break;
  }
  return s;
}

test('the historical shortcut fails the new recall lock',()=>{
  assert.equal(replay(references[0],z).illegal,9);
});
test('the offline trial and paper cards match the verified lesson and return choices',t=>{
  const cwd=mkdtempSync(join(tmpdir(),'atlas-cards-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  const generator=fileURLToPath(new URL('./cards.mjs',import.meta.url));
  execFileSync(process.execPath,[generator],{cwd});
  for(const file of ['playtest.html','FORECAST.md','KEY.csv']){
    const published=readFileSync(new URL('../../'+file,import.meta.url),'utf8');
    assert.equal(readFileSync(join(cwd,file),'utf8'),published,'Regenerate '+file+' with npm run cards');
  }
});
test('distinct layouts and deterministic step without input mutation',()=>{
  const layouts=new Set();
  for(let i=0;i<1296;i++) layouts.add(JSON.stringify(g.scenario(i)));
  assert.equal(layouts.size,1296);
  for(let i=0;i<8;i++) {
    const board=g.scenario(i),s=g.initial(board);
    const before=JSON.stringify([board,s]),m=g.orders(s,1,board).at(-1);
    const first=g.step(s,m,1,board);
    assert.deepEqual(g.step(s,m,1,board),first);
    assert.equal(JSON.stringify([board,s]),before);
  }
});
test('search discovers a winning route on a generated board and reproduces it',()=>{
  const board=g.scenario(2);
  const r=search(board,48);
  assert(r.found>0);
  for (const ex of r.examples) assert.deepEqual(replay(ex.plan,board),ex.score);
});

test('review scores, finances and stress failure',()=>{
  const p=g.lesson;
  assert.deepEqual([12,24,36].map(n=>play(p.slice(0,n)).credit),[34,84,142]);
  const s=play(p);
  assert.deepEqual([s.funds,s.trust,s.autonomy[5]],[40,8,3]);
  assert.equal(replay(p.slice(0,16).concat(Array(20).fill('-')),z).failed,27);
});
test('only direct cards circulate and local service increases the recall price',()=>{
  const s=play(g.lesson.slice(0,24));
  assert(!s.q.includes(5));
  const r=g.step(s,'+F',25,z);
  assert.equal(s.funds-r.funds,5);
  assert.equal(r.q.filter(v=>v===5).length,1);
  assert.equal(r.autonomy[5],3);
  assert(!g.orders(r,26,z).includes('@'+[...'ABCDEFGHIJK','W1','W2'][r.q[0]]));
});
test('fast legality agrees with all enumerated priorities on a replay',()=>{
  const plan=g.lesson;
  let s=g.initial(z);
  for(const [i,m] of plan.entries()) {
    const orders=g.orders(s);
    assert(orders.every(a=>g.legal(s,a)));
    for (const a of ['-:A','@W1:age','-:J','+D:D','D:K','d:D','+C','G:C','H']) {
      assert.equal(g.legal(s,a),orders.includes(a));
    }
    s=g.step(s,m,i+1,z);
  }
});

test('the lesson misses Standard and each frontier has two of each specialty',()=>{
  assert(!replay(g.lesson,z).win);
  assert(g.verdict(play(g.lesson),'lesson').win);

  const boards=Array.from({length:90},(_,i)=>g.scenario(1296*i));
  assert.equal(new Set(boards.map(b=>b.types)).size,90);
  for(const b of boards){
    assert.deepEqual(b.due,z.due);
    assert.equal([...b.types.slice(3,9)].sort().join(''),'XXYYZZ');
  }
});

test('the treasury condition changes the best return over the next three reviews',()=>{
  const html=readFileSync(new URL('../../playtest.html',import.meta.url),'utf8');
  const pack=JSON.parse(html.match(/<script id="pack" type="application\/json">([\s\S]+?)<\/script>/)[1]);
  const {options,prompts}=pack.cases.find(c=>c.id==='recall').followUp;
  const prefix=g.lesson.slice(0,20);
  const start=play(prefix);
  const expected=['-','+F','+I'].map(order=>{
    const line=[...prefix,order];
    const last=play([...line,...Array(6).fill('-')]);
    return [play(line).credit-start.credit,last.credit-start.credit,last.funds];
  });
  assert.deepEqual(expected,[[15,45,23],[14,42,19],[16,48,22]]);
  assert.deepEqual(options.map(row=>[row.today,row.credit,row.funds]),expected);
  assert.deepEqual(prompts.map(item=>options[item.key].name),['Resume I','Wait']);
});

test('delegation spans three periods including review and a return keeps autonomy',()=>{
  for(const [t,city] of [[17,'F'],[18,'I'],[19,'G']]){
    const cmd='+'+city;
    for(const delay of [1,2]){
      const s=play(g.lesson.slice(0,t+delay-1));
      assert(!g.legal(s,cmd));
      assert.throws(()=>g.step(s,cmd,t+delay,z),RangeError);
      assert(!g.legal(s,cmd+':'+city));
      assert(!g.orders(s).includes(cmd));
    }
    const s=play(g.lesson.slice(0,t+2));
    assert(g.legal(s,cmd));
    const j='ABCDEFGHI'.indexOf(city);
    assert.equal(g.step(s,cmd,t+3,z).autonomy[j],s.autonomy[j]);
  }
});

test('the twelve seed fixtures match the rules and targets',()=>{
  const data=JSON.parse(readFileSync(new URL('../../scenarios.json',import.meta.url)));
  assert.equal(data.rules,g.rulesVersion);
  assert.equal(data.game,g.game);
  assert.deepEqual(data.targets,g.targets);
  assert.equal(new Set(data.boards.map(row=>row.seed)).size,12);
  for(const row of data.boards)assert.deepEqual(row.scenario,g.scenario(row.seed));
});

test('the clerk shows the actual draw and every legal draft agrees with the signed lesson',async()=>{
  const {sitting}=await import('./roll.mjs');
  const layout=g.scenario(0);
  let s=g.initial(layout);
  for(const [i,move] of g.lesson.entries()){
    const before=structuredClone(s);
    for(const order of g.orders(s)){
      const draft=sitting(s,order,layout);
      const next=g.step(s,order,i+1,layout);
      assert.deepEqual(draft.next,next);
      assert.deepEqual(draft.roll.slice(0,draft.draws),next.q.slice(-draft.draws));
      assert(draft.hearings.every(h=>h.local||draft.roll.slice(0,draft.draws).includes(h.judge)));
      assert(draft.review.lost||draft.review.period%3===0);
      assert(draft.review.period<=i+3);
    }
    assert.deepEqual(s,before);
    s=g.step(s,move,i+1,layout);
  }
  assert(g.verdict(s,'lesson').win);
  assert.throws(()=>sitting(s,'-',layout));
});

test('period 16 opens on the four sitting judges and waits to the correct review',async()=>{
  const {sitting}=await import('./roll.mjs');
  const z=g.scenario(0);
  const s=g.lesson.slice(0,15).reduce((s,m,i)=>g.step(s,m,i+1,z),g.initial(z));
  const {roll,draws,review}=sitting(s,'-',z);
  assert.equal(draws,4);
  assert.deepEqual(roll.slice(0,draws),[1,7,6,11]);
  assert.equal(review.credit-s.credit,8);
});
