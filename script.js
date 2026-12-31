/* 우주네 공지 2027 */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;

/* ───── 자주 바꾸는 값 ───── */
const MAX_BIRTH_YEAR=2007;                                   // 가입할 수 있는 가장 늦은 출생 연도
const nickFormat=(name,year,sex)=>`${name} ${year} ${sex}`;   // 닉네임 양식 순서

/* ───── 공통 ───── */
let still=false;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const toastEl=$('#toast');let toastT;
const toast=t=>{toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2400)};
const copy=async t=>{
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok;
};

/* ───── 부드러운 스크롤 (마우스 휠만. 손가락 스크롤은 기기 그대로) ───── */
let lenis=null;
const setLenis=()=>{
  if(still||!mouse||!window.Lenis){lenis?.destroy();lenis=null;return}
  lenis??=new Lenis({lerp:.11,wheelMultiplier:1,anchors:false});
};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||!lenis)return;
  const to=$(a.hash);if(!to)return;
  e.preventDefault();history.pushState(null,'',a.hash);
  lenis.scrollTo(a.hash==='#top'?0:to,{duration:1.2,easing:t=>1-Math.pow(1-t,4)});
  to.setAttribute('tabindex','-1');to.focus({preventScroll:true});
});

/* ───── 밤하늘: 반짝이는 별, 별똥별, 새해 불꽃 ───── */
const hero=$('#top'),cv=$('#sky'),g=cv.getContext('2d'),pic=$('#night img');
let W=0,H=0,D=1,stars=[],sparks=[],rockets=[],glows=[],fall=null,nextFire=.3,nextFall=1.7,time=0,heroIn=true;
const rnd=(a,b)=>a+Math.random()*(b-a);
const inks=[[205,170,255],[255,214,150],[160,214,255],[255,170,205]];
const size=()=>{
  const w=hero.clientWidth,h=hero.clientHeight;if(w===W&&h===H)return;
  W=w;H=h;D=Math.min(devicePixelRatio||1,1.5);cv.width=W*D;cv.height=H*D;g.setTransform(D,0,0,D,0,0);
  stars=Array.from({length:Math.round(clamp(W/16,34,90))},()=>({x:rnd(0,W),y:Math.pow(Math.random(),1.4)*H*.5,r:rnd(.5,1.5),s:rnd(.5,1.6),p:rnd(0,6.3),big:Math.random()<.09}));
  if(still)paintSky(0);
};
const burst=(x,y)=>{                                          // 공 모양으로 퍼지게 입체로 뿌린 뒤 앞에서 본 모습만 써요
  const c=inks[Math.random()*inks.length|0],c2=[255,212,127],n=W<760?70:130,v=rnd(150,215)*(W<760?.66:1);
  for(let i=0;i<n;i++){const z=rnd(-1,1),q=Math.sqrt(1-z*z),a=rnd(0,6.283),k=v*rnd(.86,1.04);sparks.push({x,y,vx:Math.cos(a)*q*k,vy:Math.sin(a)*q*k,l:1,d:rnd(.36,.6),c:Math.random()<.24?c2:c,t:[],w:rnd(0,6.3)})}
  glows.push({x,y,l:1,c});
};
const dot=(x,y,r,c,a)=>{g.fillStyle=`rgba(${c},${a})`;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()};
function paintSky(dt){
  g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  for(const s of stars){
    const a=still?.7:.35+.65*Math.pow(.5+.5*Math.sin(time*s.s+s.p),2);dot(s.x,s.y,s.r,'225,232,255',a*.9);
    if(s.big){const l=9*a;g.strokeStyle=`rgba(225,232,255,${a*.55})`;g.lineWidth=.9;g.beginPath();g.moveTo(s.x-l,s.y);g.lineTo(s.x+l,s.y);g.moveTo(s.x,s.y-l);g.lineTo(s.x,s.y+l);g.stroke()}
  }
  if(still)return;
  if((nextFall-=dt)<0){nextFall=rnd(6,11);fall={x:rnd(W*.2,W*.6),y:rnd(H*.05,H*.18),l:0}}
  if(fall){
    fall.l+=dt/1.1;const p=smooth(fall.l),x=fall.x-p*W*.2,y=fall.y+p*H*.13,k=Math.sin(Math.min(1,fall.l)*3.14159),e=g.createLinearGradient(x,y,x+150,y-68*(H/W)*1.6);
    e.addColorStop(0,`rgba(235,240,255,${.9*k})`);e.addColorStop(1,'rgba(180,200,255,0)');g.strokeStyle=e;g.lineWidth=1.8;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+150,y-68*(H/W)*1.6);g.stroke();if(fall.l>=1)fall=null;
  }
  if((nextFire-=dt)<0){                                      // 불꽃은 제목 위 빈 하늘에서만
    nextFire=rnd(1.3,3);const m=W<760,x=m?rnd(W*.12,W*.88):W*rnd(.13,.47);rockets.push({x:x+rnd(-20,20),y:H*(m?.5:.68),tx:x,ty:H*(m?rnd(.05,.16):rnd(.15,.27)),l:0});
  }
  rockets=rockets.filter(r=>{r.l+=dt/.95;const p=1-Math.pow(1-clamp(r.l),2.4),x=mix(r.x,r.tx,p),y=mix(r.y,r.ty,p);dot(x,y,1.7,'255,236,205',.9*(1-p*.6));g.strokeStyle=`rgba(255,226,190,${.35*(1-p)})`;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(mix(r.x,r.tx,Math.max(0,p-.12)),mix(r.y,r.ty,Math.max(0,p-.12)));g.stroke();if(r.l>=1){burst(r.tx,r.ty);return false}return true});
  glows=glows.filter(o=>{o.l-=dt*1.1;if(o.l<=0)return false;const R=H*.34,e=g.createRadialGradient(o.x,o.y,0,o.x,o.y,R);e.addColorStop(0,`rgba(${o.c},${.22*o.l*o.l})`);e.addColorStop(1,`rgba(${o.c},0)`);g.fillStyle=e;g.fillRect(o.x-R,o.y-R,R*2,R*2);return true});
  const f=Math.exp(-dt*1.9);
  sparks=sparks.filter(s=>{
    s.l-=dt*s.d;if(s.l<=0)return false;s.vx*=f;s.vy=s.vy*f+53*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.t.unshift([s.x,s.y]);if(s.t.length>28)s.t.pop();
    const a=smooth(s.l*1.5)*(s.l<.45?.55+.45*Math.sin(time*26+s.w):1),e=s.t[s.t.length-1],m=s.t[s.t.length>>1];
    g.lineCap='round';g.strokeStyle=`rgba(255,204,115,${a*.5})`;g.lineWidth=1;g.beginPath();g.moveTo(s.x,s.y);g.quadraticCurveTo(m[0],m[1],e[0],e[1]);g.stroke();
    g.strokeStyle=`rgba(${s.c},${a*.8})`;g.lineWidth=1.6;g.beginPath();g.moveTo(s.x,s.y);g.lineTo(m[0],m[1]);g.stroke();dot(s.x,s.y,1.15,'255,250,245',a);return true});
}

