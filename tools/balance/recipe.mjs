import {replay} from './search.mjs';
// A comparison with a policy that waits until the next action is affordable.
// Test fixed delegation timing separately from illegal recorded instructions.
import * as g from './game.mjs';
import {split,measure} from './portfolio.mjs';
const {training,unseen}=split();
const train=training.map(i=>g.scenario(i)),test=unseen.map(i=>g.scenario(i));
const queues=['DEJFGHKI','DFEJHGIK','DEFJGHIK','DEFGHIJK','JDEFKGHI','DEJFKGHI'];
const retreat=['fig','ghi','hig','def','g','i',''];
function score(boards,plan) {
  const outcomes=boards.map(z=>replay(g.follow(z,plan),z));
  return {wins:outcomes.filter(r=>r.win).length,total:boards.length,peak:Math.max(...outcomes.map(x=>x.credit??0))};
}
let best,policies=0;
for(const build of queues)for(const give of retreat)for(const date of (give?[13,15,17,19,21,23]:[36])){
  const policy={build,give,date};
  const result=score(train,policy);
  policies++;
  if(!best || result.wins>best.train.wins || (result.wins===best.train.wins && result.peak>best.train.peak))best={policy,train:result};
}
best.heldOut=score(test,best.policy);
const old=test.map(z=>({...z,types:g.scenario(0).types}));
console.log(JSON.stringify({policies,best,
  oldScript:{sameSpecialistsOldGoal:measure(g.previousPlan,old,false,'lesson'),
    mixedSpecialistsOldGoal:measure(g.previousPlan,test,false,'lesson'),
    sameSpecialistsStandard:measure(g.previousPlan,old),mixedSpecialistsStandard:measure(g.previousPlan,test)},
  date17:score(test,{build:queues[0],give:retreat[0],date:17})},null,2));
