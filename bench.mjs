import {scenario,initial,lesson,step,orders,verdict,horizon,targets} from './tools/balance/game.mjs';
import {sitting} from './tools/balance/roll.mjs';

const el=id=>document.getElementById(id);
const board=scenario(0);
const ids=[...'ABCDEFGHIJK','W1','W2'];
const names=['Ashby','Bell Quay','Cairn','Ferry End','Eastgate','Fenwick','Greyhithe','Hale','Ivel','Office J','Office K'];
const skill=i=>({X:'Land',Y:'Toll',Z:'Water'})[board.types[i]]??'Any';
let history,site,command,priority;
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
  el('rail').scrollLeft=0;
  render();
}

function tile(i,s,preview,legal){
  const id=ids[i], next=preview?.next??s, mode=next.mode[i];
  const heard=preview?.hearings.find(h=>h.site===i), cases=next.load[i];
  const status=!mode?(legal.includes(id)?'May join':'Closed'):
    cases.length?cases.length+' open · '+cases[0]:heard?'File '+heard.filed+' → '+(heard.local?'home':ids[heard.judge]):'Clear';
  return `<button data-site="${i}" ${preview?'':'disabled'} class="${mode?'held':legal.includes(id)?'available':'closed'} ${cases.length>1?'risk':''}" aria-pressed="${i===site}">
    <strong>${i<9?`<i>${id}</i> `:''}${names[i]}</strong>
    <span class="skill ${skill(i)}">${skill(i)}${mode===2?' · local':''}</span><small>${status}</small>
  </button>`;
}

function rail(preview){
  const {roll,draws,hearings}=preview;
  el('draws').textContent='First '+draws+' sit today →';
  const left=el('rail').scrollLeft;
  el('rail').innerHTML=roll.map((i,n)=>{
    const heard=hearings.find(h=>!h.local&&h.judge===i);
    const caption=n>=draws?'waiting':heard?'→ '+ids[heard.site]:'idle';
    return `<button data-judge="${i}" class="${n<draws?'sits':''} ${i>10?'senior':''}"
      aria-pressed="${command==='@'+ids[i]}" aria-label="Slot ${n+1}, ${ids[i]}, ${skill(i)}, ${caption}">
      <small>${n+1} · ${skill(i)}</small><b>${ids[i]}</b><small>${caption}</small>
    </button>`;
  }).join('');
  el('rail').scrollLeft=left;
}

function folio(s,preview,wait,legal){
  const id=ids[site],mode=s.mode[site];
  const button=(m,label)=>legal.includes(m)?
    `<button data-order="${m}" class="${m===id?'admit':m===id.toLowerCase()?'delegate':''}" aria-pressed="${command===m}">${label}</button>`:'';
  el('site').textContent=names[site]??'Senior Justice '+id.slice(1);
  const available=mode===2&&s.period+1<s.recall[site]?'Recall from '+s.recall[site]:
    site>10?'All cases':mode===2?'Local · autonomy '+s.autonomy[site]:
    mode?'Direct · '+s.load[site].length+' open':site>=9?'Office · 5 funds':'City · 3 funds';
  el('status').textContent=command===id.toLowerCase()?'Home until period '+(s.period+4):
    command[0]==='@'?'First in the draw':available;
  el('options').innerHTML=button('-','Wait')+button(id,(site>=9?'Open · 5':'Join · 3'))+
    button(id.toLowerCase(),'Delegate · 1')+button('+'+id,'Recall · '+(2+s.autonomy[site]))+
    button('@'+id,'Draw first · 1')+
    (legal.includes(command+':'+id)?
      `<button data-protect="${id}" aria-pressed="${priority===id}">Protect</button>`:'');
  const priorities=legal.filter(m=>m.split(':')[0]===command).map(m=>m.split(':')[1]??'');
  el('priority').innerHTML=priorities.map(p=>`<option value="${p}" ${p===priority?'selected':''}>
    ${!p?'Pressure':p==='age'?'Oldest first':'Protect '+names[ids.indexOf(p)]}</option>`).join('');
  const r=preview.review;
  el('wait').innerHTML=`<b>If you wait</b> · ${wait.lost?'Trust runs out in period '+wait.period:
    '+'+(wait.credit-s.credit)+' credit, '+wait.funds+' funds, '+wait.trust+' trust at review '+wait.period}.`;
  const metrics=x=>['+'+(x.credit-s.credit),x.funds,x.trust];
  el('forecast').innerHTML=metrics(r).map((n,i)=>`<div>${['Credit','Funds','Trust'][i]} · ${r.period}
    <b>${n}</b>${command==='-'&&!priority?'':'Wait · '+metrics(wait)[i]}</div>`).join('');
  el('sign').textContent=preview.next.lost?'Sign · lose trust':'Sign order · '+(s.period+1);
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
  el('title').textContent=done?'Closed docket':'Draft docket';
  const tiles=names.map((_,i)=>tile(i,s,preview,legal));
  el('cities').innerHTML=tiles.slice(0,9).join('');
  el('offices').innerHTML=tiles.slice(9).join('');
  if(done){
    el('verdict').textContent=s.lost?'Trust exhausted':result.win?'Lesson won':'Lesson missed';
    el('result').textContent=`${result.held}/8 cities · ${result.central}/5 direct · ${s.credit}/132 credit`;
    return;
  }
  rail(preview);
  folio(s,preview,sitting(s,'-',board).review,legal);
}

document.addEventListener('click',e=>{
  const b=e.target.closest('button')?.dataset;
  if(!b)return;
  if('start' in b){el('setup').close();start(+b.start);return;}
  const focusKey=['site','judge','order','protect'].find(key=>key in b);
  const legal=orders(history.at(-1));
  if('site' in b||'judge' in b){
    site=Number(b.site??b.judge);
    const id=ids[site];
    command='judge' in b&&legal.includes('@'+id)?'@'+id:'-';
    priority='';
    el('rail').scrollLeft=0;
  }else if('protect' in b){
    priority=priority===b.protect?'':b.protect;
  }else if('order' in b){
    command=b.order;
    if(!legal.includes(order()))priority='';
  }else return;
  render();
  if(focusKey)document.querySelector('[data-'+focusKey+'="'+b[focusKey]+'"]')?.focus({preventScroll:true});
});
el('priority').onchange=e=>{priority=e.target.value;render();};
el('sign').onclick=()=>{
  history.push(sitting(history.at(-1),order(),board).next);
  reset();
};
el('undo').onclick=el('reopen').onclick=()=>{history.pop();reset();};
el('settings').onclick=()=>el('setup').showModal();
el('close').onclick=()=>el('setup').close();
start(0);
