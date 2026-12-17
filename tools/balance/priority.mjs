import * as g from './game.mjs';
import {search} from './search.mjs';
const counters=()=>({decisions:0,changes:0,economy:0,credit:0});
const stats={age:counters(),protect:counters(),either:counters()};
const examples={};
const plans=[];
function project(state,t,first,z,plan){
  let s=state;
  for(let j=t;j<=Math.ceil(t/3)*3 && !s.lost;j++) {
    const m=j===t?first:plan[j-1];
    if(!g.legal(s,m)) throw Error('Unexpected legality change within a review');
    s=g.step(s,m,j,z);
  }
  return {credit:s.credit-state.credit,funds:s.funds,confidence:s.trust,
    lost:s.lost,cleared:s.load.flatMap((a,i)=>s.mode[i]&&!a.length?'ABCDEFGHIJK'[i]:[]).join('')};
}
function different(x,y){
  return x.credit!==y.credit || x.funds!==y.funds || x.confidence!==y.confidence || x.lost!==y.lost;
}
for(let seed=0;seed<5;seed++){
  const z=g.scenario(seed);
  const r=search(z,48);
  for(const {plan} of r.examples){
    const index=plans.length;
    plans.push({seed,orders:plan.join(' ')});
    let s=g.initial(z);
    for(let t=1;t<=36;t++){
      const cmd=plan[t-1].split(':')[0];
      const base=project(s,t,cmd,z,plan);
      const age=project(s,t,cmd+':age',z,plan);
      const variants=g.orders(s).filter(m=>m.startsWith(cmd+':')&&!m.endsWith('age'));
      const protect=variants.map(m=>project(s,t,m,z,plan));
      for(const [name,alts] of Object.entries({age:[age],protect,either:[age,...protect]})){
        const row=stats[name];
        row.decisions++;
        if(alts.some(x=>different(x,base)||x.cleared!==base.cleared))row.changes++;
        if(alts.some(x=>different(x,base)))row.economy++;
        if(alts.some(x=>x.credit!==base.credit))row.credit++;
        if(!examples[name] && name!=='either'){
          const i=alts.findIndex(x=>x.credit!==base.credit);
          if(i>=0)examples[name]={index,t,cmd,base,choice:name==='age'?cmd+':age':variants[i],after:alts[i]};
        }
      }
      s=g.step(s,plan[t-1],t,z);
    }
  }
}
console.log(JSON.stringify({stats,examples,plans},null,2));
