/* 우주네 공지 2027 */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;

/* ───── 자주 바꾸는 값 ───── */
const MAX_BIRTH_YEAR=2006;                                   // 가입할 수 있는 가장 늦은 출생 연도
const nickFormat=(name,year,sex)=>`${name} ${year} ${sex}`;   // 닉네임 양식 순서

/* ───── 공통 ───── */
let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const toastEl=$('#toast');let toastT;
const toast=t=>{toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2400)};
const copy=async t=>{
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok;
};

/* ───── 세계 바꾸기 ───── */
const world=()=>root.dataset.world;
const paintWorld=()=>{
  const w=world();
  $$('.switch [data-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.set===w));
  $$('.slab [data-set]').forEach(b=>{
    const on=b.dataset.set===w,n=b.dataset.set==='lol'?'롤':'메이플';
    b.textContent=on?`지금 ${n} 화면이에요`:`${n} 화면으로 읽기`;
    on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');
  });
  $('meta[name=theme-color]').content=w==='lol'?'#010a13':'#ffffff';
  drawChat();
};
const setWorld=(w,at)=>{
  if(w===world())return;
  const go=()=>{root.dataset.world=w;paintWorld()};
  try{localStorage.setItem('wooju-world',w)}catch(e){}
  if(!at||still||!document.startViewTransition){go();return}
  const vt=document.startViewTransition(go);
  vt.ready.then(()=>{
    const r=Math.hypot(Math.max(at.x,innerWidth-at.x),Math.max(at.y,innerHeight-at.y));
    root.animate({clipPath:[`circle(0 at ${at.x}px ${at.y}px)`,`circle(${r}px at ${at.x}px ${at.y}px)`]},{duration:620,easing:'cubic-bezier(.5,0,.2,1)',pseudoElement:'::view-transition-new(root)'});
  }).catch(()=>{});
};
$$('[data-set]').forEach(b=>b.addEventListener('click',()=>{
  const r=b.getBoundingClientRect(),w=b.dataset.set;
  if(scrollY<innerHeight*.4){glide(w==='lol'?74:26);setWorld(w)}   // 첫 화면에서는 이음새가 움직여요
  else{x=w==='lol'?74:26;setWorld(w,{x:r.left+r.width/2,y:r.top+r.height/2})}
}));

/* ───── 첫 화면 이음새 ───── */
const stage=$('#stage'),knob=$('#knob'),hero=$('#top');
let x=50,shown=null,W=innerWidth,H=innerHeight,tilt=9,anim=0;
const measure=()=>{W=stage.clientWidth;H=stage.clientHeight;tilt=W<=860?27:9;shown=null;render();sizeFx()};
const render=()=>{
  const p=clamp((scrollY/(H*.45)-.12)/.88,0,1),e=p*p*(3-2*p),end=world()==='lol'?100+tilt+1:-tilt-1,v=x+(end-x)*e;
  if(v!==shown){shown=v;stage.style.setProperty('--x',v.toFixed(2)+'%')}
};
const label=()=>{const n=Math.round(clamp(x,0,100));knob.setAttribute('aria-valuenow',n);knob.setAttribute('aria-valuetext',n===50?'반반':n>50?`롤 ${n}퍼센트`:`메이플 ${100-n}퍼센트`)};
const move=v=>{x=clamp(v,-tilt,100+tilt);if(Math.abs(x-50)>2)setWorld(x>50?'lol':'maple');label();render()};
const glide=(to,ms=700,from=x)=>{
  cancelAnimationFrame(anim);if(still){x=to;label();render();return}
  const t0=performance.now();
  const f=t=>{const k=clamp((t-t0)/ms,0,1),q=1-Math.pow(1-k,4);x=from+(to-from)*q;render();if(k<1)anim=requestAnimationFrame(f);else label()};
  anim=requestAnimationFrame(f);
};
let drag=null;
stage.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('a'))return;
  drag={px:e.clientX,x,live:!!e.target.closest('#knob')};cancelAnimationFrame(anim);
  if(drag.live)knob.setPointerCapture(e.pointerId);
});
addEventListener('pointermove',e=>{
  if(!drag)return;const d=e.clientX-drag.px;
  if(!drag.live&&Math.abs(d)<8)return;
  drag.live=true;move(drag.x+d/W*100);
});
const drop=()=>{if(!drag)return;const l=drag.live;drag=null;if(l){if(x<16)glide(-tilt,350);else if(x>84)glide(100+tilt,350)}};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
stage.addEventListener('dragstart',e=>e.preventDefault());
knob.addEventListener('keydown',e=>{
  const s={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5}[e.key];
  if(s)move(x+s);else if(e.key==='Home')move(0);else if(e.key==='End')move(100);else return;
  e.preventDefault();
});
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  let tx=0,ty=0,cx=0,cy=0,on=false;
  const step=()=>{cx+=(tx-cx)*.12;cy+=(ty-cy)*.12;stage.style.setProperty('--px',cx.toFixed(3));stage.style.setProperty('--py',cy.toFixed(3));if(Math.abs(tx-cx)+Math.abs(ty-cy)>.004)requestAnimationFrame(step);else on=false};
  stage.addEventListener('pointermove',e=>{if(still)return;tx=e.clientX/W*2-1;ty=e.clientY/H*2-1;if(!on){on=true;requestAnimationFrame(step)}},{passive:true});
}

