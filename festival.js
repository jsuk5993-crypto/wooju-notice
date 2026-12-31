/* Winter Festival · presentation and optional local checklists */
(()=>{
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const root=document.documentElement, paused=()=>root.classList.contains('still');
 const add=(parent,tag,cls,html='')=>{
   const el=document.createElement(tag);el.className=cls;el.innerHTML=html;
   parent.append(el);return el;
 };
 const companion=(where,pose)=>{
   const el=add($(where),'span','pal '+pose,'<i></i>');
   el.setAttribute('aria-hidden','true');return el;
 };
 companion('#care h2','case');
 companion('#faq h2','wonder');
 companion('#done','love');
 companion('.foot','bye');
 const scenes=all('main > section');
 const labels=['첫 화면',...all('#nav a').map(a=>a.textContent),'공지 확인'];
 const back=add(document.body,'button','summit','<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l7-7 7 7M12 6v14M5 2h14"/></svg>');
 back.setAttribute('aria-label','맨 위로 이동');
 back.onclick=()=>{$('.brand').click();$('.brand').focus({preventScroll:true})};
 const location=add($('#topbar'),'div','location');
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('awayView',!e.isIntersecting)));
 for(const section of scenes.slice(1)){
   const scene=add(section,'div','land','<div></div>');
   scene.setAttribute('aria-hidden','true');section.prepend(scene);
   observer.observe(section);
 }
 let pending=false;
 function update(){
  pending=false;
  const y=scrollY,h=innerHeight;
  let idx=0;
  scenes.forEach((section,i)=>{
    const rect=section.getBoundingClientRect();
    if(rect.top<=h*.32)idx=i;
    if(i&&rect.top<h&&rect.bottom>0){
      const shift=paused()?0:Math.min(1,Math.max(-1,rect.top/h));
      section.style.setProperty('--offset',(-shift*42).toFixed(1)+'px');
    }
  });
  if(y+h>=root.scrollHeight-4)idx=scenes.length-1;
  if(location.textContent!==labels[idx])location.textContent=labels[idx];
  back.hidden=y<h*.75;location.hidden=idx===0;
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);
 new ResizeObserver(schedule).observe(document.body);
 $('#motion').addEventListener('click',schedule);
 update();
 // 개인 확인 표시. 가입 가능 여부나 공지 확인에는 영향을 주지 않습니다.
 const jobs=all('.steps li'),summary=add($('.warn').parentElement,'div','track','<b>가입 순서</b><span aria-live="polite"></span><progress max="5" value="0"></progress>');
 $('.steps').before(summary);
 const marks=jobs.map((li,i)=>{
  const mark=add(li,'button','stamp','<span>'+(i+1)+'</span>');
  mark.type='button';mark.setAttribute('aria-pressed','false');
  mark.setAttribute('aria-label',li.querySelector('h3').textContent+' 확인 표시');
  mark.onclick=()=>{const flag=li.classList.toggle('marked');mark.setAttribute('aria-pressed',String(flag));progress()};
  return mark;
 });
 function progress(){
   const n=marks.filter(x=>x.getAttribute('aria-pressed')==='true').length;
   $('.track span').textContent='직접 체크 · '+n+' / 5';
   $('.track progress').value=n;
 }
 progress();
 const jump=add(jobs[1],'button','makeLink','닉네임 만들기 ↗');
 jump.type='button';jump.onclick=()=>{$('#nick').focus({preventScroll:true});$('.side .box').scrollIntoView({block:'center',behavior:paused()?'instant':'smooth'})};
 const badge=add($('.side .box h3'),'span','avatar');
 badge.setAttribute('aria-hidden','true');
 const flow=all('#flow button'), talk=$('.talk');
 const tabs=add(talk,'div','rounds');
 talk.querySelector('.talk-h').after(tabs);
 const rounds=flow.map((b,i)=>{
   const tab=add(tabs,'button','round',String(i+1)+'단계');
   tab.type='button';tab.setAttribute('aria-pressed',i===0);
   tab.onclick=()=>b.click();
   b.addEventListener('click',()=>{
     rounds.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));
     if(innerWidth<=900) {
       const rect=talk.getBoundingClientRect();
       if(rect.top<70||rect.bottom>innerHeight)talk.scrollIntoView({block:'start',behavior:paused()?'instant':'smooth'});
     }
   });
   return tab;
 });
 const change=add(tabs,'p','stage');
 const explain=()=>{const b=$('#flow [aria-pressed=true]');change.textContent=b.querySelector('b').textContent+' · '+b.querySelector('span').textContent};
 flow.forEach(b=>b.addEventListener('click',explain));explain();
 // 기존 공지 완료 처리 성공 시에만 환영 카드 표시
 const done=$('#done'),box=$('#acceptBox');
 const welcome=add(done,'h3','greeting','우주네에 오신 걸 환영합니다!');
 done.prepend(welcome);done.prepend($('.love'));
 const invite=$('.foot-l a').cloneNode(true);
 invite.className='btn cocoa';invite.textContent+=' 입장';done.append(invite);
 $('#acceptForm').addEventListener('submit',()=>{
   if(done.hidden)return;
   box.classList.add('won');
   box.scrollIntoView({block:'center',behavior:paused()?'instant':'smooth'});
   if(paused())return;
   const fx=add(box,'div','salute');
   for(let i=0;i<56;i++){
     const star=add(fx,'i','','✦'),a=i*2.4,dist=120+i%9*25;
     star.style.cssText='--u:'+Math.cos(a)*dist+'px;--v:'+Math.sin(a)*dist+'px;--wait:'+(i%5*48)+'ms';
   }
   fx.setAttribute('aria-hidden','true');setTimeout(()=>fx.remove(),2700);
 });
 document.addEventListener('click',e=>{
  if(paused()||!e.target.closest('button,.btn,summary,.accept label')||!e.detail)return;
  const fx=add(document.body,'div','icePop');fx.setAttribute('aria-hidden','true');
  fx.style.left=e.clientX+'px';fx.style.top=e.clientY+'px';
  for(let i=0;i<8;i++){const bit=add(fx,'i','','❄');bit.style.setProperty('--a',(i*45)+'deg')}
  setTimeout(()=>fx.remove(),740);
 });
})();
