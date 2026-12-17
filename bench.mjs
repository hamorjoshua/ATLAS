import {drag,play} from './interaction.mjs';
import {scenario,initial,lesson,step,orders,verdict,horizon,targets} from './tools/balance/game.mjs';
import {sitting} from './tools/balance/roll.mjs';

const el=id=>document.getElementById(id);
const board=scenario(0);
const ids=[...'ABCDEFGHIJK','W1','W2'];
const names=['Ashby','Bell Quay','Cairn','Ferry End','Eastgate','Fenwick','Greyhithe','Hale','Ivel','Office J','Office K'];
const skill=i=>({X:'Land',Y:'Toll',Z:'Water'})[board.types[i]]??'Any';
let history,site,command,priority,picking;
const order=()=>command+(priority?':'+priority:'');

function start(count){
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
  render();
}

function tile(i,s,preview,legal,wait){
  const id=ids[i],next=preview?.next??s,mode=next.mode[i],count=next.load[i].length;
  const ghost=wait?.review.load[i].length;
  const heard=preview?.hearings.find(h=>h.site===i);
  const caption=mode===2?(next.recall[i]>next.period+1?'Locked '+next.recall[i]:'Local'):
    !mode?(legal.includes(id)?'+ '+(i<9?3:5):'Closed'):count?count+' open':heard?'← '+ids[heard.judge]:'Clear';
  return `<button data-site="${i}" ${preview?'':'disabled'}
    class="${mode===1?'held':mode?(next.recall[i]>next.period+1?'local locked':'local'):legal.includes(id)?'available':'closed'} ${count>=2?'risk':''}"
    aria-label="${id}, ${names[i]}, ${skill(i)}, ${caption}" aria-pressed="${i===site}">
    <b class="skill ${skill(i)}">${id}</b>
    ${i<9?`<span>${names[i]}</span>`:'Office'}
    <small>${count&&mode===1?`<em class="stack" style="--n:${Math.min(4,count)}">${count}</em>`:caption}
      ${ghost?`<em class="ghost">${ghost}</em>`:''}</small></button>`;
}

function rail(preview,wait){
  const {roll,draws}=preview;
  const sittings=[preview];
  let next=preview.next;
  while(!next.lost&&next.period%3){
    const turn=sitting(next,'-',board);
    sittings.push(turn);next=turn.next;
  }
  el('rail').innerHTML=roll.map((j,n)=>{
    const theta=2*Math.PI*(n-(draws-1)/2)/roll.length;
    const face=j>10?j-8:'XYZ'.indexOf(board.types[j]);
    const heard=preview.hearings.find(h=>!h.local&&h.judge===j);
    const old=wait.roll[n];
    const label=`Seat ${n+1}, ${ids[j]}, ${skill(j)}, ${n>=draws?'waiting':heard?'hears '+names[heard.site]:'idle'}`;
    return `<button class="${n<draws?'sits':''} ${n===0?'front':''}" data-judge="${j}"
      style="left:${50+42*Math.sin(theta)}%;top:${50-42*Math.cos(theta)}%"
      title="${label}" aria-label="${label}" aria-pressed="${command==='@'+ids[j]}">
      <i class="face f${face}"></i><b>${ids[j]} <small>${skill(j)}</small></b>
      ${old!==undefined&&old!==j?`<i class="old">${ids[old]}</i>`:''}</button>`;
  }).join('');
  el('bench').innerHTML=sittings.map(({next,roll,draws,hearings},n)=>{
    const t=next.period, surge=[14,20,26,29,32,35].includes(t);
    return `<div><b class="${surge?'surge':''}">${t} · ${t%3===0?'Review':n?'Next':'Today'}</b>
      <span>${roll.slice(0,draws).map(j=>{
        const h=hearings.find(x=>!x.local&&x.judge===j);
        return `<span>${ids[j]}→${h?ids[h.site]:'–'}</span>`;
      }).join(' ')}</span></div>`;
  }).join('');
}
function folio(s,preview,wait,legal){
  const id=ids[site],mode=s.mode[site];
  const btn=(m,label)=>legal.includes(m)?`<button data-order="${m}" aria-pressed="${command===m}">${label}</button>`:'';
  const canLocal=legal.includes(id.toLowerCase());
  el('site').textContent=names[site]??'Circuit '+id;
  el('status').textContent=picking==='local'?'Tap a city to delegate':picking?'Tap a direct site':command[0]==='@'?'First in the draw':
    command===id?'Joining · '+(site>=9?5:3)+' funds':mode===2?'Local · autonomy '+s.autonomy[site]:mode?`${s.load[site].length} open · ${skill(site)}`:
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
  el('forecast').innerHTML=`<b>${r.lost?'Trust exhausted':'Review '+r.period}</b> · ${r.credit} credit · ${r.funds} funds · ${r.trust} trust`;
  el('wait').textContent=`Wait to period ${wait.period} · ${wait.credit} credit · ${wait.funds} funds · ${wait.trust} trust`;
  el('files').innerHTML=names.map((name,i)=>{
    const h=preview.hearings.filter(h=>h.site===i).map(h=>`File ${h.filed} → ${h.local?'home':ids[h.judge]}`);
    const cases=preview.next.load[i];
    if(cases.length)h.push('Open '+cases.join(', '));
    return h.length?`<p><b>${name}</b> · ${h.join(' · ')}</p>`:'';
  }).join('');
  el('sign').disabled=picking;
  el('sign').textContent=preview.next.lost?'Seal · lose trust':'Seal sitting '+(s.period+1);
}
function render(){
  const s=history.at(-1), t=s.period+1, done=s.lost||t>horizon;
  const legal=orders(s), result=verdict(s,'lesson');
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
  el('rail').hidden=done;
  const tiles=names.map((_,i)=>tile(i,s,preview,legal,wait));
  el('cities').innerHTML=tiles.slice(0,9).join('');
  el('offices').innerHTML=tiles.slice(9).join('');
  if(done){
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
      site=i;
      command=key==='judge'&&legal.includes('@'+id)?'@'+id:
        key==='site'&&legal.includes(id)?id:'-';
      priority='';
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
  play((fly,animate)=>{
    for(const [i,j] of judges.entries()){
      const card=+j.dataset.judge;
      const hearing=turn.hearings.find(h=>!h.local&&h.judge===card);
      const place=hearing?document.querySelector('[data-site="'+hearing.site+'"]'):j;
      const badge='<b class="traveller">'+ids[card]+'</b>';
      if(hearing){
        fly(j,place,badge,0,410);
        animate(place,[{filter:'brightness(1.6)'},{filter:'none'}],260,340);
      }
      fly(place,judges[turn.next.q.indexOf(card)],badge,hearing?410:130,520);
      animate(j,[{opacity:.15},{opacity:.15}],930);
    }
  },()=>{history.push(turn.next);reset()});
};
el('undo').onclick=el('reopen').onclick=()=>{history.pop();reset();};
el('settings').onclick=()=>el('setup').showModal();
el('close').onclick=()=>el('setup').close();
start(0);