/* ───── 입자: 왼쪽은 마법공학 불티, 오른쪽은 단풍잎 ───── */
const cv=$('#fx'),g=cv.getContext('2d');let bits=[],fxOn=false,heroSeen=true,last=0;
const leaf=new Path2D('M0-20l4 8 6-3-1 9 9-2-3 6 5 3-10 6 1 4-10-1 0 10h-2l0-10-10 1 1-4-10-6 5-3-3-6 9 2-1-9 6 3z');
const leafC=['#ff7a2a','#ffc02e','#ee4b2b','#ffe08a'],moteC=['#7ff3ea','#c8aa6e','#d8ffff'];
const sizeFx=()=>{
  const d=Math.min(devicePixelRatio||1,1.75);cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);
  const n=W<700?20:44;bits=Array.from({length:n*2},(_,i)=>({leaf:i%2,x:Math.random()*W,y:Math.random()*H,s:.4+Math.random()*.75,v:.3+Math.random()*.7,a:Math.random()*6.3,c:i%4}));
};
const fx=t=>{
  if(!fxOn)return;requestAnimationFrame(fx);
  const dt=Math.min(3,(t-last)/16.7);last=t;g.clearRect(0,0,W,H);
  for(const b of bits){
    b.a+=.02*dt*b.v;
    if(b.leaf){b.y+=b.v*1.1*dt;b.x-=(.35+Math.sin(b.a*1.4)*.8)*dt;if(b.y>H+30||b.x<-30){b.y=-30;b.x=Math.random()*(W+120)}}
    else{b.y-=b.v*.75*dt;b.x+=Math.sin(b.a)*.35*dt;if(b.y<-20){b.y=H+20;b.x=Math.random()*W}}
    const edge=(shown+tilt-2*tilt*b.y/H)/100*W;
    if(b.leaf?b.x<edge+12:b.x>edge-8)continue;
    g.save();g.translate(b.x,b.y);
    if(b.leaf){g.rotate(b.a*1.5);g.scale(b.s*.85,b.s*.85*(.45+.55*Math.abs(Math.cos(b.a*1.2))));g.fillStyle=leafC[b.c];g.fill(leaf)}
    else{const r=1.4+b.s*3;g.globalAlpha=.35+.6*Math.abs(Math.sin(b.a*1.7));g.fillStyle=moteC[b.c%3];g.beginPath();g.moveTo(0,-r*1.7);g.lineTo(r,0);g.lineTo(0,r*1.7);g.lineTo(-r,0);g.fill()}
    g.restore();
  }
};
const runFx=()=>{const go=heroSeen&&!still&&!document.hidden;if(go&&!fxOn){fxOn=true;last=performance.now();requestAnimationFrame(fx)}else if(!go){fxOn=false;if(still)g.clearRect(0,0,W,H)}};
new IntersectionObserver(e=>{heroSeen=e[0].isIntersecting;runFx()}).observe(hero);
document.addEventListener('visibilitychange',runFx);

/* ───── 스크롤: 이음새 마무리, 경험치 바, 목차 ───── */
const xp=$('.xp'),lv=$('#lv'),exp=$('#exp');let tick=false;
const onScroll=()=>{
  tick=false;if(scrollY<H*1.5)render();
  const p=clamp(scrollY/Math.max(1,root.scrollHeight-innerHeight),0,1);
  xp.style.setProperty('--p',p.toFixed(4));lv.textContent=1+Math.floor(p*17.02);exp.textContent=(p*100).toFixed(2)+'%';
};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(stage.clientWidth!==W||Math.abs(stage.clientHeight-H)>1)measure();onScroll()},120)});
const links=$$('.nav a[href^="#"]');
const spy=new IntersectionObserver(es=>es.forEach(e=>{const a=links.find(l=>l.hash==='#'+e.target.id);if(e.isIntersecting)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54% 0px'});
links.forEach(a=>spy.observe($(a.hash)));

/* ───── 메뉴 ───── */
const burger=$('#burger'),nav=$('#nav');
const menu=o=>{nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기')};
burger.addEventListener('click',()=>menu(!nav.classList.contains('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.top'))menu(false)});

/* ───── 닉네임 만들기 ───── */
const form=$('#nickForm'),year=$('#year'),msg=$('#nickMsg'),hint=msg.textContent;
year.replaceChildren(...Array.from({length:37},(_,i)=>{const y=String(MAX_BIRTH_YEAR-i),o=document.createElement('option');o.value=o.textContent=y.slice(2);o.title=y+'년생';if(y==='2000')o.selected=true;return o}));
const nick=()=>nickFormat(form.nick.value.trim()||'이궤',year.value,form.sex.value);
const showNick=()=>{$$('[data-nick]').forEach(e=>e.textContent=nick());if(msg.classList.contains('bad')&&form.nick.value.trim()){msg.classList.remove('bad');msg.textContent=hint;form.nick.removeAttribute('aria-invalid')}};
form.addEventListener('input',showNick);
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!form.nick.value.trim()){msg.textContent='닉네임을 먼저 적어 주세요.';msg.classList.add('bad');form.nick.setAttribute('aria-invalid','true');form.nick.focus();return}
  const v=nick();toast(await copy(v)?`‘${v}’ 복사했어요`:`복사가 안 돼요. ‘${v}’을 직접 적어 주세요`);
});
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>toast(await copy(b.dataset.copy)?`비밀번호 ${b.dataset.copy} 복사했어요`:`비밀번호는 ${b.dataset.copy}이에요`)));

