import {drag,play} from './interaction.mjs';
import {scenario,initial,lesson,step,orders,verdict,horizon,targets} from './tools/balance/game.mjs';
import {sitting} from './tools/balance/roll.mjs';
import {createTips} from './tips.mjs';
import {hints,lessonOrder} from './hints.mjs';
import {createTerms} from './terms.mjs';
import {glossary} from './glossary.mjs';

createTerms(glossary);

const guide=createTips('ATLAS',hints);
const el=id=>document.getElementById(id);
const board=scenario(0);
const ids=[...'ABCDEFGHIJK','W1','W2'];
const names=['Ashby','Bell Quay','Cairn','Ferry End','Eastgate','Fenwick','Greyhithe','Hale','Ivel','Office J','Office K'];
const skill=i=>({X:'Land',Y:'Toll',Z:'Water'})[board.types[i]]??'Any';
let history,site,command,priority,picking;
// A double tap is two taps on the same judge or place within DOUBLE_TAP ms. It is read from
// pointer events, because iOS can swallow the second click. A slower second tap only selects.
const DOUBLE_TAP=350;
let lastTap={key:'',index:-1,time:0},down=null,judgeShown=-1,cityShown=-1;
document.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
document.addEventListener('pointerup',e=>{
  const node=e.target.closest('#rail [data-judge],#cities [data-site],#offices [data-site]'), s=history?.at(-1);
  if(!node||node.disabled||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>10||!s||s.lost||s.period>=horizon||picking)return;
  const key='judge' in node.dataset?'judge':'site', i=+node.dataset[key], now=performance.now();
  if(lastTap.key!==key||lastTap.index!==i||now-lastTap.time>DOUBLE_TAP){lastTap={key,index:i,time:now};return;}
  lastTap={key:'',index:-1,time:0};
  // The ring may move, so the click that follows would land on whoever took this place.
  const suppress=c=>{c.preventDefault();c.stopImmediatePropagation();};
  document.addEventListener('click',suppress,{capture:true,once:true});
  setTimeout(()=>document.removeEventListener('click',suppress,true),400);
  double(key,i);
});
// Double tap a judge to send them first, or a city or office to join or open it. Again cancels.
function double(key,i){
  const id=ids[i], cmd=key==='judge'?'@'+id:id, legal=orders(history.at(-1));
  if(key==='judge')judgeShown=i;else cityShown=i;
  site=i;priority='';picking=false;
  if(command===cmd)command='-';
  else if(legal.includes(cmd))command=cmd;
  render();
}
const order=()=>command+(priority?':'+priority:'');

let unlocked=false;
function start(count){
  guide.restart();
  unlocked=false;
  history=[initial(board)];
  for(let t=1;t<=count;t++)history.push(step(history.at(-1),lesson[t-1],t,board));
  reset();
}

function reset(){
  const s=history.at(-1);
  const choices=orders(s);
  const invite=choices.find(m=>/^[A-I]$/.test(m));
  site=invite?ids.indexOf(invite):s.mode.indexOf(1);
  command='-';
  priority='';
  picking=false;
  judgeShown=cityShown=-1;
  render();
}

// Open cases show as a number in a squircle; a city with none shows nothing.
// Two or more turn red, since that costs trust at the end of the sitting.
// Before sealing, a case being heard still counts here, outlined in the hearing
// colour: it only leaves the pile once the order is sealed. Red follows what
// will still be open after the sitting.
function papers(count,ghost=false,heard=0){
  if(ghost)return '';
  const open=count-heard;
  return `<i class="papers ${open>=2?'many':''} ${heard?'hearing':''}" ${count?'':'data-none'} role="img" aria-label="${count} open${heard?', '+heard+' being heard':''}">${count||''}</i>`;
}
function tile(i,s,preview,legal,wait){
  const id=ids[i],next=preview?.next??s,mode=next.mode[i],open=next.load[i].length;
  const ghost=wait?.review.load[i].length;
  const heard=preview?.hearings.find(h=>h.site===i);
  const hearing=preview?.hearings.filter(h=>h.site===i).length??0, count=open+hearing;
  const caption=mode===2?(next.recall[i]>next.period+1?'Locked '+next.recall[i]:'Local'):
    !mode?(legal.includes(id)?(i<9?'join for 3 funds':'open for 5 funds'):'Closed'):count?count+' open'+(heard?', heard by '+(heard.local?'the local bench':ids[heard.judge]):''):'Clear';
  return `<button data-site="${i}" ${preview?'':'disabled'}
    class="${mode===1?'held':mode?(next.recall[i]>next.period+1?'local locked':'local'):legal.includes(id)?'available':'closed'} ${open>=2?'risk':''}"
    aria-label="${id}, ${names[i]}, ${skill(i)}, ${caption}${ghost!==undefined&&wait.review.mode[i]?', '+ghost+' open if waiting at review':''}" aria-pressed="${i===site}">
    <b class="skill ${skill(i)}"><span>${id}</span>${i<9&&mode?papers(count,false,hearing):''}</b>
    ${i<9?`<span class="cityName">${names[i]}</span>`:'Office'}
    ${i>=9&&mode?papers(count,false,hearing):''}
    ${mode===2?`<small>${caption}</small>`:''}
  </button>`;
}

