/* 우주네 공지 2027 */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;

/* ───── 자주 바꾸는 값 ───── */
const MAX_BIRTH_YEAR=2007;                                   // 가입할 수 있는 가장 늦은 출생 연도
const nickFormat=(name,year,sex)=>`${name} ${year} ${sex}`;   // 닉네임 양식 순서

/* ───── 공통 ───── */
let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const mouse=matchMedia('(hover:hover) and (pointer:fine)').matches;
const toastEl=$('#toast');let toastT;
const toast=t=>{toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2400)};
const copy=async t=>{
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok;
};
const picture=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});

/* ───── 부드러운 스크롤 (마우스 휠만. 손가락 스크롤은 기기 그대로) ───── */
let lenis=null;
const setLenis=()=>{
  if(still||!window.Lenis){lenis?.destroy();lenis=null;return}
  lenis??=new Lenis({lerp:.095,wheelMultiplier:1,anchors:false});
};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||!lenis)return;
  const to=$(a.hash);if(!to)return;
  e.preventDefault();history.pushState(null,'',a.hash);
  lenis.scrollTo(a.hash==='#top'?0:to,{offset:a.hash==='#top'?0:mark(to),duration:1.5,easing:t=>1-Math.pow(1-t,4)});
  to.setAttribute('tabindex','-1');to.focus({preventScroll:true});
});
const mark=el=>clamp(parseFloat(getComputedStyle(el).paddingTop)-120,0,200);   // 제목이 메뉴 바로 아래에 오도록

/* ───── 밤과 아침 ───── */
const world=()=>root.dataset.world,isDay=()=>world()==='maple';
const slider=$('#time'),dot=$('#arcDot'),path=$('#arcPath'),plen=path.getTotalLength();
let heroT=.5;                                   // 첫 화면에서 고른 시간: 0 밤, 1 아침
const paintWorld=()=>{
  const w=world();
  $$('.switch [data-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.set===w));
  $$('.ball [data-set]').forEach(b=>{
    const on=b.dataset.set===w,n=b.dataset.set==='lol'?'롤':'메이플';
    b.textContent=on?`지금 ${n} 화면이에요`:`${n} 화면으로 읽기`;
    on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');
  });
  $('meta[name=theme-color]').content=isDay()?'#dfeaf2':'#0e1a30';
  drawChat(false);
};
const setWorld=w=>{
  if(w===world())return;
  root.dataset.world=w;try{localStorage.setItem('wooju-world',w)}catch(e){}
  paintWorld();wake();
};
const paintSlider=()=>{
  const v=Math.round(heroT*100);slider.value=v;
  slider.setAttribute('aria-valuetext',v<35?'밤, 롤':v>65?'아침, 메이플':'새벽, 반반');
};
const setTime=v=>{heroT=clamp(v);if(Math.abs(heroT-.5)>.04)setWorld(heroT>.5?'maple':'lol');paintSlider();wake()};
slider.addEventListener('input',()=>{introOn=false;setTime(slider.value/100)});
$$('[data-set]').forEach(b=>b.addEventListener('click',()=>{
  const w=b.dataset.set;introOn=false;heroT=w==='maple'?1:0;paintSlider();setWorld(w);wake();
}));

/* ───── 하늘과 유리 글자 (glass.js) ───── */
const cv=$('#sky'),hero=$('#top'),low=!mouse||(navigator.deviceMemory||8)<4;
let G=null;try{G=window.WoojuGlass?.(cv,{low,days:['#0e1a30','#2c4468','#8b8f9f','#dfcabb','#dfeaf2']})||null}catch(e){console.warn(e)}
let W=0,H=0,col=false,dpr=1,q=1,t=isDay()?1:0,running=false,last=0,frame=0,slow=0,dirty=true,heroIn=true;
let introOn=!still&&scrollY<innerHeight*.5,intro=0,mx=0,my=0,cx=0,cy=0,vy=0,time=0;
const inks=$$('[data-ink]');let inkAt=[];
const measure=()=>{
  const w=root.clientWidth,h=cv.clientHeight||innerHeight,vh=innerHeight;
  if(w===W&&Math.abs(h-H)<2)return;
  W=w;H=h;col=W/vh<.8;dpr=Math.min(devicePixelRatio||1,low?2:W>1700?1.25:1.6)*q;
  if(G){
    const top=vh<520?58:76,foot=vh<520?74:W<=860?170:128,free=vh-top-foot;
    const ok=G.layout(W,H,dpr,{cx:W/2,cy:top+free*(col?.5:.48),w:W*(col?.8:W<1100?.88:.83),h:free*(col?.98:.80),col});
    if(!ok)noGL();
  }
  inkAt=inks.map(el=>{const r=el.getBoundingClientRect(),fix=!!el.closest('.top');return{el,fix,x:(r.left+r.width/2)/W*2-1,y:r.top+r.height/2+(fix?0:scrollY)}});
  dirty=true;wake();
};
const noGL=()=>{G=null;root.classList.add('nogl')};
if(!G)noGL();
const paintInk=()=>{
  const past=scrollY>innerHeight*.45;
  for(const i of inkAt){
    let v;
    if(!G)v=i.fix&&past?'':i.x>0?'day':'night';
    else if(i.fix&&past&&Math.abs(t-(isDay()?1:0))<.02)v='';                       // 본문에서는 테마 색 그대로
    else v=woojuDay(i.x,(i.fix?i.y:i.y-scrollY)/H*2-1,t,col)>.44?'day':'night';
    if(i.v!==v){i.v=v;i.el.dataset.ink=v}
  }
  const p=path.getPointAtLength(plen*clamp(G?t:heroT));dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y);
};
const target=()=>mix(heroT,isDay()?1:0,smooth(scrollY/(innerHeight*.42)));
const seen=()=>G&&scrollY*.9<H*.5+G.half+60;
const paintSky=()=>{
  const day=smooth(t),b=introOn?1-Math.pow(1-clamp(intro),4):1,sway=Math.sin(time*.23)*.09,sw2=Math.cos(time*.19)*.07;
  const in_=seen();
  G?.draw({t,time,show:in_?smooth(introOn?intro*2.4:1):0,lit:introOn?smooth(intro*1.5):1,gap:mix(1.35,.30,b),y:scrollY*.9,beam:smooth((scrollY/H-.35)/.5),cau:!low||frame%2===0||dirty,
    light:[mix(.80,-.72,day)+sway-cx*.42+(1-b)*.9,mix(.52,.58,day)+Math.sin(day*Math.PI)*.12+sw2-cy*.30+scrollY/H*.35],
    tilt:[cx*.10,cy*.08+scrollY/H*.12]});
  dirty=false;
};