/* ───── 파티 모집 글 예시 ───── */
const N=(a,b,c)=>nickFormat(a,b,c),me=N('이궤','00','남');
const post={lol:{t:'칼바람 같이 하실 분',m:[me,N('하루','99','여'),N('콩이','02','남'),N('모모','98','여'),N('단추','01','남')]},maple:{t:'수다 떨면서 사냥하실 분',m:[me,N('하루','99','여'),N('콩이','02','남')]}};
let stepNo=0;
function drawChat(){
  const {t,m}=post[world()],chat=$('#chat'),el=(n,s,c)=>{const o=document.createElement(n);if(s)o.textContent=s;if(c)o.className=c;return o};
  const bub=(who,rows)=>{const b=el('div','','bub'),d=el('div');rows.forEach(r=>{const p=el('p');p.append(...[].concat(r));d.append(p)});b.append(el('small',who),d);return b};
  const k=s=>el('mark',s);
  const rows=[t,...m.map((n,i)=>stepNo===0&&i>1?`${i+1}. `:stepNo===2&&i===0?[`1. `,k('다음판')]:`${i+1}. ${n}`)];
  const out=[bub(me,stepNo===3?[...rows,[k('쫑')]]:rows)];
  const a=bub(m[1],[['저 2번에 적었어요!','디코 들어왔어요. 마이크 켤게요!','아래 이름 적고 다음 판에 들어오세요!','재밌었어요. 다음에 또 해요!'][stepNo]]);
  a.classList.add('alt');out.push(a);
  chat.replaceChildren(...out);
}
const flow=$$('#flow button');
flow.forEach((b,i)=>b.addEventListener('click',()=>{stepNo=i;flow.forEach((o,j)=>o.setAttribute('aria-pressed',i===j));drawChat()}));

/* ───── 수락 ───── */
const af=$('#acceptForm'),am=$('#acceptMsg'),checks=$$('input',af),box=$('#acceptBox'),done=$('#done');
af.addEventListener('change',()=>{const n=checks.filter(c=>c.checked).length;box.style.setProperty('--done',n);am.classList.remove('bad');am.textContent=n<3?`${n} / 3 확인했어요.`:'모두 확인했어요. 버튼을 눌러 주세요.'});
af.addEventListener('submit',e=>{
  e.preventDefault();const miss=checks.find(c=>!c.checked);
  if(miss){am.textContent='아직 확인하지 않은 항목이 있어요.';am.classList.add('bad');miss.focus();return}
  const r=$('.big',af).getBoundingClientRect();af.hidden=true;af.style.display='none';$('h2',box).textContent='공지 확인을 마쳤어요';done.hidden=false;done.focus({preventScroll:true});burst(r.left+r.width/2,r.top+r.height/2);
});
const burst=(bx,by)=>{
  if(still)return;const cs=world()==='lol'?['#7ff3ea','#c8aa6e','#fff']:['#ffd23c','#ff7a2a','#fff'];
  for(let i=0;i<36;i++){
    const s=document.createElement('i'),a=i/36*6.283,d=120+Math.random()*260;s.className='spark';s.style.background=cs[i%3];document.body.append(s);
    s.animate([{transform:`translate(${bx}px,${by}px) scale(.3)`,opacity:1},{transform:`translate(${bx+Math.cos(a)*d}px,${by+Math.sin(a)*d-70}px) scale(${.7+Math.random()}) rotate(${Math.random()*300}deg)`,opacity:1,offset:.6},{transform:`translate(${bx+Math.cos(a)*d*1.1}px,${by+Math.sin(a)*d+30}px) scale(0)`,opacity:0}],{duration:900+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).onfinish=()=>s.remove();
  }
};

/* ───── 움직임 끄기 ───── */
const mo=$('#motion');
const paintMotion=()=>{root.classList.toggle('still',still);mo.setAttribute('aria-pressed',still);mo.textContent=still?'움직임 켜기':'움직임 끄기';runFx()};
mo.addEventListener('click',()=>{still=!still;paintMotion()});

/* ───── 시작 ───── */
const first=new URLSearchParams(location.search).get('w');
measure();paintWorld();showNick();paintMotion();onScroll();label();
if(scrollY<20){const to=first==='maple'?30:first==='lol'?70:50;if(still){x=to;render()}else{x=world()==='lol'?100+tilt:-tilt;render();setTimeout(()=>glide(to,1300),250)}}
}
