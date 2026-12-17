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
     facts:'Suppose H stays. F and G each have a case they can hear locally today. City I has a clear docket. A clear city earns one credit locally or two on the common bench. A returning judge joins the end of the roll.',
     question:'Which return raises today’s credit?',
     answer:'Bring city I back for 4 funds. Its extra credit raises the review from 15 to 16. Bringing back F or G leaves its case unheard and drops the review to 14.'
   }}
];
publish({game:g.game,title:'The Common Bench',cases,
 guide:'Judges sit in roll order and hear one matching case each. W1 and W2 are senior justices who can hear anything. A judge with no matching case sits idle. A city clears only when every case is heard.',
 note:'All four positions come from the seed-zero lesson. Record the first answer before giving hints. Run the full roll on a 360 px phone. Ask the player to read slots 5 and 13 aloud and identify today’s draw.'});
