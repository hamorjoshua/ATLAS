import {readFileSync,writeFileSync} from 'node:fs';
const letters='ABCD';
function board(c) {
  return 'In draw order, with '+c.draws+' sitting today\n\n'+c.roll.map(([id,skill],i)=>(i+1)+'. '+id+' · '+skill).join('\n');
}
export function publish(pack) {
  const {game,title,guide,note,cases}=pack;
  const md=['# '+title+' · Blind forecasts',guide,note,
    'For each case record a letter and confidence from 1 to 5. Keep the key separate until all four answers are in.'];
  const csv=['case,skill,answer,explanation'];
  for(const [i,c] of cases.entries()){
    if(!c.answers[c.key]||c.answers.length>4)throw Error('Invalid key');
    md.push('## '+(i+1)+' · '+c.title,'*'+c.tag+'*',board(c),c.facts,'**'+c.question+'**',
      c.answers.map((x,j)=>'- '+letters[j]+' · '+x).join('\n'));
    csv.push([i+1,c.id,letters[c.key],'"'+c.why.replaceAll('"','""')+'"'].join(','));
  }
  const page=readFileSync(new URL('./field.html',import.meta.url),'utf8')
    .replaceAll('%%GAME%%',game).replaceAll('%%TITLE%%',title)
    .replace('%%CREST%%',readFileSync(new URL('../../assize.svg',import.meta.url),'utf8').trim())
    .replace('%%DATA%%',JSON.stringify(pack).replaceAll('<','\\u003c'));
  writeFileSync('playtest.html',page);
  writeFileSync('KEY.csv',csv.join('\n')+'\n');
  writeFileSync('FORECAST.md',md.join('\n\n')+'\n');
}
