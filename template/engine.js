const store=(()=>{const m={};return{get(k){try{return JSON.parse(localStorage.getItem(PREFIX+k))}catch(e){return m[k]??null}},set(k,v){m[k]=v;try{localStorage.setItem(PREFIX+k,JSON.stringify(v))}catch(e){}}}})();
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

function question(d,n,id){
  const [q,opts,ans,why]=d, box=el('div','q');
  const p=el('p',null,(n?n+'. ':'')+q+' ');if(ans.length>1)p.append(el('small',null,'(plusieurs réponses)'));box.append(p);
  opts.forEach((o,i)=>{const l=el('label'),c=el('input');c.type='checkbox';c.value=i;c.name=id;l.append(c,el('span',null,o));box.append(l)});
  const w=el('div','why'),v=el('span','verdict');w.append(v,el('span',null,' '+why));box.append(w);
  box.grade=()=>{let ok=true;box.querySelectorAll('label').forEach((l,i)=>{const c=l.firstChild,r=ans.includes(i);l.classList.toggle('right',r);l.classList.toggle('wrong',c.checked&&!r);if(c.checked!==r)ok=false;c.disabled=true});
    box.classList.add('done',ok?'ok':'ko');v.textContent=ok?'Correct.':'Not quite. Right answers are in green.';return ok};
  box.reset=()=>{box.className='q';box.querySelectorAll('label').forEach(l=>{l.className='';l.firstChild.checked=false;l.firstChild.disabled=false})};
  return box;
}

document.querySelectorAll('[data-check]').forEach(host=>{
  const k=host.dataset.check;host.append(el('h3',null,'Check yourself'));
  CHECKS[k].forEach((d,i)=>{const b=question(d,0,k+i),btn=el('button','alt','Check');btn.type='button';
    btn.onclick=()=>{if(b.classList.contains('done')){b.reset();btn.textContent='Check'}else{b.grade();btn.textContent='Try again'}};b.append(btn);host.append(b)});
});

document.querySelectorAll('[data-exam]').forEach(host=>{
  const k=host.dataset.exam,data=k==='past'?PAST:MOCK,total=+host.dataset.total||20,pts=total/data.length;
  const qs=data.map((d,i)=>question(d,i+1,k+i));host.append(...qs);
  const bar=el('div','actions'),go=el('button',null,'Correct my exam'),again=el('button','alt','Start again'),score=el('span','score');
  const best=store.get(k);if(best!=null)score.textContent='Best: '+best.toLocaleString('fr')+' / '+total;
  go.onclick=()=>{const s=qs.filter(q=>q.grade()).length*pts;score.textContent=s.toLocaleString('fr')+' / '+total;store.set(k,Math.max(s,store.get(k)||0))};
  again.onclick=()=>{qs.forEach(q=>q.reset());score.textContent='';qs[0].scrollIntoView()};
  bar.append(go,again,score);host.append(bar);
});

(()=>{const host=document.getElementById('deck');let queue,back=false,known=0;
  const card=el('button','card'),info=el('p'),bar=el('div','actions'),yes=el('button',null,'I knew it'),no=el('button','alt','Show it again'),re=el('button','alt','Restart');
  const show=()=>{card.classList.toggle('back',back);card.textContent=queue.length?CARDS[queue[0]][back?1:0]:'Done. All cards known.';info.textContent=known+' / '+CARDS.length+' known'};
  const start=()=>{queue=CARDS.map((_,i)=>i).sort(()=>Math.random()-.5);known=0;back=false;show()};
  card.onclick=()=>{if(queue.length){back=!back;show()}};
  yes.onclick=()=>{if(queue.length){queue.shift();known++;back=false;show()}};
  no.onclick=()=>{if(queue.length){queue.splice(Math.min(4,queue.length-1),0,queue.shift());back=false;show()}};
  re.onclick=start;bar.append(yes,no,re);host.append(card,bar,info);start();
})();

(()=>{const r=document.getElementById('wrange'),o=document.getElementById('wval');
  const set=w=>{r.value=w;o.textContent=+r.value>=1600?'full':r.value+' px';document.documentElement.style.setProperty('--w',+r.value>=1600?'100%':r.value+'px')};
  r.oninput=()=>{set(r.value);store.set('width',+r.value)};set(store.get('width')||860)})();

(()=>{const toc=document.getElementById('toc'),secs=[...document.querySelectorAll('section[data-nav]')],links={},lessons=secs.filter(s=>'got' in s.dataset);
  const update=()=>{const n=lessons.filter(s=>store.get('got_'+s.id)).length;document.getElementById('pfill').style.width=100*n/lessons.length+'%';
    document.getElementById('ptext').textContent=n+' of '+lessons.length+' lessons understood';
    lessons.forEach(s=>links[s.id].classList.toggle('done',!!store.get('got_'+s.id)))};
  secs.forEach(s=>{const a=el('a');a.href='#'+s.id;a.append(el('b',null,s.dataset.num||'→'),el('span',null,s.dataset.nav));toc.append(a);links[s.id]=a});
  lessons.forEach(s=>{const l=el('label','got'),c=el('input');c.type='checkbox';c.checked=!!store.get('got_'+s.id);c.onchange=()=>{store.set('got_'+s.id,c.checked);update()};l.append(c,el('span',null,'I can explain this lesson without looking'));s.append(l)});
  const spy=()=>{let cur=secs[0];secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.35)cur=s});secs.forEach(s=>links[s.id].classList.toggle('on',s===cur))};
  addEventListener('scroll',spy,{passive:true});update();spy();
})();
addEventListener('beforeprint',()=>document.querySelectorAll('details').forEach(d=>d.open=true));
