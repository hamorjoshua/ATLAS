// Check each recorded order against the public rules. The files group boards
// by the founding assize dates, so a deal needs only one of the six parts.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as g from './game.mjs';
import {family,fromCover} from './deal.mjs';
const dir=new URL('../../docs/balance/',import.meta.url);
const seen=new Set(),digest=createHash('sha256'),parts=[];
let count=0,age=0;
for(const dates of ['123','132','213','231','312','321']){
  const filename='ATLAS-lines-'+dates+'.json';
  const part=JSON.parse(readFileSync(new URL(filename,dir)));
  const records=part.rows.flatMap(group=>Object.keys(group.index).map(Number));
  for(const seed of records){
    if(seen.has(seed)||!family(g.scenario(seed)).endsWith(dates))throw Error('Unexpected seed '+seed);
    const proof=fromCover(seed,part);
    if(!proof)throw Error('Unverified board '+seed);
    if(proof.orders.includes(':age'))age++;
    digest.update(seed+' '+proof.orders+'\n');
    seen.add(seed);
  }
  const routes=part.rows.reduce((n,x)=>n+x.routes.length,0);
  count+=routes;
  parts.push({filename,verified:records.length,routes});
}
if(seen.size!==g.catalogSize)throw Error('Incomplete atlas');
const summary={game:g.game,rules:g.rulesVersion,targets:g.targets,attempted:g.catalogSize,
  verified:seen.size,routes:count,withAge:age,parts,sha256:digest.digest('hex')};
console.log(summary);
writeFileSync(new URL('ATLAS-cover.json',dir),JSON.stringify(summary,null,2)+'\n');
