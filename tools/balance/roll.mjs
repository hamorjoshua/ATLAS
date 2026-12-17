import {legal,step,checkpoint,horizon} from './game.mjs';

// Record only this sitting. Later periods through the review use Pressure and Wait.
export function sitting(state,order,layout){
  if(state.lost||state.period>=horizon||!legal(state,order))throw Error('Invalid sitting');
  const hearings=[];
  const next=step(state,order,state.period+1,layout,h=>hearings.push(h));
  const draws=2+next.mode[9]+next.mode[10];
  // Each drawn judge has already moved to the back in the signed state.
  const roll=next.q.slice(-draws).concat(next.q.slice(0,-draws));
  let review=next;
  while(!review.lost&&review.period%checkpoint)review=step(review,'-',review.period+1,layout);
  return {hearings,roll,draws,next,review};
}
