import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './game.mjs';
import {sitting} from './roll.mjs';
import {report,outlook,pace} from './story.mjs';

function* periods(seed){
  const z=g.scenario(seed);
  let s=g.initial(z);
  for(let t=1;t<=g.horizon&&!s.lost;t++){
    const legal=g.orders(s);
    const order=legal[(seed*11+t*7)%legal.length];
    yield {s,z,order,turn:sitting(s,order,z),wait:sitting(s,'-',z)};
    s=sitting(s,order,z).next;
  }
}

test('turn reports match the engine period by period',()=>{
  for(const seed of [0,3,77,1295,116639]){
    for(const {s,z,order,turn,wait} of periods(seed)){
      const {title,lines}=report(s,turn,order,z);
      const next=turn.next, text=lines.map(l=>l.text).join(' ');
      assert.equal(title,'Period '+next.period);
      assert.doesNotMatch(text,/undefined|NaN/);
      const over=next.load.filter(row=>row.length>=2).length;
      assert.equal(/2\+ cases waiting: −(\d+) trust/.exec(text)?.[1]??'0',String(over));
      const review=/Review: \+(\d+) credit/.exec(text);
      if(next.period%3===0&&!next.lost)assert.equal(+review[1],next.credit-s.credit);
      else assert.equal(review,null);
      if(next.lost)assert.match(text,/Trust reached 0/);
      for(const l of lines)assert.ok(l.text.split(/\s+/).length<=34,l.text);
      assert.match(outlook(s,turn,wait,order),/today|before the review/);
    }
  }
});

test('pace counts the reviews still to come',()=>{
  const s=g.initial();
  assert.match(pace(s),/^Credit 0 \/ 132: 11 per review needed over 12 reviews\. Your cities pay at most 6\. Cities 3 \/ 8 held, 3 \/ 5 not local\.$/);
  assert.match(pace({...s,period:36,credit:140}),/target reached/);
});
