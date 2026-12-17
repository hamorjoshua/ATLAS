// Plain-language turn report and move preview. Every figure comes from the engine's own states.
import {horizon,checkpoint,targets} from './game.mjs';

export const names=['Ashby','Bell Quay','Cairn','Ferry End','Eastgate','Fenwick','Greyhithe','Hale','Ivel','Office J','Office K'];
const ids=[...'ABCDEFGHIJK','W1','W2'];
export const list=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' and '+xs.at(-1);
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const unique=xs=>[...new Set(xs)];

// Sites that end the sitting with two or more open cases each cost one trust.
const crowded=s=>s.load.flatMap((row,i)=>row.length>=2?[names[i]]:[]);
const heardAt=hearings=>unique(hearings.map(h=>names[h.site]));

function action(s,order){
  const cmd=order.split(':')[0];
  if(cmd==='-')return null;
  if(cmd[0]==='@')return 'You moved judge '+cmd.slice(1)+' to the front of the ring for 1 fund.';
  const i=ids.indexOf(cmd.at(-1).toUpperCase());
  if(cmd===cmd.toLowerCase())return 'You delegated '+names[i]+' to its local bench for 1 fund.';
  if(cmd[0]==='+')return 'You recalled '+names[i]+' for '+(2+s.autonomy[i])+' funds.';
  return i>=9?'You opened '+names[i]+' for 5 funds. It adds a judge to each sitting.':'You joined '+names[i]+' for 3 funds.';
}

// turn is roll.mjs sitting(): {hearings,next,review}. wait is the same sitting with no order.
export function outlook(s,turn,wait,order){
  const heard=heardAt(turn.hearings), over=crowded(turn.next);
  const parts=[heard.length?'judges hear '+list(heard)+' today.':'no case is heard today.'];
  if(over.length)parts.push(list(over)+' '+(over.length===1?'keeps':'keep')+' 2+ cases: −'+over.length+' trust.');
  const r=turn.review;
  if(r.lost)parts.push('Trust runs out before the review.');
  else{
    const gain=r.credit-s.credit, when=r.period===turn.next.period?'Review today':'Review in period '+r.period;
    parts.push(when+': +'+gain+' credit'+(order.split(':')[0]==='-'?'':' (waiting gives +'+(wait.review.credit-s.credit)+')')+'.');
  }
  return parts.join(' ');
}

const skills={X:'Land',Y:'Toll',Z:'Water'};
const skill=(z,i)=>skills[z.types[i]]??'Any';

export function report(s,turn,order,z,target=targets.lesson){
  const {next,hearings,roll,draws}=turn, t=next.period, lines=[];
  const done=action(s,order);
  if(done)lines.push({text:done});
  const heard=heardAt(hearings.filter(h=>!h.local)), local=heardAt(hearings.filter(h=>h.local));
  const arrivals=next.load.flatMap((row,i)=>{
    const n=row.length-s.load[i].length+hearings.filter(h=>h.site===i).length;
    return n>0?[names[i]+(n>1?' ('+n+')':'')]:[];
  });
  lines.push({text:(arrivals.length?'New cases in '+list(arrivals)+'. ':'No new cases. ')+
    (heard.length?'Judges heard '+list(heard)+'.':'No judge heard a case.')+
    (local.length?' Local benches heard '+list(local)+'.':'')});
  // Name the judges who sat and any direct city that kept waiting for its kind of judge.
  const sat=roll.slice(0,draws);
  const waiting=next.mode.flatMap((mode,i)=>mode===1&&i<9&&next.load[i].length&&!hearings.some(h=>h.site===i)?[i]:[]);
  if(waiting.length){
    // A matching judge who sat was busy elsewhere. Otherwise none of the right kind sat.
    const fits=i=>sat.some(j=>j>10||z.types[j]===z.types[i]);
    const busy=waiting.filter(fits), unmatched=waiting.filter(i=>!fits(i));
    const kinds=unique(unmatched.map(i=>skill(z,i)));
    lines.push({text:'Sitting: '+list(sat.map(j=>ids[j]+' ('+skill(z,j)+')'))+'.'+
      (unmatched.length?' '+list(unmatched.map(i=>names[i]))+' needs '+list(kinds.map(k=>'a '+k))+' judge.':'')+
      (busy.length?' '+list(busy.map(i=>names[i]))+' got no free judge.':'')});
  }
  const over=crowded(next);
  if(over.length)lines.push({tone:'loss',text:list(over)+' still '+(over.length===1?'has':'have')+' 2+ cases waiting: −'+over.length+' trust.'});
  if(t%checkpoint===0&&!next.lost){
    const held=[...Array(9).keys()].filter(i=>next.mode[i]);
    const clear=held.filter(i=>!next.load[i].length), stuck=held.filter(i=>next.load[i].length);
    const credit=next.credit-s.credit, funds=clear.filter(i=>next.mode[i]===1).length;
    lines.push({tone:credit?'gain':'loss',text:'Review: +'+credit+' credit'+(funds?' and +'+plural(funds,'fund'):'')+
      ' from '+clear.length+(clear.length===1?' clear city':' clear cities')+'.'+
      (stuck.length?' '+list(stuck.map(i=>names[i]))+' had open cases and paid nothing.':'')});
    if(!over.length&&next.trust>s.trust)lines.push({tone:'gain',text:'No city had 2+ cases: +1 trust.'});
  }
  if(next.lost)lines.push({tone:'loss',text:'Trust reached 0. The campaign is over.'});
  else lines.push({tone:'pace',text:pace(next,target)});
  return {title:'Period '+t,lines};
}

export function pace(s,target=targets.lesson){
  const reviews=Math.floor(horizon/checkpoint)-Math.floor(s.period/checkpoint);
  const held=s.mode.slice(0,9).filter(Boolean).length, direct=s.mode.slice(0,9).filter(v=>v===1).length;
  const cities='Cities '+held+' / 8 held, '+direct+' / 5 not local.';
  if(s.credit>=target)return 'Credit target reached. '+cities;
  if(!reviews)return 'Credit finished '+(target-s.credit)+' short of '+target+'. '+cities;
  // A clear city pays 2 per review under direct rule and 1 when local.
  const most=s.mode.slice(0,9).reduce((a,v)=>a+(v===1?2:v?1:0),0);
  return 'Credit '+s.credit+' / '+target+': '+Math.round((target-s.credit)/reviews*10)/10+
    ' per review needed over '+plural(reviews,'review')+'. Your cities pay at most '+most+'. '+cities;
}
