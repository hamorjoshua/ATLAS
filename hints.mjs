import {tip,opening} from './tips.mjs';
import {targets} from './tools/balance/game.mjs';

export const lessonOrder=(move,turn)=>turn>=4 || !/^[JKa-i]/.test(move);

// Reconstruct the choices at each judge's seat, before that judge hears
// a case. The engine already records the actual order of the hearings.
function competes({preview,types}){
  const {next,hearings}=preview;
  const count=next.load.map(row=>row.length);
  for(const h of hearings)if(!h.local)count[h.site]++;
  for(const {site,judge,local} of hearings){
    if(local)continue;
    if(count.some((n,i)=>i!==site && n && next.mode[i]===1 &&
        (judge>10 || types[judge]===types[i])))return true;
    count[site]--;
  }
  return false;
}
function specialist({preview,types}){
  const {next,roll,draws}=preview;
  return roll.slice(draws).find(j=>j<11 && next.load.some((load,i)=>
    load.length && next.mode[i]===1 && types[j]===types[i]));
}
const risk=s=>s.preview.next.load.findIndex(row=>row.length>=2);
const recall=s=>s.legal.find(m=>m.startsWith('+'));
export const hints=[
  opening('county','Your county','You hold Ashby, Bell Quay and Cairn. Each city files cases on a three-period cycle. Its stack shows the cases still open.','#cities'),
  opening('roll','The roll','Judges sit in turn around the ring. Those at the front hear one case each if qualified, then move to the back.','#estate'),
  opening('skills','Judge specialties','Land, toll and water judges hear only their kind of case. The two circuit judges hear anything.','.front .face'),
  opening('ahead','Read ahead','Tap a date to see which judges will sit. The roll is predictable all the way to the review.','#bench'),
  opening('seal','Seal the sitting','Choose an order or wait for free. Nothing happens until you seal.','#sign'),
  tip('trust','Protect trust','Each site left with two or more open cases costs one trust. Clear the stack before the close. At zero trust the circuit is lost.',
    s=>'[data-site="'+risk(s)+'"] .papers',s=>s.turn>1 && risk(s)>=0),
  tip('review','County reviews','Every third period is a review. Each clear direct city earns 2 credit and 1 fund. Recover one trust if every stack has at most one case.',
    ()=>document.querySelector('#bench button:last-child')||'#stakes',s=>s.turn>=2),
  tip('city','A new city','Pay 3 funds to take a neighbouring city. Its judge joins the back of the roll. Finish with eight cities, five held directly.',
    '#cities .available',s=>s.turn>=4 && s.legal.some(m=>/^[A-I]$/.test(m))),
  tip('first','Bring a judge forward','Tap a waiting specialist to move them to the front for 1 fund. Check the hearing arrows before you seal.',
    s=>'[data-judge="'+specialist(s)+'"]',s=>s.turn>=4 && s.funds>=1 && specialist(s)!==undefined),
  tip('priority','Case priority','Use Pressure for the biggest backlog or Age for the oldest case. Choose Protect to put a particular site first.',
    '#priority',s=>s.turn>1 && competes(s)),
  tip('local','Local bench','Delegate for 1 fund and the city hears its own cases. Its judge leaves the roll for at least three periods.',
    '#local',s=>s.turn>=4 && s.held>=4 && s.legal.some(m=>/^[a-i]$/.test(m))),
  tip('offices','Open offices','An office costs 5 funds and adds a judge and a draw. It files a case every other period and earns no credit.',
    '#offices .available',s=>s.turn>=4 && s.legal.some(m=>m==='J'||m==='K')),
  tip('pressure','Pressure periods','Extra cases arrive in periods 14, 20, 26, 29, 32 and 35. Look for red dates and plan the roll ahead.',
    '#bench',s=>s.turn>=13 && s.turn<=35),
  tip('recall','Recall a judge','Bring a local city back for 2 funds plus its autonomy. Its judge rejoins the back of the roll.',
    s=>'[data-site="'+'ABCDEFGHI'.indexOf(recall(s)[1])+'"]',s=>!!recall(s)),
  tip('final','The final review',`At period 36 you need eight cities, five held directly and ${targets.lesson} credit. Keep trust above zero.`,
    '#score',s=>s.turn>=30)
];
