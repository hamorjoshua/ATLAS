export const rulesVersion=2, catalogSize=116640;
export const targets=Object.freeze({"lesson":132,"standard":168,"distinction":185});
export const game='ATLAS', horizon=36, checkpoint=3;
const letters='ABCDEFGHIJK';
const names=[...letters,'W1','W2'];
// Preserve the three founders and offices. Permute two judges of each
// specialty across the six cities beyond the founding row.
const frontier=[];
function deal(prefix,bag) {
  if(!bag) frontier.push(prefix);
  for(const c of new Set(bag)) deal(prefix+c,bag.replace(c,''));
}
deal('','YXZXZY');
const direct=1, local=2;
const base=Array(36).fill('-');
for (const [t,m] of Object.entries({1:'D',2:'E',4:'J',5:'F',7:'G',10:'H',13:'K',16:'I',
  17:'f',18:'i',19:'g'})) base[t-1]=m;
export const lesson=base;
export const references=['D E H:C G b I F h +H J:H f - K - @J +B - - @G b:D +B +F - @F - b:F +B a +A h:G d f +D @B b +B'.split(' ')];

const perm=[[0,1,2],[1,2,0],[2,0,1],[2,1,0],[0,2,1],[1,0,2]];
const neighbors=Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>j)
  .filter(j=>Math.abs(i-j)===3 || (Math.abs(i-j)===1&&Math.floor(i/3)===Math.floor(j/3))));
export function scenario(seed) {
  let id=seed*871%1296;
  const due=[];
  for (const row of [[1,2,3],[1,2,3],[3,1,2]]) {
    due.push(...perm[id%6].map(x=>row[x]));
    id=Math.floor(id/6);
  }
  const index=(Math.floor(seed/1296)+17*(seed%1296))%frontier.length;
  return {due, types:'XYZ'+frontier[index]+'XY', pressureRows:perm[id].map(v=>(v+1)%3).slice(0,2)};
}