let sittings=[],showing=0;
// The roll is a line, not a circle: arrows run clockwise from the crown to the
// last judge, with no arrow from the last judge back to the crown.
function loop(frame){
  const rail=el('estate').getBoundingClientRect(), judges=[...el('rail').querySelectorAll('[data-judge]')];
  if(judges.length<2||!rail.width)return '';
  const cx=rail.left-frame.left+rail.width/2, cy=rail.top-frame.top+rail.height/2;
  const rx=.42*rail.width, ry=.42*rail.height;
  const angle=node=>{
    const box=node.getBoundingClientRect();
    return Math.atan2((box.left-frame.left+box.width/2-cx)/rx,-(box.top-frame.top+box.height/2-cy)/ry);
  };
  const at=t=>(cx+rx*Math.sin(t)).toFixed(1)+' '+(cy-ry*Math.cos(t)).toFixed(1);
  const pad=(judges[0].offsetWidth/2+5)/Math.min(rx,ry);
  return judges.slice(0,-1).map((node,n)=>{
    let a=angle(node), b=angle(judges[n+1]);
    while(b<=a)b+=2*Math.PI;
    a+=pad; b-=pad;
    if(b-a<.04)return '';
    const points=Array.from({length:13},(_,k)=>at(a+(b-a)*k/12));
    const d='M'+points.join(' L');
    return `<path d="${d}" fill="none" stroke="#ffedb6" stroke-width="5" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#3b2412" stroke-width="2.5" stroke-linecap="round" marker-end="url(#onward)"/>`;
  }).join('');
}
function drawRoutes(index){
  showing=index;
  const turn=sittings[index],map=el('paths'),frame=map.getBoundingClientRect();
  if(!turn||!frame.width)return;
  const center=node=>{
    const box=node.getBoundingClientRect();
    return [box.left-frame.left+box.width/2,box.top-frame.top+box.height/2];
  };
  const path=turn.hearings.map(({judge,site,local})=>{
    if(local)return '';
    const from=document.querySelector('[data-judge="'+judge+'"]');
    const to=document.querySelector('[data-site="'+site+'"]');
    const [x,y]=center(from),[u,v]=center(to);
    const length=Math.hypot(u-x,v-y),r=Math.min(length*.45,to.offsetWidth*.33);
    const d=`M${x} ${y} L${u-(u-x)*r/length} ${v-(v-y)*r/length}`;
    return `<path d="${d}" stroke="#ffedb6" stroke-width="5"/><path d="${d}" stroke="#772338" stroke-width="2.5" marker-end="url(#arrow)"/>`;
  }).join('');
  map.innerHTML=`<defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
    <path d="M0 0 5 2.5 0 5Z" fill="#772338" stroke="#ffedb6" stroke-width=".45"/></marker>
    <marker id="onward" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto">
    <path d="M0 0 5 2.5 0 5Z" fill="#3b2412"/></marker></defs>${loop(frame)}${path}`;
  el('bench').querySelectorAll('button').forEach((node,i)=>node.setAttribute('aria-pressed',i===index));
  document.querySelectorAll('[data-judge]').forEach(node=>node.classList.toggle('sits',
    turn.roll.slice(0,turn.draws).includes(+node.dataset.judge)));
}
new ResizeObserver(()=>drawRoutes(showing)).observe(el('estate'));
el('bench').onclick=e=>{
  const button=e.target.closest('[data-sitting]');
  if(button)drawRoutes(+button.dataset.sitting);
};
function rail(preview,wait){
  const {roll,draws}=preview;
  sittings=[preview];
  let next=preview.next;
  while(!next.lost&&next.period%3){
    const turn=sitting(next,'-',board);
    sittings.push(turn);next=turn.next;
  }
  const unchanged=wait.roll;
  el('echo').innerHTML=unchanged.map((j,n)=>{
    const theta=2*Math.PI*(n-(wait.draws-1)/2)/unchanged.length;
    const face=j>10?j-8:'XYZ'.indexOf(board.types[j]);
    return `<span class="old" style="left:${50+32*Math.sin(theta)}%;top:${50-32*Math.cos(theta)}%" title="Wait · ${ids[j]}">
      <i class="face f${face}"></i>${ids[j]}</span>`;
  }).join('');
  // Outlines of the old seats matter only when an order reorders the line.
  el('echo').hidden=command[0]!=='@';
  // Seats keep the spacing of the ring as it stands. A judge a Join would add goes in the gap
  // after the last seat, so previewing an order never moves the judges already there.
  const seats=unchanged.length, centre=(wait.draws-1)/2;
  const seatAngle=n=>2*Math.PI*(n<seats?n-centre:seats-1-centre+(n-seats+1)/(roll.length-seats+1))/seats;
  el('rail').innerHTML=roll.map((j,n)=>{
    const theta=seatAngle(n);
    const face=j>10?j-8:'XYZ'.indexOf(board.types[j]);
    const heard=preview.hearings.find(h=>!h.local&&h.judge===j);
    const label=`Seat ${n+1}, ${ids[j]}, ${skill(j)}, ${n>=draws?'waiting':heard?'hears '+names[heard.site]:'idle'}`;
    return `<button class="${n<draws?'sits':''} ${n===0?'front':''}" data-judge="${j}" data-theta="${(theta*180/Math.PI).toFixed(2)}"
      style="left:${50+42*Math.sin(theta)}%;top:${50-42*Math.cos(theta)}%"
      title="${label}" aria-label="${label}" aria-pressed="${command==='@'+ids[j]}">
      <i class="face f${face}"></i><b>${ids[j]} <small>${skill(j)}</small></b></button>`;
  }).join('');
  el('bench').innerHTML=sittings.map(({next,roll,draws,hearings},n)=>{
    const t=next.period, surge=[14,20,26,29,32,35].includes(t);
    const list=roll.slice(0,draws).map(j=>{
      const h=hearings.find(x=>!x.local&&x.judge===j);
      return ids[j]+' → '+(h?ids[h.site]:'idle');
    }).join(', ');
    return `<button data-sitting="${n}" class="${surge?'surge':''}" title="${list}" aria-label="Period ${t}, ${list}">
      ${n===0?'Today':t%3?'Next':'Review'} ${t}</button>`;
  }).join('');
  drawRoutes(0);
}
function folio(s,preview,wait,legal){
  const id=ids[site],mode=s.mode[site];
  const btn=(m,label)=>legal.includes(m)?`<button data-order="${m}" aria-pressed="${command===m}">${label}</button>`:'';
  const canLocal=legal.includes(id.toLowerCase());
  el('site').textContent=names[site]??'Circuit '+id;
  const sits=preview.roll.slice(0,preview.draws).includes(site);
  el('status').textContent=picking==='local'?'Tap a city to delegate':picking?'Tap a direct site':command==='@'+id?'First · double-tap to cancel':
    judgeShown===site?(sits?'Sitting today':legal.includes('@'+id)?'Double-tap to seat first · 1':'Needs 1 fund to seat first'):
    command===id?(site>=9?'Opening · 5 funds':'Joining · 3 funds')+' · double-tap to cancel':
    cityShown===site&&legal.includes(id)?(site>=9?'Double-tap to open · 5':'Double-tap to join · 3'):mode===2?'Local · autonomy '+s.autonomy[site]:mode?`${s.load[site].length} open · ${skill(site)}`:
    site>10?'All cases':legal.includes(id)?'Available':'Unavailable';
  el('local').disabled=!legal.some(m=>/^[a-i]$/.test(m));
  el('local').textContent=canLocal?'Delegate '+id+' · 1':'Local bench';
  el('local').setAttribute('aria-pressed',command===id.toLowerCase()||picking==='local');
  el('options').innerHTML=btn('-','Wait')+btn(id,site>=9?'Open · 5':'Join · 3')+
    btn(id.toLowerCase(),'Delegate · 1')+btn('+'+id,'Recall · '+(2+s.autonomy[site]))+btn('@'+id,'First · 1');
  el('priority').innerHTML=['','age','pick'].map((p,i)=>
    `<button data-priority="${p}" aria-pressed="${i===2?picking===true||!!priority&&priority!=='age':!picking&&priority===p}">
    ${['Pressure','Age','Protect'+(priority&&priority!=='age'?' '+priority:'')][i]}</button>`).join('');
  const r=preview.review;
  const pressures=[14,20,26,29,32,35].filter(t=>t>s.period);
  el('surges').textContent=pressures.length?'Extra filings · '+pressures.map(t=>{
    const row=board.pressureRows[t===29||t===35?1:0];
    return t+' ('+ids.slice(3*row,3*row+3).join('')+')';
  }).join(' · '):'No further surges.';
  el('forecast').innerHTML=`<b>${r.lost?'Trust exhausted':'Review '+r.period}</b> · ${r.credit} credit (wait ${wait.credit})`;
  el('wait').textContent=`Draft · ${r.funds} funds · ${r.trust} trust. Wait to period ${wait.period} · ${wait.credit} credit · ${wait.funds} funds · ${wait.trust} trust`;
  el('files').innerHTML=names.map((name,i)=>{
    const h=preview.hearings.filter(h=>h.site===i).map(h=>`File ${h.filed} → ${h.local?'home':ids[h.judge]}`);
    const cases=preview.next.load[i];
    if(cases.length)h.push('Open '+cases.join(', '));
    return h.length?`<p><b>${name}</b> · ${h.join(' · ')}</p>`:'';
  }).join('');
  el('sign').disabled=picking;
  // Name the order itself, since the panel may be showing another place.
  const target=ids.indexOf(command.replace(/^[@+]/,'').toUpperCase()), where=names[target]??ids[target];
  const label=command==='-'?'Wait':command[0]==='@'?`First ${ids[target]} · 1`:command[0]==='+'?`Recall ${where} · ${2+s.autonomy[target]}`:
    command===command.toLowerCase()?`Delegate ${where} · 1`:target>=9?`Open ${where} · 5`:`Join ${where} · 3`;
  el('sign').textContent=preview.next.lost?'Seal · lose trust':`Seal · ${label??command}`;
}
function render(){
  const s=history.at(-1), t=s.period+1, done=s.lost||t>horizon;
  unlocked ||= t>=4;
  el('outposts').hidden=!unlocked;
  const legal=orders(s).filter(m=>unlocked || lessonOrder(m,t)), result=verdict(s,'lesson');
  const remaining=3-s.period%3;
  el('stakes').innerHTML=done?'<b>Last sitting · '+s.period+'</b>':
    `<b>Period ${t} / ${horizon}</b><span>${remaining===1?'Review today':remaining+' sittings until review'}</span>`;
  el('score').innerHTML=`<div>Credit<b>${s.credit} / ${targets.lesson}</b></div><div>Funds<b>${s.funds}</b></div><div>Trust<b>${s.trust} / 8</b></div>`;
  el('finish').hidden=!done;
  for(const id of ['bench','wait','folio'])el(id).hidden=done;
  el('undo').disabled=history.length===1;
  const preview=done?null:sitting(s,order(),board);
  const wait=done?null:sitting(s,'-',board);
  el('local').hidden=done;
  el('rail').hidden=el('echo').hidden=done;
  const tiles=names.map((_,i)=>tile(i,s,preview,legal,wait));
  el('cities').innerHTML=tiles.slice(0,9).join('');
  el('offices').innerHTML=tiles.slice(9).join('');
  guide.update({turn:t,done,preview,legal,types:board.types,funds:s.funds,held:result.held});
  if(done){
    sittings=[];el('paths').replaceChildren();
    el('verdict').textContent=s.lost?'Trust exhausted':result.win?'Lesson won':'Lesson missed';
    el('result').textContent=`${result.held}/8 cities · ${result.central}/5 direct · ${s.credit}/132 credit`;
    return;
  }
  rail(preview,wait);
  folio(s,preview,wait.review,legal);
}

