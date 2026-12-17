import * as g from './game.mjs';
import {publish} from './field.mjs';

const z=g.scenario(0),ids=[...'ABCDEFGHIJK','W1','W2'];
const skills={X:'Land',Y:'Toll',Z:'Water'};
const roll=s=>s.q.map(i=>[ids[i],i>10?'Any':skills[z.types[i]]]);
const act=(s,m,t)=>{
  if(!g.legal(s,m))throw Error('Invalid study order '+m);
  return g.step(s,m,t,z);
};
const before=n=>g.lesson.slice(0,n).reduce((s,m,i)=>act(s,m,i+1),g.initial(z));
const early=before(2),wait=act(early,'-',3),protect=act(early,'-:C',3);
const full=before(16),late=before(20);
const keep=act(late,'-',21),home=act(late,'h',21);
const resumeF=act(late,'+F',21),resumeG=act(late,'+G',21),resumeI=act(late,'+I',21);
if(wait.credit!==8||wait.load[2].length!==1||protect.credit!==10||full.q.length!==13||full.q.indexOf(12)!==4||
   home.load[2].length!==1 || keep.load[2].length!==0 || keep.credit-home.credit!==3)
  throw Error('A study answer changed');
if(keep.credit-late.credit!==15 || resumeF.credit!==keep.credit-1 || resumeG.credit!==keep.credit-1 ||
   resumeI.credit!==keep.credit+1 || resumeF.load[5][0]!==21 || resumeG.load[6][0]!==21 ||
   resumeI.load[8].length || 2+late.autonomy[8]!==4)
  throw Error('Check the period 21 return comparison');
// Keep the same waiting policy after period 21 in all four branches.
const returns=['-','+F','+G','+I'].map(order=>{
  let state=act(late,order,21);
  const today=state.credit-late.credit;
  const cost=order==='-'?0:2+late.autonomy[ids.indexOf(order[1])];
  for(let t=22;t<=27;t++)state=act(state,'-',t);
  if(state.lost)throw Error('Return line ended before the third review');
  return {name:order==='-'?'Wait':'Resume '+order[1],cost,today,
    credit:state.credit-late.credit,funds:state.funds};
});
const prompts=[22,23].map(reserve=>{
  const eligible=returns.filter(r=>r.funds>=reserve).sort((a,b)=>b.credit-a.credit);
  if(!eligible.length||eligible[0].credit===eligible[1]?.credit)throw Error('No unique best return');
  return {question:'Finish with at least '+reserve+' funds',key:returns.indexOf(eligible[0])};
});
const cases=[
  {id:'older',title:'A hearing slips',tag:'Period 3 · Two draws',
   roll:roll(early),draws:2,facts:'Bell Quay (B) has a toll case from period 2. Cairn (C) has a new water case. These are the only open cases. Pressure puts the older case first on equal backlogs.',
   question:'If you wait, which city misses this review?',
   answers:['Bell Quay','Cairn','Neither'],key:1,
   why:'Senior Justice II hears Bell Quay’s older case. D can only hear tolls, so Cairn waits. Four cities clear for eight credit.'},
  {id:'protect',title:'One change at the desk',tag:'Period 3 · Same two draws',
   roll:roll(early),draws:2,facts:'The same two cases are waiting. You protect Cairn (C), so the first eligible judge must serve it. A clear city earns two credit. Three other cities are clear already.',
   question:'What does the bench earn at review?',
   answers:['6 credit','8 credit','10 credit'],key:2,
   why:'W2 hears Cairn. D is now free to serve Bell Quay. All five cities clear.'},
  {id:'roll',title:'A full bench',tag:'Period 17 · Both offices open',
   roll:roll(full),draws:4,facts:'W1 and W2 are the senior justices.',
   question:'Which senior justice sits first, and does that justice sit today?',
   answers:['W2 · just outside today’s draw','W2 · today','W1 · today','W1 · after today'],key:0,
   why:'The first four slots are E, F, C and A. W2 is fifth. W1 is thirteenth. Only the first four sit today.'},
  {id:'recall',title:'Hale wants its judge back',tag:'Period 21 · Four draws',
   roll:roll(late),draws:4,facts:'Cairn has a new water case. K and B have older toll work. Another older toll case at D has priority over Cairn for W1. Sending H home removes its water judge before the draw and promotes E, a land judge.',
   question:'If H leaves now, what happens to Cairn?',
   answers:['E hears the case','It misses review','W1 hears the case'],key:1,
   why:'H would have heard Cairn. W1 takes an older case. E cannot hear water disputes. Total review credit falls from 15 to 12.',
   followUp:{
     facts:'Keep H on the bench. F and G can clear a case locally today. I has no case. A returning judge goes to the back of the roll. A clear city earns one credit locally or two on the bench. Central clearances also earn one fund.',
     question:'Which order earns the most credit through period 27?',
     instructions:'Spend from five funds now, then wait through reviews 21, 24 and 27. Compare both treasury requirements. The reserve applies only at the end.',
     options:returns.map(row=>({...row,summary:['Today · '+row.today+' credit',
       'Through 27 · '+row.credit+' credit','Left · '+row.funds+' funds']})), prompts,
     answer:'I is clear, so returning it raises today’s credit from 15 to 16. F or G loses its local hearing and earns 14 in total today. Over three reviews I gains three credit over waiting but leaves one fewer fund. Only waiting preserves 23.'
   }}
];
publish({game:g.game,title:'The Common Bench',cases,
 guide:'Judges sit in roll order and hear one matching case each. W1 and W2 are senior justices who can hear anything. A judge with no matching case sits idle. A city clears only when every case is heard.',
 note:'All four positions come from the seed-zero lesson. Record the first answer before giving hints. Run the full roll on a 360 px phone. Ask the player to read slots 5 and 13 aloud and identify today’s draw.'});
