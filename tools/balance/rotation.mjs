// Replay one unchanged plan as the opening judge order rotates.
import * as g from './game.mjs';
import {replay,search} from './search.mjs';
const fixed=g.previousPlan;
const results=[];
for(let rotation=0;rotation<5;rotation++) {
  let portable=0;
  const checks=[];
  for(let seed=0;seed<1296;seed++) {
    const z={...g.scenario(seed),types:g.scenario(0).types,rotation};
    portable+=+replay(fixed,z,undefined,g.initial(z),0,"lesson").win;
    if (seed<5) {
      const {found,firstOrders,checkpointStates,examples}=search(z,48,{level:"lesson"});
      checks.push({seed,found,firstOrders,checkpointStates,example:examples[0]});
    }
  }
  results.push({level:"lesson",rotation,portable,checks});
}
console.log(JSON.stringify(results,null,2));