/* ───── 유리구슬 (marble.js) ───── */
const mcv=$('#marble'),balls=$('#balls'),orbs=$$('.orb');
let M=null,mReady=false,mSeen=false,mW=0,mH=0;
const ball=orbs.map((el,i)=>({el,x:0,y:0,r:0,s:0,rs:0,u:0,v:0,vu:0,vv:0,home:i?.80:.23,on:0}));
const marbleSize=()=>{
  const r=mcv.getBoundingClientRect();if(!M||!r.width)return;
  if(r.width!==mW||Math.abs(r.height-mH)>1){mW=r.width;mH=r.height;M.size(mW,mH,Math.min(devicePixelRatio||1,low?1.75:1.5)*Math.max(q,.7))}
  ball.forEach(b=>{const o=b.el.getBoundingClientRect();b.x=o.left+o.width/2-r.left;b.y=o.top+o.height/2-r.top;b.s=Math.min(o.width,o.height)});
};
const marbleStart=async()=>{
  if(M||!window.WoojuMarble)return;
  try{M=WoojuMarble(mcv)}catch(e){console.warn(e)}
  if(!M){root.classList.add('nogl');return}
  const im=await Promise.all(['bg-lol-s','bg-maple-s','map-lol','map-maple'].map(n=>picture(`assets/2027/${n}.webp`)));
  im.forEach((m,i)=>M.image(i,m));marbleSize();mReady=true;wake();
};
new IntersectionObserver(e=>{if(e[0].isIntersecting)marbleStart()},{rootMargin:'900px'}).observe(balls);
new IntersectionObserver(e=>{mSeen=e[0].isIntersecting;wake()},{rootMargin:'80px'}).observe(balls);
const paintMarble=dt=>{
  if(!mReady||!mSeen)return;
  ball.forEach((b,i)=>{
    const want=b.s*((i===1)===isDay()?.405:.315);b.vr=(b.vr||0)+((want-(b.r||want*.7))*42-(b.vr||0)*9.5)*dt;b.r=(b.r||want*.7)+b.vr*dt;   // 고른 쪽이 용수철처럼 커져요
    if(!b.hold){b.vu+=(-b.u*1.6-b.vu*1.5)*dt;b.vv+=(-b.v*2.4-b.vv*2)*dt;b.u+=b.vu*dt;b.v+=b.vv*dt}
    b.on=still?1:Math.min(1,b.on+dt*1.1);
  });
  const d=smooth(t),bob=i=>still?0:Math.sin(time*.7+i*2)*5;
  M.draw({day:d,time,light:[mix(.78,-.62,d)-cx*.25,.52-cy*.18],
    ball:ball.map((b,i)=>[b.x,b.y+bob(i),b.r*mix(.86,1,smooth(b.on)),smooth(b.on)]),
    rot:ball.map((b,i)=>[b.home+b.u+(still?0:Math.sin(time*.16+i)*.022)+cx*.02,.46+b.v+cy*.015,b.home])});
};
ball.forEach(b=>{
  let px,py,pt;
  b.el.addEventListener('pointerdown',e=>{if(e.button)return;b.hold=true;px=e.clientX;py=e.clientY;pt=e.timeStamp;b.el.setPointerCapture(e.pointerId);wake()});
  b.el.addEventListener('pointermove',e=>{if(!b.hold)return;const du=-(e.clientX-px)/b.s*.42,dv=-(e.clientY-py)/b.s*.3,k=Math.max(.008,(e.timeStamp-pt)/1000);
    b.u=clamp(b.u+du,-.42,.42);b.v=clamp(b.v+dv,-.2,.2);b.vu=mix(b.vu,du/k,.3);b.vv=mix(b.vv,dv/k,.3);px=e.clientX;py=e.clientY;pt=e.timeStamp});
  const end=()=>{b.hold=false};b.el.addEventListener('pointerup',end);b.el.addEventListener('pointercancel',end);b.el.addEventListener('dragstart',e=>e.preventDefault());
});

