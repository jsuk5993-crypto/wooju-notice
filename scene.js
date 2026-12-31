/* 우주네 공지 2027: 살아 움직이는 첫 화면 배경 (WebGL)
   배경 그림(bg-*.webp)과 움직임 지도(map-*.webp: 빨강=깊이, 초록=흔들림, 파랑=빛/구름)를 겹쳐 그려요.
   WebGL을 못 쓰는 기기에서는 원래 그림이 그대로 보여요. */
window.WoojuScene=(()=>{
const VS='attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 p;
uniform sampler2D tA,mA,tB,mB;uniform vec4 fA,fB;uniform vec2 cA,cB,uP;uniform float uX,uK,uT,uR;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(q);q=q*2.03+7.1;a*=.5;}return s;}
vec2 full(vec2 u,vec2 c){return vec2(c.x+u.x*c.y,u.y);}
vec2 par(sampler2D m,vec2 u,vec2 c,vec2 amt){vec2 o=amt*(texture2D(m,full(u,c)).r-.3);return amt*(texture2D(m,full(u+o,c)).r-.3);}
vec3 lol(){
  vec2 u=fA.zw+p*fA.xy,F=full(u,cA);vec2 k=vec2(1./cA.y,1.);
  vec2 o=par(mA,u,cA,uP*vec2(-.020,-.011)*k);vec3 m=texture2D(mA,full(u+o,cA)).rgb;
  o.x+=m.g*k.x*(.0042*sin(uT*1.6+F.y*34.)+.0018*sin(uT*2.7+F.y*71.));
  float wet=smoothstep(.70,.78,F.y)*smoothstep(.42,.30,F.x);
  o.x+=wet*k.x*.0016*sin(F.y*260.+uT*1.9);
  vec3 c=texture2D(tA,u+o).rgb;F=full(u+o,cA);float g=texture2D(mA,F).b;
  float beat=.5+.5*sin(uT*1.15);vec2 q=(F-vec2(.2275,.335))*vec2(1.777,1.);
  float v=fbm(vec2(F.x*26.,F.y*13.+uT*.32));
  c+=g*vec3(.04,.62,.48)*(.10+.20*beat+.55*smoothstep(.48,.78,v));
  c+=vec3(.0,.36,.30)*(exp(-dot(q,q)*9.)*(.10+.16*beat)+exp(-dot(q,q)*46.)*.16*beat);
  c+=vec3(.0,.30,.25)*wet*exp(-pow((F.x-.2275)*13.,2.))*(.10+.18*beat);
  float ring=smoothstep(.07,.24,c.r-c.b)*smoothstep(.40,.34,length(q*vec2(1.,.92)));
  c+=ring*vec3(1.,.78,.40)*pow(max(0.,cos(atan(q.y,q.x)-uT*.75)),20.)*.5;
  float win=smoothstep(.14,.34,c.r-c.b)*step(.80,F.x)*step(F.y,.46);
  c*=1.+win*(.75*n(vec2(floor(F.x*190.)*3.1,uT*1.7+floor(F.y*110.)))-.2);
  float dp=m.r,f=fbm(vec2(F.x*2.6-uT*.030,F.y*8.+uT*.014)),f2=fbm(vec2(F.x*4.5+uT*.022,F.y*11.));
  c=mix(c,vec3(.13,.27,.45),exp(-pow((F.y-.61)/.085,2.))*f*.75*(1.-dp));
  c=mix(c,vec3(.07,.30,.34),smoothstep(.70,1.,F.y)*f2*f2*.55*smoothstep(.75,.2,F.x));
  c+=vec3(.10,.17,.32)*smoothstep(.5,.85,fbm(vec2(F.x*2.2+uT*.012,F.y*3.4)))*smoothstep(.5,0.,F.y)*.30;
  return c;
}
vec3 maple(){
  vec2 u=fB.zw+p*fB.xy,F=full(u,cB);vec2 k=vec2(1./cB.y,1.);
  vec2 o=par(mB,u,cB,uP*vec2(-.017,-.008)*k);vec3 m=texture2D(mB,full(u+o,cB)).rgb;
  float gust=.55+.45*sin(uT*.45+F.x*3.);
  o+=m.g*k*gust*vec2(.0034*sin(uT*1.5+F.x*17.+F.y*11.)+.0012*sin(uT*3.3+F.x*61.+F.y*37.),.0022*cos(uT*1.25+F.x*23.)+.0010*sin(uT*2.9+F.y*70.));
  o.x+=m.b*k.x*.0075*sin(uT*.16);
  vec3 c=texture2D(tB,u+o).rgb;
  vec2 q=(F-vec2(.30,-.22))*vec2(1.777,1.);float a=atan(q.x,q.y),l=length(q);
  float ray=smoothstep(.45,.95,n(vec2(a*9.+uT*.05,uT*.07)))*.6+smoothstep(.5,1.,n(vec2(a*21.-uT*.06,3.)))*.4;
  c+=vec3(1.,.95,.74)*ray*smoothstep(1.35,.1,l)*.20*(1.-m.r*.5);
  c+=vec3(1.,.86,.5)*smoothstep(.55,.9,n(F*vec2(34.,19.)+vec2(uT*.35,uT*.2)))*m.g*.10;
  return c;
}
void main(){
  float e=(uX+uK-2.*uK*p.y-p.x)*uR;vec3 c=e>0.?lol():maple();
  float d=abs(e);c+=(e>0.?vec3(.25,.95,.85):vec3(1.,.72,.25))*(exp(-d*26.)*.75+exp(-d*7.)*.22);
  c*=1.-.30*pow(length((p-.5)*vec2(1.,.9)),2.6)*(e>0.?1.9:.5);
  gl_FragColor=vec4(c,1.);}`;
return (stage,canvas,A,B)=>{
  let gl,prog,U={},tex=[],W=1,H=1,q=1,ready=false,crop=[[0,1],[0,1]],size=[[1,1],[1,1]],slow=0;
  const small=()=>stage.clientWidth<=860;
  const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const put=(i,img)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]=tex[i]||gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
    for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
  const cut=i=>/-m\.webp/.test(i.currentSrc)?(i===A?[0,.445]:[.575,.425]):[0,1];
  const paint=async()=>{
    await Promise.all([A,B].map(i=>i.complete?0:new Promise((ok,no)=>{i.addEventListener('load',ok,{once:true});i.addEventListener('error',no,{once:true})})));
    [A,B].forEach((im,j)=>{put(j*2,im);crop[j]=cut(im);size[j]=[im.naturalWidth,im.naturalHeight]});
  };
  // 그림을 화면에 꽉 채우는 비율. 위치 값은 styles.css 의 object-position 과 같게 맞춰요.
  const fit=j=>{const ia=size[j][0]/size[j][1],ca=W/H,z=1.045,p=small()?[[.73,.4],[.56,1]][j]:[[0,.55],[1,1]][j];
    const sx=(ca>ia?1:ca/ia)/z,sy=(ca>ia?ia/ca:1)/z;return[sx,sy,Math.min(1-sx-.012,Math.max(.012,(1-sx)*p[0])),Math.min(1-sy-.006,Math.max(.006,(1-sy)*p[1]))]};
  const api={ok:false,resize(){
      if(!ready)return;W=stage.clientWidth;H=stage.clientHeight;const d=Math.min(devicePixelRatio||1,small()?1.5:1.6,2200/W)*q;canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform4fv(U.fA,fit(0));gl.uniform4fv(U.fB,fit(1));gl.uniform2fv(U.cA,crop[0]);gl.uniform2fv(U.cB,crop[1]);gl.uniform1f(U.uR,W/H)},
    draw(t,x,k,px,py,dt){
      if(!ready)return;gl.uniform1f(U.uT,t);gl.uniform1f(U.uX,x/100);gl.uniform1f(U.uK,k/100);gl.uniform2f(U.uP,px,py);gl.drawArrays(gl.TRIANGLES,0,3);
      if(dt>48&&q>.55){if(++slow>24){slow=0;q*=.75;api.resize()}}else slow=Math.max(0,slow-1)}};
  (async()=>{
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});if(!gl)return;
    prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const k of['tA','mA','tB','mB','fA','fB','cA','cB','uP','uX','uK','uT','uR'])U[k]=gl.getUniformLocation(prog,k);['tA','mA','tB','mB'].forEach((k,i)=>gl.uniform1i(U[k],i));
    const maps=await Promise.all([load('assets/2027/map-lol.webp'),load('assets/2027/map-maple.webp')]);put(1,maps[0]);put(3,maps[1]);await paint();
    ready=api.ok=true;api.resize();api.onready&&api.onready();stage.classList.add('gl');
    [A,B].forEach(i=>i.addEventListener('load',()=>paint().then(api.resize).catch(()=>{})));
    canvas.addEventListener('webglcontextlost',()=>{ready=api.ok=false;stage.classList.remove('gl')});
  })().catch(e=>{console.warn('배경 움직임을 켜지 못해 그림으로 보여요:',e.message||e)});
  return api;
};
})();
