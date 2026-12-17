// Replay one unchanged plan as the opening judge order rotates.
import * as g from './game.mjs';
import {replay,search} from './search.mjs';
const fixed=g.references[0].slice();
fixed[2]='-:E'; fixed[3]='J:C'; fixed[5]='-:A'; fixed[7]='c:F';
const results=[];
for(let rotation=0;rotation<5;rotation++) {
  let portable=0;
  const checks=[];
  for(let seed=0;seed<1296;seed++) {
    const z={...g.scenario(seed),rotation};
    portable+=+replay(fixed,z).win;
    if (seed<5) {
      const {found,firstOrders,checkpointStates,examples}=search(z,48);
      checks.push({seed,found,firstOrders,checkpointStates,example:examples[0]});
    }
  }
  results.push({rotation,portable,checks});
}
console.log(JSON.stringify(results,null,2));