export function initial(z={}) {
  const roll=[1,11,2,0,12], rotation=z.rotation??0;
  const q=roll.slice(rotation).concat(roll.slice(0,rotation));
  return {q,mode:[1,1,1,...Array(8).fill(0)],autonomy:Array(9).fill(0),
    load:Array.from({length:11},()=>[]),funds:10,trust:8,credit:0,lost:false};
}
const slots = s => 2+s.mode[9]+s.mode[10];
// Each order explicitly selects the effective free priority. It can always be reset.
// An omitted suffix selects Pressure. This avoids duplicate keep/reset inputs.
function available(s) {
  const cmds=['-'], active=[];
  for (let i=0;i<11;i++) {
    if (s.mode[i]===direct) active.push(names[i]);
    else if (s.mode[i]===local && s.funds>=2+s.autonomy[i]) cmds.push('+'+names[i]);
    else if (!s.mode[i] && (i>=9?s.funds>=5:s.funds>=3&&neighbors[i].some(j=>s.mode[j]===direct)))
      cmds.push(names[i]);
  }
  if (s.funds>=1) {
    for (const i of s.q.slice(slots(s))) cmds.push('@'+names[i]);
    const sites=active.filter(a=>a<'J');
    if (sites.length>1) for (const a of sites) cmds.push(a.toLowerCase());
  }
  return {cmds,active};
}
export function legal(s,m) {
  const {cmds,active}=available(s);
  const [cmd,p,extra]=m.split(':');
  if (!cmds.includes(cmd) || extra!==undefined) return false;
  if (p===undefined || p==='age') return true;
  return (active.includes(p) && cmd!==p.toLowerCase()) || (cmd===p && names.includes(p)) || cmd==='+'+p;
}
export function orders(s) {
  const {cmds,active}=available(s);
  const all=[];
  for (const m of cmds) {
    all.push(m,m+':age');
    for (const id of active) if (m!==id.toLowerCase()) all.push(m+':'+id);
    if (/^\+?[A-K]$/.test(m)) all.push(m+':'+m.at(-1));
  }
  return all;
}
export function step(prev,m,t,z) {
  const s={...prev,q:prev.q.slice(),mode:prev.mode.slice(),autonomy:prev.autonomy.slice(),
    load:prev.load.map(row=>row.slice())};
  const [cmd,priority]=m.split(':'), protect=letters.indexOf(priority);
  const {mode,load,q,autonomy}=s;
  if (cmd[0]==='@') {
    const card=names.indexOf(cmd.slice(1));
    q.splice(q.indexOf(card),1);
    q.unshift(card);
    s.funds--;
  } else if (cmd!=='-') {
    const i=letters.indexOf(cmd.at(-1).toUpperCase());
    if (cmd===cmd.toLowerCase()) {
      mode[i]=local;
      q.splice(q.indexOf(i),1);
      s.funds--;
    } else {
      s.funds-=cmd[0]==='+' ? 2+autonomy[i] : (i>=9 ? 5 : 3);
      mode[i]=direct;
      if (i<9) autonomy[i]=0;
      q.push(i);
    }
  }
  const row=[14,20,26,32].includes(t)?z.pressureRows[0]:[29,35].includes(t)?z.pressureRows[1]:-1;
  for (let i=0;i<11;i++) {
    if (!mode[i]) continue;
    if (i>=9 ? t%2===+(i===9) : z.due[i]===1+(t-1)%3) load[i].push(t);
    if (Math.floor(i/3)===row) load[i].push(t);
    if (mode[i]===local&&load[i].length) {
      load[i].shift();
      autonomy[i]=Math.min(3,autonomy[i]+1);
    }
  }
  for (let j=0;j<slots(s);j++) {
    const card=q.shift();
    q.push(card);
    // In the bench study only, the missing judge still uses a slot.
    if(z.absent===card || (z.absent==="frontier" && card>=3 && card<=8))continue;
    let best=-1;
    for (let i=0;i<11;i++) {
      if (mode[i]!==direct || !load[i].length || (card<11 && z.types[card]!==z.types[i])) continue;
      if (i===protect) { best=i; break; }
      if (best<0) { best=i; continue; }
      const age=load[i][0]-load[best][0], size=load[best].length-load[i].length;
      if ((priority==='age'?(age||size):(size||age))<0) best=i;
    }
    if (best>=0) load[best].shift();
  }
  const over=load.filter(a=>a.length>=2).length;
  s.trust=Math.max(0,s.trust-over);
  s.lost=!s.trust;
  if (t%3===0&&!s.lost) {
    for (let i=0;i<9;i++) if (mode[i]&&!load[i].length) {
      s.credit+=mode[i]===direct?2:1;
      s.funds+=+(mode[i]===direct);
    }
    if (!over) s.trust=Math.min(8,s.trust+1);
  }
  return s;
}
export function verdict(s,level='standard') {
  if (!Object.hasOwn(targets,level)) throw new RangeError('Unknown target level');
  const target=targets[level];
  const held=s.mode.slice(0,9).filter(Boolean).length;
  const central=s.mode.slice(0,9).filter(v=>v===direct).length;
  return {win:!s.lost && held>=8 && central>=5 && s.credit>=target,credit:s.credit,
    held,central,trust:s.trust,funds:s.funds};
}
export function rank(s,t) {
  const {held,central}=verdict(s);
  const backlog=s.load.reduce((a,b)=>a+b.length,0);
  return s.credit + 2.5*held + 0.95*central + 1.3*(slots(s)-2)
    + s.trust*(t<20?1:1.8) - 1.6*backlog + .2*Math.min(5,s.funds);
}
export const key = s => JSON.stringify(s);

// Previously published stress plan, retained for comparisons.
export const previousPlan='D E -:E J:C F -:A G c:F - H - - K - - I f i g - - - - - - - - - - - - - - - - -'.split(' ');

// Include simple expansion policies in the transfer test, even when a
// particular search strongly prefers expediting and rotating the roll.
export const probes=[
  ...[15,16,18].map(n=>lesson.map((m,i)=>i<n?m:'-')),
  ...[0,1,2].map(k=>lesson.map((m,i)=>i<16?m:(i<19?['g','h','i'][(i-16+k)%3]:'-'))),
  references[0].map(m=>m.split(':')[0])
];

// An affordability-aware policy used by both portability checks.
export function follow(z,policy) {
  let s=initial(z),i=0,j=0;
  const plan=[];
  for(let t=1;t<=36;t++){
    let m='-';
    if(i<policy.build.length && legal(s,policy.build[i])) m=policy.build[i++];
    else if(i===policy.build.length && t>=policy.date && j<policy.give.length && legal(s,policy.give[j])) m=policy.give[j++];
    plan.push(m);
    s=step(s,m,t,z);
    if(s.lost)break;
  }
  return plan;
}
