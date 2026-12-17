import {readFileSync,writeFileSync} from 'node:fs';
import * as g from './game.mjs';
import {replay,search} from './search.mjs';
import {openProof} from './deal.mjs';
const path=key=>new URL('../../docs/balance/ATLAS-'+key+'.json',import.meta.url);
const records=JSON.parse(readFileSync(path('certified'))).verified;
const rows=records.map(proof=>{
  const {scenario:z,seed}=openProof(proof);
  const plan=proof.orders.split(' ');
  const credit=replay(plan,z).credit;
  const simpler=plan.map(m=>m.replace(/:age$/,''));
  const noAge=replay(simpler,z);
  let replacement=null;
  if(!noAge.win){
    const alt=search(z,24,{allow:(_,m)=>!m.endsWith(':age')}).examples[0];
    if(alt)replacement=alt.plan.join(' ');
  }
  const without=Array.from({length:6},(_,i)=>replay(plan,{...z,absent:i+3}).win);
  return {seed,credit,age:plan.filter(m=>m.endsWith(':age')).length,noAge,replacement,
    without,withoutAll:replay(plan,{...z,absent:'frontier'}).win};
});
const count=fn=>rows.filter(fn).length;
const summary={n:rows.length,ageUsed:count(r=>r.age),changedCredit:count(r=>r.noAge.credit!==r.credit),
  stillWin:count(r=>r.noAge.win),replanned:count(r=>r.replacement),
  lossWithoutOneOrMore:count(r=>r.without.includes(false)),winWithoutAll:count(r=>r.withoutAll),
  lossesByJudge:Array.from({length:6},(_,i)=>count(r=>!r.without[i]))};
writeFileSync(path('bench'),JSON.stringify({summary,rows})+'\n');
console.log(summary);