/* ───── 단체 그림: 마우스를 따라 살짝 기울어요 ───── */
const key=$('#key'),card=key.firstElementChild;let kx=0,ky=0,tx=0,ty=0,mx=0,cx=0;
hero.addEventListener("click",e=>{if(!still && sparks.length<500 && !e.target.closest("a,button,.key"))burst(e.clientX,e.clientY-hero.getBoundingClientRect().top)});
if(mouse){
  key.addEventListener('pointermove',e=>{const r=key.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;tx=x*2-1;ty=y*2-1;card.style.setProperty('--sx',x*100+'%');card.style.setProperty('--sy',y*100+'%');card.style.setProperty('--so',1)});
  key.addEventListener('pointerleave',()=>{tx=ty=0;card.style.setProperty('--so',0)});
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1},{passive:true});
}

/* ───── 한 프레임 ───── */
let running=false,last=0;
const loop=now=>{
  const dt=Math.min(.05,(now-last)/1000||.016);last=now;lenis?.raf(now);
  if(heroIn&&!still){
    time+=dt;paintSky(dt);
    const k=1-Math.exp(-dt*5);kx+=(tx-kx)*k;ky+=(ty-ky)*k;cx+=(mx-cx)*k*.5;
    card.style.setProperty('--ry',(kx*4.5).toFixed(2)+'deg');card.style.setProperty('--rx',(-ky*4).toFixed(2)+'deg');
    pic.style.transform=`translate3d(${(-cx*W*.008).toFixed(1)}px,${(Math.min(scrollY,H)*.16).toFixed(1)}px,0)`;
  }
  if(document.hidden||(!lenis&&(!heroIn||still))){running=false;return}
  requestAnimationFrame(loop);
};
const wake=()=>{if(!running){running=true;last=performance.now();requestAnimationFrame(loop)}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
new IntersectionObserver(e=>{heroIn=e[0].isIntersecting;wake()}).observe(hero);
new ResizeObserver(size).observe(hero);

/* ───── 메뉴와 스크롤 ───── */
const top_=$('#topbar'),burger=$('#burger'),nav=$('#nav'),links=$$('a',nav);
const onScroll=()=>top_.classList.toggle('solid',scrollY>24);
addEventListener('scroll',onScroll,{passive:true});
const spy=new IntersectionObserver(es=>es.forEach(e=>{const a=links.find(l=>l.hash==='#'+e.target.id);if(e.isIntersecting)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54% 0px'});
links.forEach(a=>spy.observe($(a.hash)));
const menu=o=>{nav.classList.toggle('open',o);top_.classList.toggle('menu',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');document.documentElement.style.overflow=o?'hidden':''};
burger.addEventListener('click',()=>menu(!nav.classList.contains('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});
matchMedia('(min-width:901px)').addEventListener('change',()=>menu(false));

/* 화면에 들어오면 차례로 떠올라요 */
$$('.head,.game,.tip,.join h2,.join .lead,.side .box,.warn,.steps,.rules article,.flow li,.talk,.note,.care .box,.faq h2,.faq details,.accept').forEach(e=>{
  e.dataset.in='';const same=[...e.parentElement.children].filter(c=>c.tagName===e.tagName&&c.className===e.className);
  const i=same.indexOf(e);e.style.setProperty('--d',(e.closest('.flow,.faq')?i*.07:(i%2)*.1)+'s');
});
const show=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');show.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px'});
$$('[data-in]').forEach(e=>show.observe(e));

/* ───── 닉네임 만들기 ───── */
const form=$('#nickForm'),year=$('#year'),msg=$('#nickMsg'),hint=msg.textContent;
year.replaceChildren(...Array.from({length:38},(_,i)=>{const y=String(MAX_BIRTH_YEAR-i),o=document.createElement('option');o.value=o.textContent=y.slice(2);o.title=y+'년생';if(y==='2000')o.selected=true;return o}));
const nick=()=>nickFormat(form.nick.value.trim()||'이궤',year.value,form.sex.value);
const showNick=()=>{$('[data-nick]').textContent=nick();if(msg.classList.contains('bad')&&form.nick.value.trim()){msg.classList.remove('bad');msg.textContent=hint;form.nick.removeAttribute('aria-invalid')}};
form.addEventListener('input',showNick);
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!form.nick.value.trim()){msg.textContent='닉네임을 먼저 적어 주세요.';msg.classList.add('bad');form.nick.setAttribute('aria-invalid','true');form.nick.focus();return}
  const v=nick(),ok=await copy(v);if(ok)form.dispatchEvent(new Event("nickcopied"));toast(ok?`‘${v}’ 복사했어요`:`복사가 안 돼요. ‘${v}’을 직접 적어 주세요`);
});
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>toast(await copy(b.dataset.copy)?`비밀번호 ${b.dataset.copy} 복사했어요`:`비밀번호는 ${b.dataset.copy}이에요`)));

/* ───── 파티 모집 글 예시 ───── */
const N=(a,b,c)=>nickFormat(a,b,c),me=N('이궤','00','남');
const post={t:'칼바람 같이 하실 분',m:[me,N('하루','99','여'),N('콩이','02','남'),N('모모','98','여'),N('단추','01','남')]};
let stepNo=0,chatT;
function drawChat(live=true){
  const {t,m}=post,chat=$('#chat'),el=(n,s,c)=>{const o=document.createElement(n);if(s)o.textContent=s;if(c)o.className=c;return o};
  const bub=(who,rows)=>{const b=el('div','','bub'),d=el('div');rows.forEach(r=>{const p=el('p');p.append(...[].concat(r));d.append(p)});b.append(el('small',who),d);return b};
  const k=s=>el('mark',s);
  const rows=[t,...m.map((n,i)=>stepNo===0&&i>1?`${i+1}. `:stepNo===2&&i===0?[`1. `,k('다음판')]:`${i+1}. ${n}`)];
  const a=bub(me,stepNo===3?[...rows,[k('쫑')]]:rows),say=['저 2번에 적었어요!','디코 들어왔어요. 마이크 켤게요!','아래 이름 적고 다음 판에 들어오세요!','재밌었어요. 다음에 또 해요!'][stepNo];
  const b=bub(m[1],[[say]]);b.classList.add('alt');clearTimeout(chatT);
  if(!live||still){chat.replaceChildren(a,b);return}
  a.classList.add('new');b.classList.add('new');const box=b.lastChild,dots=el('div','','dots');dots.append(el('i'),el('i'),el('i'));box.replaceChildren(dots);   // 입력 중… 뒤에 답장
  chat.replaceChildren(a);chatT=setTimeout(()=>{chat.append(b);chatT=setTimeout(()=>box.replaceChildren(el('p',say)),900)},420);
}
const flow=$$('#flow button');
flow.forEach((b,i)=>b.addEventListener('click',()=>{stepNo=i;flow.forEach((o,j)=>o.setAttribute('aria-pressed',i===j));drawChat()}));

/* ───── 공지 확인 ───── */
const af=$('#acceptForm'),am=$('#acceptMsg'),checks=$$('input',af),done=$('#done');
af.addEventListener('change',()=>{const n=checks.filter(c=>c.checked).length;am.classList.remove('bad');am.textContent=n<3?`${n} / 3 확인했어요.`:'모두 확인했어요. 버튼을 눌러 주세요.'});
af.addEventListener('submit',e=>{
  e.preventDefault();const miss=checks.find(c=>!c.checked);
  if(miss){am.textContent='아직 확인하지 않은 항목이 있어요.';am.classList.add('bad');miss.focus();return}
  af.hidden=true;$('#acceptBox h2').textContent='공지 확인을 마쳤어요';done.hidden=false;done.focus({preventScroll:true});
  if(!still)$('#acceptBox').animate([{transform:'scale(.985)'},{transform:'none'}],{duration:700,easing:'cubic-bezier(.22,.7,.2,1)'});
});

/* ───── 움직임 끄기 ───── */
const mo=$('#motion');
const paintMotion=()=>{root.classList.toggle('still',still);mo.setAttribute('aria-pressed',still);mo.textContent=still?'움직임 켜기':'움직임 끄기';setLenis();sparks=[];rockets=[];glows=[];fall=null;if(still){paintSky(0);card.style.cssText="";pic.style.transform="";drawChat(false);$("#acceptBox").getAnimations().forEach(a=>a.cancel())}wake()};
mo.addEventListener('click',()=>{still=!still;paintMotion()});

$(".brand").addEventListener("click",e=>{if(!e.isTrusted && !e.detail)return;[150,530,870].forEach((d,i)=>setTimeout(()=>{if(!still&&heroIn&&sparks.length<530)burst(W*[.25,.73,.5][i],H*[.25,.28,.18][i])},d))});
/* ───── 시작 ───── */
size();showNick();drawChat(false);paintMotion();onScroll();
}

