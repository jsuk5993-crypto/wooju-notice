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
  $('meta[name=theme-color]').content=w==='lol'?'#010a13':'#fffaf0';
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
let x=50,shown=null,W=innerWidth,H=innerHeight,tilt=9,anim=0,cx=0,cy=0;
const measure=()=>{W=stage.clientWidth;H=stage.clientHeight;tilt=W<=860?27:9;shown=null;render();sizeFx()};
const render=()=>{
  const p=clamp((scrollY/(H*.45)-.12)/.88,0,1),e=p*p*(3-2*p),end=world()==='lol'?100+tilt+1:-tilt-1,v=x+(end-x)*e;
  if(v!==shown){shown=v;stage.style.setProperty('--x',v.toFixed(2)+'%');if(!fxOn)paintStage(0,0)}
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
const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;let tx=0,ty=0;
if(mouse)stage.addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=e.clientY/H*2-1},{passive:true});

/* ───── 첫 화면 그리기: 배경(scene.js), 불티와 단풍잎, 빛나는 이음새 ───── */
const scene=window.WoojuScene(stage,$('#scene'),$('#bgLol'),$('#bgMaple'));
const back=$('#dust').getContext('2d'),front=$('#fx').getContext('2d');   // 잎과 불티는 마스코트 뒤, 이음새는 맨 앞
let bits=[],fxOn=false,heroSeen=true,last=0,lastScene=0,lastX=null;
const leaves=new Image();leaves.src='assets/2027/leaves.webp';   // 12장면 x 3색
const glow=['#5ff5df','#ffcf7a','#c9fff6'].map(c=>{
  const s=document.createElement('canvas');s.width=s.height=48;
  const k=s.getContext('2d'),r=k.createRadialGradient(24,24,0,24,24,24);
  r.addColorStop(0,'#fff');r.addColorStop(.16,c);r.addColorStop(.45,c+'44');r.addColorStop(1,c+'00');
  k.fillStyle=r;k.fillRect(0,0,48,48);return s;
});
const sizeFx=()=>{
  const d=Math.min(devicePixelRatio||1,1.75);
  for(const c of[back,front]){c.canvas.width=W*d;c.canvas.height=H*d;c.setTransform(d,0,0,d,0,0)}
  const n=W<700?16:34;
  bits=Array.from({length:n*2+12},(_,i)=>({kind:i>=n*2?2:i%2,x:Math.random()*W,y:Math.random()*H,s:Math.random(),v:.3+Math.random()*.7,a:Math.random()*6.3,c:i%3}));
  scene.resize();paintStage(0,0);
};
const seamAt=y=>(shown+tilt-2*tilt*y/H)/100*W;
const drawFx=dt=>{
  back.clearRect(0,0,W,H);front.clearRect(0,0,W,H);
  for(const b of bits){
    const g=b.kind===2?front:back;b.a+=.02*dt*b.v;
    if(b.kind===1){                                   // 단풍잎
      const z=(W<700?17:22)+b.s*24*(b.s>.9?2.1:1);
      b.y+=b.v*(1+b.s)*.95*dt;b.x-=(.45+Math.sin(b.a*1.4)*.9)*dt;
      if(b.y>H+60||b.x<-60){b.y=-60;b.x=Math.random()*(W+160)}
      if(b.x<seamAt(b.y)+z*.4||!leaves.naturalWidth)continue;
      const f=Math.floor(b.a*7)%12;
      g.save();g.translate(b.x,b.y);g.rotate(Math.sin(b.a)*.7);g.drawImage(leaves,f*112,b.c*112,112,112,-z/2,-z/2,z,z);g.restore();
      continue;
    }
    g.globalCompositeOperation='lighter';
    if(b.kind){                                       // 이음새에서 튀는 불꽃
      b.s-=.012*dt;
      if(b.s<=0){b.s=1;b.y=Math.random()*H;b.x=seamAt(b.y);b.dir=Math.random()<.5?-1:1}
      b.x+=(b.dir||1)*b.v*1.5*dt;b.y-=b.v*.6*dt;
      const z=5+b.s*9;g.globalAlpha=b.s*.9;g.drawImage(glow[b.dir<0?0:1],b.x-z/2,b.y-z/2,z,z);
    }else{                                            // 마법 불티
      b.y-=b.v*(.35+b.s*.7)*dt;b.x+=Math.sin(b.a)*.35*dt;
      if(b.y<-20){b.y=H+20;b.x=Math.random()*W}
      if(b.x<seamAt(b.y)-6){const z=6+b.s*b.s*22;g.globalAlpha=.25+.7*Math.abs(Math.sin(b.a*1.7));g.drawImage(glow[b.c],b.x-z/2,b.y-z/2,z,z)}
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }
  if(shown<-tilt||shown>100+tilt)return;
  const g=front,a=seamAt(0),z=seamAt(H),ln=(w,c,o=0)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(a+o,-4);g.lineTo(z+o,H+4);g.stroke()};
  g.globalCompositeOperation='lighter';
  ln(18,'#19d8c233',-7);ln(18,'#ff9a2b33',7);ln(8,'#aef7ee66',-1.5);ln(8,'#ffd99a66',1.5);
  g.globalCompositeOperation='source-over';ln(2.6,'#ffffff');
};
function paintStage(t,dt){
  if(shown===null)return;
  if(!dt||shown!==lastX||t-lastScene>30){
    const gap=t-lastScene;lastScene=t;lastX=shown;
    scene.draw(t/1000,shown,tilt,cx,cy,gap<400?gap:0);
  }
  drawFx(dt);
}
const fx=t=>{
  if(!fxOn)return;requestAnimationFrame(fx);
  const dt=Math.min(3,(t-last)/16.7);last=t;
  if(!mouse){tx=Math.sin(t/4200)*.7;ty=Math.cos(t/5300)*.5}
  cx+=(tx-cx)*.07*dt;cy+=(ty-cy)*.07*dt;
  stage.style.setProperty('--px',cx.toFixed(3));stage.style.setProperty('--py',cy.toFixed(3));
  paintStage(t,dt);
};
scene.onready=()=>{lastX=null;paintStage(performance.now(),0)};
const runFx=()=>{const go=heroSeen&&!still&&!document.hidden;if(go&&!fxOn){fxOn=true;last=performance.now();requestAnimationFrame(fx)}else if(!go&&fxOn){fxOn=false;if(still)paintStage(0,0)}};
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

/* ───── 게임 카드 기울이기 ───── */
if(mouse)$$('.slab').forEach(el=>{
  const set=(a,b)=>{el.style.setProperty('--tx',a);el.style.setProperty('--ty',b)};
  el.addEventListener('pointermove',e=>{if(still)return;const r=el.getBoundingClientRect();set(((e.clientX-r.left)/r.width*2-1).toFixed(3),((e.clientY-r.top)/r.height*2-1).toFixed(3))},{passive:true});
  el.addEventListener('pointerleave',()=>set(0,0));
});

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
