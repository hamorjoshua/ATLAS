import * as g from './game.mjs';

// Historical test inputs never imported by the browser.
export const references=['D E H:C G b I F h +H J:H f - K - @J +B - - @G b:D +B +F - @F - b:F +B a +A h:G d f +D @B b +B'.split(' ')];

// Previously published stress plan, retained for comparisons.
export const previousPlan='D E -:E J:C F -:A G c:F - H - - K - - I f i g - - - - - - - - - - - - - - - - -'.split(' ');

// Include simple expansion policies in the transfer test, even when a
// particular search strongly prefers expediting and rotating the roll.
export const probes=[
  ...[15,16,18].map(n=>g.lesson.map((m,i)=>i<n?m:'-')),
  ...[0,1,2].map(k=>g.lesson.map((m,i)=>i<16?m:(i<19?['g','h','i'][(i-16+k)%3]:'-'))),
  references[0].map(m=>m.split(':')[0])
];

export const benchmarks=[...references,...probes,previousPlan,g.lesson];
export const value=g.rank;
export function strategies(sample,bot){
  const wins=allowed=>sample.filter(seed=>bot(g.scenario(seed),
    (after,t,z,m)=>allowed(m)?value(after,t,z):-Infinity).win).length;
  return {noDelegation:wins(m=>!(/^[a-i]/.test(m))),pressureOnly:wins(m=>!m.includes(':'))};
}
