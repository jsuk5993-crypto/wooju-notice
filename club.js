/* 우주네 겨울 축제 — 기념 카드와 겨울 마을 안내 */
(()=>{
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
 const root=document.documentElement, still=()=>root.classList.contains('still');
 function put(parent,tag,cls,markup=''){
   const n=document.createElement(tag); n.className=cls;
   if(tag==='button')n.type='button';
   n.innerHTML=markup;parent.append(n);return n;
 }
 const session={
   get(k){try{return sessionStorage.getItem('wooju27.'+k)}catch{return null}},
   set(k,v){try{sessionStorage.setItem('wooju27.'+k,v)}catch{}}
 };
 // 탭을 열고 처음 방문할 때만 재생
 if(!session.get('intro')&&!location.hash&&!still()&&scrollY===0){
   session.set('intro','1');
   const intro=put(document.body,'dialog','opening','<div><i></i><img alt="우주네"><b>2027 &nbsp; HAPPY NEW YEAR</b></div><button type="button">건너뛰기 ›</button>');
   intro.setAttribute('aria-label','우주네 새해 인사');
   intro.querySelector('img').src=$('.brand img').src;
   for(let j=0;j<34;j++){
     const p=put(intro.firstChild,'span','','✦');
     const a=j*2.4,r=92+j%8*29;
     p.style.cssText='--dx:'+Math.cos(a)*r+'px;--dy:'+Math.sin(a)*r+'px;--delay:'+j%6*.037+'s';
   }
   const close=()=>{intro.close();intro.remove()};
   intro.querySelector('button').onclick=close;
   intro.oncancel=()=>intro.remove();
   intro.showModal();setTimeout(()=>{if(intro.open)close()},2150);
 }
 // 게임 그림의 효과는 화면에 들어온 동안만
 for(const art of all('.game .art')){
   const maple=!!art.closest('.maple');
   const layer=put(art,'div','magic',maple?'<i></i><i></i>':'<i></i><b>✧</b><b>✧</b><b>✧</b>');
   layer.setAttribute('aria-hidden','true');
   const touch=put(art,'button','playArt','<span>✦</span>');
   touch.setAttribute('aria-label',maple?'단풍잎 흩날리기':'수정 마법진 밝히기');
   let timer;
   touch.onclick=()=>{
     art.classList.add('awake');clearTimeout(timer);
     timer=setTimeout(()=>art.classList.remove('awake'),2100);
   };
 }
 // 안내 마스코트
 const pet=put(document.body,'aside','companion','<button class="petHide" aria-label="마스코트 숨기기">×</button><button class="petFace" aria-label="마스코트 안내 보기"></button><div class="speech" hidden><span></span><button>새해 행운 뽑기</button></div>');
 const face=$('.petFace'),speech=$('.speech'),restore=put($('.foot-l'),'button','restore','마스코트 켜기');
 const hints=[
  '반가워! 로고를 눌러서 새해 불꽃을 터뜨려 봐.',
  '게임 그림을 누르면 마법이 펼쳐져!',
  '닉네임을 정했다면 나만의 기념 카드를 만들어 봐.',
  '서로 즐겁게 플레이할 수 있게 수칙을 읽어 줘.',
  '단계를 누르면 파티 모집 예시가 바뀌어.',
  '외출 전에는 사유와 돌아올 날짜를 알려 줘.',
  '질문 제목을 눌러 답변을 펼쳐 봐.',
  '세 항목을 읽고 체크한 뒤 공지 확인을 눌러 줘.'
 ];
 const poses=['wave','wave','wave','book','voice','case','question','wave'];
 const fortunes=['첫 파티에서 마음 맞는 친구를 만날 거야!','기다리던 아이템이 가까이 왔어.','오늘의 명장면은 네가 주인공이야!','오랜만에 만난 친구와 한 판 어때?','올해는 웃으면서 끝내는 판이 더 많을 거야.'];
 for(const item of all(".art")){item.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")item.classList.add("awake")});item.addEventListener("pointerleave",()=>item.classList.remove("awake"))}
 let timer,poseTimer,index=-1,taps=0,last=0,forced=false,complete=false;
 function hide(value){
   pet.hidden=value;restore.hidden=!value;speech.hidden=true;
   session.set('hide',value?'1':'0');
 }
 hide(session.get('hide')==='1');
 restore.onclick=()=>{hide(false);pet.classList.remove("avoid");face.focus({preventScroll:true})};
 $('.petHide').onclick=()=>hide(true);
 function say(t){
   speech.firstChild.textContent=t;speech.hidden=false;
   clearTimeout(timer);timer=setTimeout(()=>speech.hidden=true,5200);
 }
 function react(pose){
   forced=true;face.dataset.pose=pose;clearTimeout(poseTimer);
   poseTimer=setTimeout(()=>{forced=false;face.dataset.pose=complete&&index===7?'heart':poses[index]},2300);
 }
 face.onclick=()=>{
   const now=performance.now();taps=now-last<900?taps+1:1;last=now;
   if(taps>=3){taps=0;react('heart');say('들켰다! 올해도 우주네랑 함께해 ♥')}
   else if(!speech.hidden)speech.hidden=true;
   else say(complete&&index===7?'확인 완료! 함께 즐겨 보자.':hints[index]);
 };
 let lastPick=-1;
 $('.speech button').onclick=()=>{
   lastPick=(lastPick+1+Math.floor(Math.random()*(fortunes.length-1)))%fortunes.length;
   say(fortunes[lastPick]);react('thumb');
 };
 const sections=all('main>section');
 const controls=all('.wrap :is(button,a,summary,select,label,input)').map(el=>({el,section:el.closest('section')}));
 function position(){
   let next=0;
   sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.34)next=i});
   if(innerHeight+scrollY>=root.scrollHeight-4)next=7;
   if(!pet.hidden&&speech.hidden){
     const normal=innerWidth<=760?60:78;
     const r=pet.getBoundingClientRect(), candidates=[normal,normal+92,normal+182,normal+268];
     const avoid=controls.filter(o=>o.section===sections[next]||o.section===sections[next+1]).map(o=>o.el.getBoundingClientRect()).filter(b=>b.right>r.left-3&&b.left<r.right&&b.height>0);
     const slot=candidates.find(v=>innerHeight-v-r.height>100&&!avoid.some(b=>b.top<innerHeight-v+3&&b.bottom>innerHeight-v-r.height-18));
     pet.style.bottom=(slot||normal)+'px';
     pet.classList.toggle('avoid',!slot);
   }
   if(index!==next){
     index=next;speech.hidden=true;
     if(!forced)face.dataset.pose=complete&&next===7?'heart':poses[next];
   }
 }
 let frame=0;
 const queue=()=>{if(!frame)frame=requestAnimationFrame(()=>{position();frame=0})};
 $('#motion').addEventListener('click',queue);addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);position();
 $('#nickForm').addEventListener('nickcopied',()=>react('thumb'));
 $('#acceptForm').addEventListener('submit',()=>{
    if($('#done').hidden)return;
    complete=true;react('heart');pet.classList.add('cheer');
    setTimeout(()=>pet.classList.remove('cheer'),1400);
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')speech.hidden=true});
 const kitten=put($('#care .head'),'button','lostCat','<i></i>');
 kitten.setAttribute('aria-label','숨어 있는 흰 고양이 찾기');
 kitten.onclick=()=>{
   kitten.classList.add('found');
   const tag=put(kitten,'span','','찾았다냥! ♥');
   setTimeout(()=>{tag.remove();kitten.classList.remove('found')},2300);
 };
 // 사용자 이름과 선택한 게임만 캔버스에 그린다.
 const open=put($('.side .box'),'button','ticket','<b>✦</b> 2027 기념 카드 만들기 <span>›</span>');
 const after=put($('#done'),'button','again','나만의 기념 카드 만들기');
 const modal=put(document.body,'dialog','studio',`
  <div class="studioHead"><h2 id="cardTitle">우주네 기념 카드</h2><button class="dismiss" aria-label="닫기">×</button></div>
  <div class="studioBody"><img class="proof" alt="기념 카드 미리보기">
  <div class="options"><label>카드에 표시할 닉네임<input class="alias" maxlength="12" autocomplete="off" placeholder="닉네임 입력"></label>
  <fieldset><legend>주로 하는 게임</legend><div class="choices"><button>롤</button><button>메이플</button><button>둘 다</button></div></fieldset>
  <p>생년과 성별은 카드에 들어가지 않아요. 이 카드는 가입 인증용으로 쓸 수 없어요.</p>
  <a class="saveCard" download="wooju-2027.png">PNG 저장하기 ↓</a>
  <small role="status"></small></div></div>`);
 modal.setAttribute('aria-labelledby','cardTitle');modal.setAttribute('data-lenis-prevent','');
 const alias=$('.alias'),proof=$('.proof'),save=$('.saveCard'),info=$('.studio small');
 const games=['리그 오브 레전드','메이플스토리','롤  &  메이플스토리'];
 const scenes=['assets/2027/bg-lol-s.webp','assets/2027/bg-maple-s.webp','assets/2027/lake.webp'];
 const people=['assets/2027/mascot-lol.webp','assets/2027/mascot-maple.webp'];
 const accent=['#82fff1','#ffdd8e','#d5c2ff'];
 const cache=new Map();
 async function load(src){
   if(location.protocol==='file:'&&!src.startsWith('data:')){
     if(!window.woojuCardFiles){
       window.localCardReady??=new Promise((ok,fail)=>{
         const script=document.createElement('script');
         script.src='offline-cards.js';script.onload=ok;script.onerror=fail;document.head.append(script);
       });
       await window.localCardReady;
     }
     src=window.woojuCardFiles[src.split('/').pop()];
   }
   if(!cache.has(src)){
     const im=new Image();im.src=src;cache.set(src,im.decode().then(()=>im));
   }return cache.get(src);
 }
 let mode=2,version=0;
 function choose(n){
   mode=n;all('.choices button').forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));render();
 }
 function draw(bg,actors,logo,name,type){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=1080;
   const c=canvas.getContext('2d'),ice=accent[type];
   const rect=(x,y,w,h,r,fill,stroke,line=2)=>{
     c.beginPath();c.roundRect(x,y,w,h,r);
     if(fill){c.fillStyle=fill;c.fill()}
     if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
   };
   function write(t,y,size,color,weight=800,max=940){
     c.font=weight+' '+size+'px Wanted, sans-serif';
     while(c.measureText(t).width>max&&size>22)c.font=weight+' '+(--size)+'px Wanted, sans-serif';
     c.textAlign='center';c.fillStyle=color;c.fillText(t,540,y,max);
   }
   function star(x,y,r){
     c.fillStyle='#fff0b5';c.beginPath();
     for(let j=0;j<8;j++){let a=j*Math.PI/4,d=j%2?r*.25:r;c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))}c.fill();
   }
   c.fillStyle='#0a1332';c.fillRect(0,0,1080,1080);
   const w=bg.width/bg.height*850;
   c.drawImage(bg,(1080-w)*(type===0?.12:type===1?.78:.5),0,w,850);
   const shade=c.createLinearGradient(0,0,0,1080);
   shade.addColorStop(0,'#050c2ce0');shade.addColorStop(.38,'#121c4610');shade.addColorStop(.58,'#15245466');shade.addColorStop(.82,'#091331');shade.addColorStop(1,'#131f4d');
   c.fillStyle=shade;c.fillRect(0,0,1080,1080);
   c.drawImage(logo,416,65,248,100);
   write('2 0 2 7    ✦    W I N T E R   F E S T I V A L',209,26,'#fff6d5',700);
   c.shadowColor='#050e53ae';c.shadowBlur=25;
   actors.forEach((im,i)=>{
     const width=type===2?517:635;
     const h=width*im.height/im.width;
     c.drawImage(im,type===2?42+i*479:222,758-h,width,h);
   });c.shadowBlur=0;
   rect(74,742,932,258,56,'#0b1747ee',ice,3);
   rect(310,703,460,80,40,ice);
   write(games[type],757,36,'#132249',800,410);
   write(name,905,102,'white',800,796);
   write('W O O J U    •    기 념 카 드',963,25,ice,700);
   rect(23,23,1034,1034,65,null,'#ffdf9e',5);
   rect(37,37,1006,1006,55,null,'#ffedc49c',2);
   for(const x of [72,1008])for(const y of [76,1004])star(x,y,27);
   for(const [x,y,r] of [[138,322,22],[871,248,12],[946,435,29],[109,602,13]])star(x,y,r);
   return canvas.toDataURL('image/png');
 }
 async function render(){
   const id=++version,n=mode,name=alias.value.trim();
   save.removeAttribute('href');save.setAttribute('aria-disabled','true');info.textContent='카드를 그리는 중이에요.';
   try{
     const [bg,actors,logo]=await Promise.all([load(scenes[n]),Promise.all((n===2?people:[people[n]]).map(load)),load($('.brand img').src),document.fonts.ready]);
     if(id!==version||!modal.open)return;
     proof.src=draw(bg,actors,logo,name||'닉네임',n);
     if(name){save.href=proof.src;save.removeAttribute('aria-disabled')}
     info.textContent=name?'저장이 안 되면 그림을 길게 눌러 저장하세요.':'닉네임을 입력하면 저장할 수 있어요.';
   }catch{info.textContent='카드를 불러오지 못했어요. 단일 HTML이나 배포 주소에서 다시 열어 주세요.'}
 }
 all('.choices button').forEach((b,i)=>b.onclick=()=>choose(i));
 alias.oninput=render;
 $('.dismiss').onclick=()=>modal.close();
 modal.onclose=()=>{version++;save.removeAttribute('href');proof.removeAttribute('src')};
 open.onclick=after.onclick=()=>{
   alias.value=$('#nick').value.trim()||alias.value;
   modal.showModal();modal.scrollTop=0;choose(mode);
 };
})();
