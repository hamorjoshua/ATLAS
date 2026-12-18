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
// Teaching order: the goal first, then one idea per tip. Three opening tips
// run before the first move; after that the game shows at most one a turn.
export const hints=[
  opening('goal','Your goal',`By period 36, hold eight cities, at least five not local, and earn ${targets.lesson} credit. If trust falls to zero, you lose.`,'#score'),
  opening('roll','The judges','Judges take turns around the ring. Each sitting, the judges at the front hear a case in one of your cities, then go to the back.','#estate'),
  opening('seal','Your move','Tap a city, office or judge to see it, and tap it again to give an order there. Or wait for free. Then seal the sitting.','#sign'),
  tip('trust','Too many cases','A city left with two or more open cases at the end of a sitting costs 1 trust. Clear this one soon.',
    s=>'[data-site="'+risk(s)+'"] .papers',s=>s.turn>1 && risk(s)>=0),
  tip('skills','Judge types','Land, toll and water judges only hear their own kind of case. The two judges marked Any hear anything.',
    '.front .face',s=>s.turn>=2),
  tip('review','Reviews pay','Every third period is a review. Each city of yours with no open cases pays 2 credit and 1 fund.',
    ()=>document.querySelector('#bench button:last-child')||'#stakes',s=>s.turn>=2),
  tip('ahead','Read ahead','The order of judges never changes by chance. Tap Next or Review to see who will sit.',
    '#bench',s=>s.turn>=3),
  tip('city','Grow the county','Tap a faded city next to yours, then tap it again, to take it for 3 funds. Its judge joins the back of the ring.',
    '#cities .available',s=>s.turn>=4 && s.legal.some(m=>/^[A-I]$/.test(m))),
  tip('priority','Which case first','When two cities want the same judge, this switch decides. Pressure picks the biggest pile, Age the oldest case, Protect your chosen city.',
    '#priority',s=>s.turn>1 && competes(s)),
  tip('first','Skip the line','Tap a waiting judge twice to move them to the front for 1 fund, so the right one sits today. Tap again to cancel.',
    s=>'[data-judge="'+specialist(s)+'"]',s=>s.turn>=4 && s.funds>=1 && specialist(s)!==undefined),
  tip('local','Local bench','For 1 fund a city judges its own cases and its judge leaves the ring. A local city earns 1 credit per review instead of 2.',
    '#local',s=>s.turn>=4 && s.held>=4 && s.legal.some(m=>/^[a-i]$/.test(m))),
  tip('offices','Open an office','For 5 funds an office adds a judge to the ring. It brings its own cases and earns no credit.',
    '#offices .available',s=>s.turn>=4 && s.legal.some(m=>m==='J'||m==='K')),
  tip('pressure','Busy periods','Extra cases arrive in periods 14, 20, 26, 29, 32 and 35. Plan the ring for them now.',
    '#bench',s=>s.turn>=13 && s.turn<=35),
  tip('recall','Bring a city back','A local city can rejoin your ring for 2 funds plus its autonomy.',
    s=>'[data-site="'+'ABCDEFGHI'.indexOf(recall(s)[1])+'"]',s=>!!recall(s)),
  tip('final','The finish',`At period 36 you need eight cities, at least five not local, ${targets.lesson} credit, and trust above zero.`,
    '#score',s=>s.turn>=30)
];