/* ───── 한 프레임 ───── */
const loop=now=>{
  const dt=Math.min(.05,(now-last)/1000||.016);last=now;frame++;
  lenis?.raf(now);
  if(!still)time+=dt;
  if(introOn){intro+=dt/2.9;if(intro>=1)introOn=false}
  const k=1-Math.exp(-dt*3.4);cx+=((still?0:mx)-cx)*k;cy+=((still?0:my)-cy)*k;
  const to=target();
  if(still){t=to;vy=0}else{vy+=((to-t)*(introOn?3.2:14)-vy*(introOn?3.6:7.4))*dt;t+=vy*dt}      // 해가 관성 있게 움직여요
  const moving=Math.abs(to-t)>.0006||Math.abs(vy)>.0006||introOn,s=seen();
  if(!moving)t=to;
  if(s&&G&&!still&&frame>40&&q>.45){slow=slow*.94+dt*.06;if(slow>.021&&frame%30===0){q*=.8;dpr*=.8;G.scale(dpr);dirty=true;slow=.016}}   // 느린 기기는 해상도를 낮춰요 (바꾸자마자 다시 그려야 깜빡이지 않아요)
  if(G&&(moving||dirty||s||!low||frame%2))paintSky();
  paintInk();paintMarble(dt);
  if(document.hidden||(still&&!moving)){running=false;return}
  requestAnimationFrame(loop);
};
function wake(){dirty=true;if(!running){running=true;last=performance.now();requestAnimationFrame(loop)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
if(mouse)addEventListener('pointermove',e=>{mx=e.clientX/W*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
else hero.addEventListener('touchmove',e=>{const p=e.touches[0];mx=(p.clientX/W*2-1)*1.2;my=(p.clientY/innerHeight*2-1)},{passive:true});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{measure();marbleSize();wake()},90)});

/* ───── 스크롤: 메뉴 숨기기, 목차 표시, 나타나기 ───── */
const top_=$('#topbar');let lastY=scrollY;
const onScroll=()=>{
  const y=scrollY;top_.classList.toggle('solid',y>innerHeight*.72);
  if(Math.abs(y-lastY)>6){top_.classList.toggle('up',y>lastY&&y>innerHeight*.9&&!nav.classList.contains('open')&&!top_.contains(document.activeElement));lastY=y}
  wake();
};
addEventListener('scroll',onScroll,{passive:true});
const links=$$('.nav a[href^="#"]');
const spy=new IntersectionObserver(es=>es.forEach(e=>{const a=links.find(l=>l.hash==='#'+e.target.id);if(e.isIntersecting)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}),{rootMargin:'-45% 0px -54% 0px'});
links.forEach(a=>spy.observe($(a.hash)));
$$('[data-rise]').forEach(h=>{                  // 제목을 단어로 나눠요. 읽어 주는 이름은 그대로
  let i=0;h.replaceChildren(...[...h.childNodes].flatMap(c=>c.nodeType!==3?[c]:c.textContent.trim().split(/[ \n]+/).flatMap(w=>{
    const s=document.createElement('span'),n=document.createElement('i');n.textContent=w;n.style.setProperty('--n',i);s.append(n);return i++?[' ',s]:[s]})));
});
$$('.lead,.hot,.steps>li,.rules article,.two>div,.party>*,.care>div,.faq>div,.ball h3,.ball p,.ball .lnk,#acceptForm,.note').forEach(e=>e.dataset.in='');
const show=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');show.unobserve(e.target)}}),{rootMargin:'0px 0px -9% 0px'});
$$('[data-rise],[data-in],#diff').forEach(e=>show.observe(e));

/* ───── 메뉴 ───── */
const burger=$('#burger'),nav=$('#nav');
$$('a',nav).forEach((a,i)=>a.style.setProperty('--n',i));
const menu=o=>{nav.classList.toggle('open',o);top_.classList.toggle('menu',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');o?lenis?.stop():lenis?.start()};
burger.addEventListener('click',()=>menu(!nav.classList.contains('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);burger.focus()}});

/* ───── 닉네임 만들기 ───── */
const form=$('#nickForm'),year=$('#year'),msg=$('#nickMsg'),hint=msg.textContent;
year.replaceChildren(...Array.from({length:38},(_,i)=>{const y=String(MAX_BIRTH_YEAR-i),o=document.createElement('option');o.value=o.textContent=y.slice(2);o.title=y+'년생';if(y==='2000')o.selected=true;return o}));
const nick=()=>nickFormat(form.nick.value.trim()||'이궤',year.value,form.sex.value);
const showNick=()=>{$('[data-nick]').textContent=nick();if(msg.classList.contains('bad')&&form.nick.value.trim()){msg.classList.remove('bad');msg.textContent=hint;form.nick.removeAttribute('aria-invalid')}};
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
let stepNo=0,chatT;
function drawChat(live=true){
  const {t,m}=post[world()],chat=$('#chat'),el=(n,s,c)=>{const o=document.createElement(n);if(s)o.textContent=s;if(c)o.className=c;return o};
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

/* ───── 수락 ───── */
const af=$('#acceptForm'),am=$('#acceptMsg'),checks=$$('input',af),done=$('#done');
af.addEventListener('change',()=>{const n=checks.filter(c=>c.checked).length;am.classList.remove('bad');am.textContent=n<3?`${n} / 3 확인했어요.`:'모두 확인했어요. 버튼을 눌러 주세요.'});
af.addEventListener('submit',e=>{
  e.preventDefault();const miss=checks.find(c=>!c.checked);
  if(miss){am.textContent='아직 확인하지 않은 항목이 있어요.';am.classList.add('bad');miss.focus();return}
  af.hidden=true;$('#acceptBox h2').textContent='공지 확인을 마쳤어요';done.hidden=false;done.focus({preventScroll:true});
  if(!still){vy+=isDay()?-5.2:5.2;wake()}        // 하늘이 한 번 크게 밝아졌다 돌아와요
});

/* ───── 움직임 끄기 ───── */
const mo=$('#motion');
const paintMotion=()=>{root.classList.toggle('still',still);mo.setAttribute('aria-pressed',still);mo.textContent=still?'움직임 켜기':'움직임 끄기';setLenis();if(still)introOn=false;wake()};
mo.addEventListener('click',()=>{still=!still;paintMotion()});

/* ───── 시작 ───── */
const ask=new URLSearchParams(location.search).get('w');
heroT=ask==='maple'?1:ask==='lol'?0:.5;if(!introOn)t=target();else t=0;
paintSlider();paintWorld();showNick();paintMotion();measure();onScroll();
document.fonts?.ready.then(()=>{W=0;measure();marbleSize()});
if(G)Promise.all(['glass-lol','glass-maple'].map(n=>picture(`assets/2027/${n}.webp`))).then(im=>{im.forEach((m,i)=>G.art(i,m));wake()}).catch(()=>{});
if(location.hash&&lenis&&$(location.hash))requestAnimationFrame(()=>scrollTo(0,$(location.hash).getBoundingClientRect().top+scrollY+mark($(location.hash))));
}