document.addEventListener('click',e=>{
  const b=e.target.closest('button')?.dataset;
  if(!b)return;
  if('start' in b){el('setup').close();start(+b.start);return;}

  if(history.at(-1).lost||history.at(-1).period>=horizon)return;
  const legal=orders(history.at(-1));
  const key=['site','judge','order','priority'].find(k=>k in b);
  if(!key)return;
  if(key==='priority'){
    picking=b.priority==='pick';
    if(picking){
      // Tap once for the selected district, twice to keep this order and protect another.
      const eligible=(!priority||priority==='age')&&legal.includes(command+':'+ids[site]);
      priority=eligible?ids[site]:'';
      picking=!priority;
    }else priority=b.priority;
  }else if(key==='order'){
    command=b.order;
    if(!legal.includes(order()))priority='';
    picking=false;
  }else{
    const i=Number(b[key]),id=ids[i];
    if(picking==='local')return select(i,id.toLowerCase());
    if(picking){
      if(!legal.includes(command+':'+id))return;
      priority=id;
    }else{
      // The first tap on a judge only shows them; the next tap sends them first.
      // Quick double taps are also read from pointer events, as iOS can swallow the second click.
      // A tap only selects; double taps are handled on pointerup above.
      judgeShown=key==='judge'?i:-1;
      cityShown=key==='site'?i:-1;
      site=i;
    }
    picking=false;
  }
  render();
  document.querySelector('[data-'+key+'="'+b[key]+'"]')?.focus({preventScroll:true});
});
function select(index,cmd){
  if(!orders(history.at(-1)).includes(cmd))return;
  site=index;command=cmd;priority='';picking=false;render();
}
drag('[data-judge]','.front',b=>'First · '+ids[b.dataset.judge],
  b=>select(+b.dataset.judge,'@'+ids[b.dataset.judge]));
