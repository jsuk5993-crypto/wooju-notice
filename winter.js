/* Winter sky and snow-covered signage */
(() => {
 const root=document.documentElement;
 const scene=document.createElement('div');
 scene.className='valley';
 scene.setAttribute('aria-hidden','true');
 scene.innerHTML='<i></i><canvas></canvas>';
 document.body.prepend(scene);
 const cap = '<svg class="snowcap" aria-hidden="true" viewBox="0 0 380 32" preserveAspectRatio="none"><path fill="#a8c0fa" d="M1 26Q6 8 29 10Q40 3 68 10Q90 6 110 10Q140 5 179 10Q197 1 220 8Q246 5 260 11Q274 6 302 8Q312 3 330 9Q376 5 379 28Q373 32 366 23Q362 19 350 20Q346 27 340 21Q319 14 295 18Q270 22 255 17Q232 23 194 18Q180 27 165 18Q126 23 111 18Q97 20 71 18Q54 23 39 18Q24 18 21 26Q18 33 13 26Q4 32 1 26"/></svg>';
 document.querySelectorAll('.box,.steps,.rules article,.talk,.accept,.key>div,.faq>div').forEach((el,i)=>{
  el.insertAdjacentHTML('afterbegin',cap);
  const svg=el.querySelector('.snowcap');
  const white=svg.firstChild.cloneNode();
  white.setAttribute('transform','translate(0 -4)');
  white.setAttribute('fill','#fbfdff');
  svg.append(white);
  if(i%2)svg.style.transform='scaleX(-1)';
 });
 const friend=`<svg class="frosty" viewBox="0 0 126 130" aria-hidden="true">
 <defs><radialGradient id="powder" cx=".38" cy=".25" r=".7"><stop stop-color="white"/><stop offset=".72" stop-color="#eff7ff"/><stop offset="1" stop-color="#b5caff"/></radialGradient></defs>
 <g stroke="#364685" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
 <path d="M40 96 12 76 10 65M13 76 4 75M94 95 115 70 114 60M115 70 123 66" stroke="#956086" fill="none" stroke-width="5"/>
 <path d="M26 122Q15 74 65 72Q108 73 102 122Q71 129 26 122Z" fill="url(#powder)"/>
 <path d="M69 83Q84 106 78 119L95 116 84 77" fill="#6679dd"/>
 <path d="M32 73Q65 84 95 69Q103 75 99 85Q61 99 30 88Q25 83 32 73Z" fill="#6679dd"/>
 <path d="M42 79V87M58 82V89M75 81V88M89 77V84" stroke="#cde9ff" stroke-width="7"/>
 <g class="nod"><ellipse cx="64" cy="53" rx="37" ry="29" fill="url(#powder)"/>
 <path d="M30 43Q34 9 75 9Q102 9 106 20L89 37Z" fill="#7276d2"/>
 <circle cx="106" cy="17" r="11" fill="url(#powder)"/>
 <path d="M26 38Q55 19 97 31Q105 35 97 45Q65 35 30 51Q22 51 26 38Z" fill="#a7cafa"/>
 <g fill="#263568" stroke="none"><circle cx="49" cy="58" r="3.5"/><circle cx="77" cy="55" r="3.5"/><ellipse cx="40" cy="66" rx="6" ry="4" fill="#ffb7d3"/><ellipse cx="86" cy="62" rx="6" ry="4" fill="#ffb7d3"/></g>
 <path d="M58 64Q64 71 70 62" fill="none"/></g>
 <circle cx="60" cy="103" r="2"/><circle cx="60" cy="115" r="2"/></g></svg>`;
 document.querySelector('.care .box:first-child').insertAdjacentHTML('afterbegin',friend);
 const cv=scene.querySelector('canvas'),ctx=cv.getContext('2d');
 cv.className="weather";document.body.prepend(cv);
 let w,h,snow,raf,t=0,last=0;
 function resize(){
  w=innerWidth;h=innerHeight;
  const d=Math.min(1.5,devicePixelRatio||1);
  cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0);
  snow=Array.from({length:Math.min(135,Math.round(w/10)+32)},(_,i)=>({
    x:Math.random(),y:Math.random(),z:.25+Math.random()*.75,p:i*4.13,flake:i%10===0
  }));
 }
 function draw(now){
  raf=requestAnimationFrame(draw);
  if(now-last<32)return;
  t+=Math.min(.08,(now-last)/1000);last=now;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle=ctx.strokeStyle='#e5f6ff';
  for(const f of snow){
   const y=(f.y*(h+50)+t*(11+54*f.z*f.z))%(h+50)-25;
   const x=f.x*w+Math.sin(t*.63+f.p)*28*f.z+Math.sin(t*.25)*42;
   ctx.globalAlpha=(.38+.21*Math.sin(t*1.6+f.p))*f.z;
   if(!f.flake){ctx.beginPath();ctx.arc(x,y,3*f.z*f.z,0,Math.PI*2);ctx.fill();continue}
   ctx.save();ctx.translate(x,y);ctx.scale(f.z,f.z);ctx.rotate(t*.5+f.p);ctx.lineWidth=1.65;
   ctx.beginPath();
   for(let j=0;j<6;j++){
     ctx.rotate(Math.PI/3);ctx.moveTo(0,0);ctx.lineTo(0,14);
     ctx.moveTo(-4,11);ctx.lineTo(0,7);ctx.lineTo(4,11);
   }
   ctx.stroke();ctx.restore();
  }
 }
 function sync(){
  cancelAnimationFrame(raf);
  if(!document.hidden&&!root.classList.contains('still'))raf=requestAnimationFrame(draw);
  else ctx.clearRect(0,0,w,h);
 }
 resize();sync();
 addEventListener('resize',resize);
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(document.getElementById('motion'),{childList:true});
})();
/* 그림을 누른 지점에서 별이 퍼짐 */
{
 const card=document.querySelector('.key>div');
 card.addEventListener('click',e=>{
  if(document.documentElement.classList.contains('still'))return;
  card.querySelector('.wish')?.remove();
  const layer=document.createElement('div'),r=card.getBoundingClientRect();
  layer.className='wish';layer.setAttribute('aria-hidden','true');
  for(let i=0;i<22;i++){
   const star=document.createElement('b'),angle=i*2.4,d=40+i%6*22;
   star.textContent='✦';
   star.style.cssText='left:'+(e.clientX-r.left-9)+'px;top:'+(e.clientY-r.top-11)+'px;--x:'+Math.cos(angle)*d+'px;--y:'+(Math.sin(angle)*d-32)+'px';
   layer.append(star);
  }
  card.append(layer);setTimeout(()=>layer.remove(),1250);
 });
}