drag('#cities .held','#local',b=>names[b.dataset.site],b=>
  select(+b.dataset.site,ids[b.dataset.site].toLowerCase()));
el('local').onclick=()=>{
  const cmd=ids[site].toLowerCase();
  if(orders(history.at(-1)).includes(cmd))return select(site,cmd);
  picking=picking==='local'?false:'local';
  render();
};
el('sign').onclick=()=>{
  const turn=sitting(history.at(-1),order(),board);
  const judges=Array.from(el('rail').children);
  play(el('estate'),({fly,animate,at})=>{
    drawRoutes(0);
    const {next,hearings}=turn,t=next.period;
    const location=i=>document.querySelector('[data-site="'+i+'"]');
    const surge=[14,20,26,32].includes(t)?board.pressureRows[0]:[29,35].includes(t)?board.pressureRows[1]:-1;
    const remaining=next.load.map((row,i)=>row.length+hearings.filter(h=>h.site===i).length);
    const update=i=>{
      const stack=location(i).querySelector('.papers');
      if(stack)stack.outerHTML=papers(remaining[i]);
    };
    // The signed load excludes hearings. Rebuild the pile before the surge lands.
    if(surge!==-1)next.mode.forEach((mode,i)=>{
      if(!mode||Math.floor(i/3)!==surge)return;
      remaining[i]--;
      fly(el('stakes'),location(i),'<i class="paper"></i>',0,225);
      at(210,()=>{remaining[i]++;update(i)});
    });
    remaining.forEach((_,i)=>update(i));
    judges.forEach(j=>{j.dataset.left=j.style.left;j.dataset.top=j.style.top});
    for(const [i,j] of judges.entries()){
      const card=+j.dataset.judge;
      const hearing=hearings.find(h=>!h.local&&h.judge===card);
      const place=hearing?location(hearing.site):j;
      const dest=judges[next.q.indexOf(card)];
      const badge=`<b class="traveller">${j.querySelector('.face').outerHTML}${ids[card]}</b>`;
      if(hearing){
        fly(j,place,badge,40,320);
        fly(place,dest,badge+'<i class="paper taken"></i>',361,355);
      }else{
        // Rotate waiting portraits along the rim instead of cutting through the map.
        // From the seat it holds now to its seat in the next period's even ring.
        const radius=el('estate').clientWidth*.42;
        const theta=+j.dataset.theta, seat=next.q.indexOf(card), slots=2+next.mode[9]+next.mode[10];
        let end=360*(seat-(slots-1)/2)/next.q.length;
        while(end>theta)end-=360;
        const angle=end-theta;
        animate(j,[0,.25,.5,.75,1].map(k=>{
          const rad=(theta+angle*k)*Math.PI/180;
          return {left:`calc(50% + ${radius*Math.sin(rad)}px)`,top:`calc(50% - ${radius*Math.cos(rad)}px)`};
        }),545,155);
      }
      if(hearing){
        animate(j,[{opacity:0},{opacity:0}],750);
        at(710,()=>{
          j.style.left=dest.dataset.left;
          j.style.top=dest.dataset.top;
          animate(j,[{opacity:1},{opacity:1}],360);
        });
      }
    }
    at(720,()=>{
      el('paths').replaceChildren();
      judges.forEach(j=>{
        const index=next.q.indexOf(+j.dataset.judge);
        j.classList.toggle('front',index===0);
        j.classList.toggle('sits',index<turn.draws);
      });
    });
    for(const {site,local} of hearings){
      const city=location(site);
      at(357,()=>{remaining[site]--;update(site)});
      animate(city,[{filter:'brightness(1.8)'},{filter:'none'}],175,315);
      if(local)fly(city,el('local'),'<i class="paper"></i>',345,300);
    }
    if(t%3===0&&!next.lost){
      // Review payout: stamp each clear city, pop its gain, then fly coins up to the counters.
      const [creditBox,fundsBox]=el('score').querySelectorAll('b');
      const paid=next.mode.slice(0,9).map((mode,i)=>({mode,i})).filter(({mode,i})=>mode&&!next.load[i].length);
      let credit=history.at(-1).credit,funds=next.funds-paid.filter(p=>p.mode===1).length;
      fundsBox.textContent=funds;
      const bump=box=>animate(box,[{scale:1},{scale:1.35,color:'#b8860b'},{scale:1}],260,0,'none');
      // Bring the counters on screen once the judges have moved; flights start after the scroll.
      at(740,()=>el('score').scrollIntoView({block:'start',behavior:'smooth'}));
      paid.forEach(({mode,i},k)=>{
        const city=location(i),delay=1150+k*380,gain=mode===1?2:1;
        const stamp=document.createElement('i');
        stamp.className='reviewStamp';
        city.append(stamp);
        animate(stamp,[{scale:2.5,opacity:0},{scale:.88,opacity:1},{scale:1,opacity:1}],220,delay,'both');
        at(delay+120,()=>{
          fly(city,city,'<b class="payout">+'+gain+'</b>',0,900);
          animate(document.body.lastElementChild.firstChild,[{translate:'0 8px',scale:.6},{translate:'0 -26px',scale:1.2,offset:.3},{translate:'0 -40px',scale:1}],900);
        });
        at(delay+320,()=>fly(city,creditBox,'<i class="coin credit">+'+gain+'</i>',0,620));
        at(delay+880,()=>{credit+=gain;creditBox.textContent=credit+' / '+targets.lesson;bump(creditBox)});
        if(mode===1){
          at(delay+420,()=>fly(city,fundsBox,'<i class="coin">+1</i>',0,620));
          at(delay+980,()=>{funds++;fundsBox.textContent=funds;bump(fundsBox)});
        }
      });
    }
  },()=>{history.push(turn.next);reset()},turn.next.period%3===0&&!turn.next.lost?1750+380*turn.next.mode.slice(0,9).filter((m,i)=>m&&!turn.next.load[i].length).length:1000);
};
el('undo').onclick=el('reopen').onclick=()=>{history.pop();reset();};
el('settings').onclick=()=>el('setup').showModal();
el('close').onclick=()=>el('setup').close();
start(0);
