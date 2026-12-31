/* 화면 점 (sx,sy: -1~1)이 밤(0)인지 아침(1)인지. 셰이더의 dayAt과 같은 식이라 글자색을 맞출 때 써요 */
window.woojuDay=(sx,sy,t,col)=>{const a=col?sy+sx*.22-sx*sx*.16:sx-sy*.2-sy*sy*.13,k=.62,e=1.36+k-t*2*(1.36+k);return Math.min(1,Math.max(0,(a-e+k)/(2*k)))};

/* 우주네 유리 글자
   획을 직접 그려 높이를 만들고, 빛이 유리를 지나 바닥에 맺히는 무늬(코스틱)를 파장별로 계산해요.
   t=0 밤(롤, 깎은 수정)  t=1 아침(메이플, 이슬 같은 젤리) */
window.WoojuGlass=(cv,opt)=>{
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
if(!gl)return null;
const flt=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
if(!flt)return null;

/* ───── 글자 획 (한 글자 = 1em, y는 아래로) ───── */
const SW=.225;
const GLYPH=[
  {ring:[.5,.275,.196],p:[[[-.01,.76],[1.01,.76]],[[.5,.76],[.5,1.16]]]},
  {p:[[[.09,.085],[.91,.085]],[[.5,.10],[.12,.515]],[[.5,.10],[.88,.515]],[[-.01,.76],[1.01,.76]],[[.5,.76],[.5,1.16]]]},
  {p:[[[.09,.0],[.09,.87],[.45,.87]],[[.32,.44],[.64,.44]],[[.64,-.01],[.64,1.11]],[[1.0,-.03],[1.0,1.16]]]}
];
const M=.42;                                  // 글자 둘레 여백
const cell=(i,col)=>col?[i==2?-.045:0,i*1.3]:[i*1.15,0];
const blockOf=col=>col?[1,3.78]:[3.42,1.18];

const smoothLine=P=>{for(let n=0;n<3;n++){const o=[P[0]];for(let i=0;i<P.length-1;i++){const [a,b]=[P[i],P[i+1]];if(i)o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<P.length-2)o.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(P.at(-1));P=o}return P};
const edt=(f,w,h)=>{                          // 정확한 거리 변환
  const n=Math.max(w,h),v=new Int32Array(n),z=new Float32Array(n+1),g=new Float32Array(n);
  const run=(o,s,len)=>{
    for(let q=0;q<len;q++)g[q]=f[o+q*s];
    let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;
    for(let q=1;q<len;q++){let s1;do{const r=v[k];s1=(g[q]-g[r]+q*q-r*r)/(q-r)/2}while(s1<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s1;z[k+1]=1e20}
    for(let q=0,k2=0;q<len;q++){while(z[k2+1]<q)k2++;const r=v[k2];f[o+q*s]=g[r]+(q-r)*(q-r)}
  };
  for(let x=0;x<w;x++)run(x,w,h);for(let y=0;y<h;y++)run(y*w,1,w);
};
const blur=(a,w,h,r,n)=>{
  const b=new Float32Array(a.length),k=1/(2*r+1);
  for(;n--;){
    for(let y=0;y<h;y++){let s=0,o=y*w;for(let i=-r;i<=r;i++)s+=a[o+Math.min(w-1,Math.max(0,i))];for(let x=0;x<w;x++){b[o+x]=s*k;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
    for(let x=0;x<w;x++){let s=0;for(let i=-r;i<=r;i++)s+=b[x+w*Math.min(h-1,Math.max(0,i))];for(let y=0;y<h;y++){a[x+w*y]=s*k;s+=b[x+w*Math.min(h-1,y+r+1)]-b[x+w*Math.max(0,y-r)]}}
  }
};
const buildField=col=>{
  const [bw,bh]=blockOf(col),fw=bw+2*M,fh=bh+2*M,ppe=col?230:250,w=Math.round(fw*ppe),h=Math.round(fh*ppe);
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
  const sdf=round=>{
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=SW;g.miterLimit=6;
    g.lineJoin=round?'round':'miter';g.lineCap=round?'round':'butt';
    GLYPH.forEach((G,i)=>{
      const [cx,cy]=cell(i,col);g.setTransform(ppe,0,0,ppe,(M+cx)*ppe,(M+cy)*ppe);
      if(G.ring){const [x,y,r]=G.ring;g.beginPath();
        if(round)g.arc(x,y,r,0,7);else for(let k=0;k<=8;k++){const a=(k+.5)*Math.PI/4,R=r*1.07;g[k?'lineTo':'moveTo'](x+Math.cos(a)*R,y+Math.sin(a)*R)}
        if(!round)g.closePath();g.stroke()}
      for(let P of G.p){if(round&&G.soft)P=smoothLine(P);g.beginPath();P.forEach(([x,y],k)=>{
        if(round&&(k===0||k===P.length-1)){const q=P[k?k-1:1],d=Math.hypot(x-q[0],y-q[1]);x+=(q[0]-x)/d*SW*.36;y+=(q[1]-y)/d*SW*.36}
        g[k?'lineTo':'moveTo'](x,y)});g.stroke()}
    });
    const px=g.getImageData(0,0,w,h).data,n=w*h,a=new Float32Array(n),b=new Float32Array(n);
    for(let i=0;i<n;i++){const v=px[i*4]/255;a[i]=v===1?0:v===0?1e20:Math.max(0,.5-v)**2;b[i]=v===1?1e20:v===0?0:Math.max(0,v-.5)**2}
    edt(a,w,h);edt(b,w,h);
    for(let i=0;i<n;i++)a[i]=(Math.sqrt(b[i])-Math.sqrt(a[i]))/ppe;    // 안쪽이 +
    return a;
  };
  const A=sdf(false),B=sdf(true),n=w*h,hA=new Float32Array(n),hB=new Float32Array(n),R=SW/2;
  for(let i=0;i<n;i++){
    const d=Math.max(0,A[i]);hA[i]=Math.min(d,.034)*1.25+Math.max(0,Math.min(d-.034,.034))*.55;
    const e=Math.min(1,Math.max(0,B[i])/R);hB[i]=R*1.18*Math.sqrt(1-(1-e)*(1-e));
  }
  blur(hA,w,h,1,2);blur(hB,w,h,2,3);blur(B,w,h,1,1);
  const o=new Float32Array(n*4);for(let i=0;i<n;i++){o[i*4]=A[i];o[i*4+1]=B[i];o[i*4+2]=hA[i];o[i*4+3]=hB[i]}
  return {o,w,h,fw,fh,bw,bh};
};

/* ───── 셰이더 ───── */
const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D uF;uniform vec2 uFs,uTx;      // 글자 높이, 크기(em), 텍셀(em)
uniform vec4 uView;                             // 화면에 보이는 바닥 영역: 가운데 xy, 반 크기 zw
uniform float uT,uTime,uGap,uLod;uniform int uCol;uniform sampler2D uA0,uA1;
float dayAt(vec2 g){
  vec2 s=(g-uView.xy)/uView.zw;                 // 행성의 밤낮 경계처럼 살짝 휘어요
  float a=uCol==1?s.y+s.x*.22-s.x*s.x*.16:s.x-s.y*.20-s.y*s.y*.13,k=.62,e=mix(1.36+k,-1.36-k,uT);
  return clamp((a-e+k)/(2.*k),0.,1.);
}
vec2 fuv(vec2 p){return p/uFs+.5;}
float form(float d){return smoothstep(.3,.7,d);}
vec2 field(vec2 p,float m,float l){vec4 f=textureLod(uF,fuv(p),l);return vec2(mix(f.x,f.y,m),mix(f.z,f.w,m));}
vec2 slope(vec2 p,float m,float l){
  vec2 t=uTx*(1.+l);
  vec4 a=textureLod(uF,fuv(p+vec2(t.x,0)),l),b=textureLod(uF,fuv(p-vec2(t.x,0)),l),c=textureLod(uF,fuv(p+vec2(0,t.y)),l),d=textureLod(uF,fuv(p-vec2(0,t.y)),l);
  return vec2(mix(a.z-b.z,a.w-b.w,m),mix(c.z-d.z,c.w-d.w,m))/(2.*t);
}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 inner(vec2 q,float d){                      // 글자 안에 비치는 그림 (글자마다 다른 장면)
  vec2 b=uFs-.84,r=q+b*.5;float i=clamp(floor(((uCol==1?r.y+.02:r.x+.075))/(uCol==1?1.3:1.15)),0.,2.);
  r-=uCol==1?vec2(0,i*1.3):vec2(i*1.15,0);
  vec2 u=1.-abs(1.-abs(vec2((r.x+.13)/1.26,(r.y+.12)/1.42)));u=clamp(u,.004,.996);u.x=(u.x+i)/3.;   // 칸을 벗어나면 거울처럼
  float w=smoothstep(.3,.7,d);
  return mix(lin(textureLod(uA0,u,uLod).rgb),lin(textureLod(uA1,u,uLod).rgb),w);
}
vec2 h22(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
/* 수정 밑면: 삼각형 조각마다 기울기가 달라요 */
vec2 shard(vec2 p){
  p*=5.2;vec2 s=vec2(p.x-p.y*.577,p.y*1.1547),i=floor(s),f=fract(s);float up=step(1.,f.x+f.y);
  return h22(i*2.+up+7.)-.5;
}
/* 유리 통과: 위치 p에서 dir로 들어간 빛이 바닥에 닿는 곳 */
vec2 trace(vec2 p,vec3 dir,float ior,float m,vec2 hs,vec2 sl,float soft,out float tir){
  tir=0.;if(hs.x<=0.)return p+dir.xy/-dir.z*uGap;
  vec3 n=normalize(vec3(-sl,1.)),d=refract(dir,n,1./ior);
  vec2 q=p+d.xy/-d.z*hs.y*1.6;
  vec2 cut=soft>.5?vec2(sin(p.x*8.+1.7*sin(p.y*6.)),sin(p.y*9.+1.9*sin(p.x*5.+1.)))*.26:shard(p)*.42;
  vec2 lens=mix(cut,sl*.42,m)*smoothstep(0.,.045,hs.y);
  vec3 n2=normalize(vec3(lens,1.)),e=refract(d,n2,ior);
  if(dot(e,e)<.5){tir=1.;e=normalize(vec3(d.xy,-abs(d.z)));}
  e.z=min(e.z,-.18);
  return q+e.xy/-e.z*uGap;
}
vec3 spec(float x){                              // 파장 → 색 (합이 흰색에 가깝게)
  return vec3(smoothstep(.45,.95,x)+.32*smoothstep(.2,.0,x),smoothstep(.12,.5,x)*smoothstep(.92,.55,x),smoothstep(.62,.12,x));
}
`;
const N_VIEW=opt.low?5:8,N_CAU=opt.low?5:9;
const VS_C=COMMON+`
layout(location=0) in vec2 aP;uniform vec3 uL;uniform float uIor,uNeg;
out vec2 vP;out vec2 vG;out vec3 vK;
void main(){
  vec2 p=aP*uFs*.5;float d=dayAt(p),m=form(d);vec2 hs=field(p,m,2.5),sl=slope(p,m,2.5);float tir;
  vec2 g=uNeg>.5?p+uL.xy/-uL.z*uGap:trace(p,uL,uIor,m,hs,sl,1.,tir);vP=p;vG=g;
  vK=mix(vec3(1),inner(p,d)*2.1+.12,uNeg>.5?0.:smoothstep(0.,.05,hs.y)*.62);
  gl_Position=vec4((g-uView.xy)/uView.zw/1.15,0,1);
}`;
const FS_C=`#version 300 es
precision highp float;in vec2 vP;in vec2 vG;in vec3 vK;uniform vec3 uW;uniform float uNeg;out vec4 o;
void main(){
  vec2 a=dFdx(vP),b=dFdy(vP),c=dFdx(vG),d=dFdy(vG);
  float r=abs(a.x*b.y-a.y*b.x)/max(abs(c.x*d.y-c.y*d.x),1e-9);
  o=vec4(uW*vK*(uNeg>.5?-1.:min(r,26.)),1);
}`;
const VS_F=`#version 300 es
layout(location=0) in vec2 aP;out vec2 vS;void main(){vS=vec2(aP.x,-aP.y);gl_Position=vec4(aP,0,1);}`;
const FS_F=COMMON+`
in vec2 vS;out vec4 o;
uniform sampler2D uC;uniform vec3 uL,uDay[5];uniform vec2 uTilt,uRes;uniform float uIn,uLight,uBeam,uY;
vec3 floorCol(float d){
  vec3 c=mix(uDay[0],uDay[1],smoothstep(0.,.42,d));c=mix(c,uDay[2],smoothstep(.3,.58,d));c=mix(c,uDay[3],smoothstep(.5,.76,d));return mix(c,uDay[4],smoothstep(.66,1.,d));
}
vec3 irr(vec2 g){
  vec2 u=(g-uView.xy)/uView.zw/1.15*.5+.5,e=1.2/vec2(textureSize(uC,0));
  vec3 c=textureLod(uC,u,0.).rgb*.4+.15*(textureLod(uC,u+e*vec2(.9,.4),0.).rgb+textureLod(uC,u-e*vec2(.9,.4),0.).rgb+textureLod(uC,u+e*vec2(-.4,.9),0.).rgb+textureLod(uC,u-e*vec2(-.4,.9),0.).rgb);
  return c;
}
vec3 soft(vec2 g){                               // 반그림자: 넓게 번진 빛
  vec2 u=(g-uView.xy)/uView.zw/1.15*.5+.5,e=vec2(.030)/uView.zw/2.3;vec3 w=vec3(0);
  float l=log2(max(1.,.022/uView.w/2.3*float(textureSize(uC,0).y)));
  for(int i=0;i<9;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.95;w+=textureLod(uC,u+e*r*vec2(cos(a),sin(a)),l).rgb;}
  return w/9.;
}
/* 바닥 한 점의 색. 유리 밑에는 그림이 깔려 있어요 */
vec3 ground(vec2 g,float d,vec3 L,float inside){
  vec3 f=floorCol(d);
  float gain=mix(1.25,.62,d);vec3 k=L-1.;
  vec3 c=f*(1.+min(k,0.)*mix(.55,.34,d))+max(k,0.)*gain*mix(vec3(.10,.17,.24),vec3(.34,.33,.31),d);
  if(inside>0.){
    vec3 a=inner(g,d);
    a=a*(.5+.62*min(L,3.2))+max(L-1.5,0.)*.05;
    c=mix(c,a,inside);
  }
  return c;
}
vec3 env(vec3 r,float d){                        // 유리에 비치는 하늘
  vec2 c=r.xy/(max(r.z,0.)+.42);float z=r.z;
  vec3 night=mix(vec3(.012,.03,.07),vec3(.05,.12,.22),smoothstep(-.2,1.,z)),day=mix(vec3(.62,.70,.80),vec3(.72,.86,1.),smoothstep(0.,1.,z));
  vec3 e=mix(night,day,d);
  vec2 s=-uL.xy/-uL.z;                            // 해와 달이 있는 쪽의 큰 조명
  float b1=smoothstep(.62,.40,abs(dot(c-s*1.15,normalize(s+1e-4))))*smoothstep(1.5,.9,abs(dot(c,normalize(vec2(-s.y,s.x)+1e-4))));
  float b2=smoothstep(.10,.03,abs(dot(c+s*.9,normalize(vec2(.8,.6)))))*smoothstep(1.6,.6,length(c+s*.9));
  e+=mix(vec3(.85,1.15,1.35),vec3(1.5,1.4,1.25),d)*b1*1.5+mix(vec3(.5,.9,1.),vec3(1.3,1.15,1.05),d)*b2*1.1;
  float ph=dot(c,vec2(.55,.35))*1.7+uTime*.05;    // 천천히 흐르는 오로라
  e+=(.5+.5*cos(6.283*(ph+vec3(0.,.33,.67))))*smoothstep(1.7,.2,length(c-vec2(sin(uTime*.11),cos(uTime*.09))*.5))*mix(.16,.22,d);
  return e;
}
vec3 film(float ct,float th){                    // 비눗방울처럼 얇은 막의 간섭색
  float s2=(1.-ct*ct)/1.77,opd=2.*1.33*th*sqrt(1.-s2);
  return .5+.5*cos(6.2832*opd/vec3(.63,.53,.45)+3.1416);
}
/* 프리즘을 지나 벽에 드리운 빛줄기. 본문을 읽는 동안 스크롤을 따라 천천히 지나가요 */
vec3 beams(vec3 c,float d){
  if(uBeam<=0.)return c;
  float as=uRes.x/uRes.y;vec2 p=vec2(vS.x*as,vS.y);vec3 sum=vec3(0),pearl=vec3(0);
  for(int i=0;i<4;i++){
    float k=float(i),h=fract(k*.618+.21),side=mod(k,2.)*2.-1.;
    vec2 o=vec2(side*as*mix(.38,.95,h),mod(k*1.35+1.7-uY*(.55+.25*h),5.4)-2.7);
    float a=.62*side+.18*sin(uTime*.05+k*2.1)+uTilt.x*1.6,w=mix(.17,.34,h);
    vec2 dir=vec2(sin(a),cos(a)),q=p-o;float al=dot(q,dir),ac=dot(q,vec2(dir.y,-dir.x))+(al*al)*.16*side+.012*sin(al*5.+uTime*.21+k);
    float w2=w*(1.+al*.32*side),x=ac/w2*.5+.5;
    float win=smoothstep(0.,.22,x)*smoothstep(1.,.78,x)*exp(-al*al*.85);
    float fine=.74+.26*sin(ac*46.+sin(al*3.+uTime*.16)*2.4)*sin(ac*17.-uTime*.09+k);
    float pw=win*fine*mix(.7,1.1,fract(h*7.));sum+=spec(clamp(x,0.,1.))*pw;
    pearl+=pw*mix(mix(vec3(.05,.62,.60),vec3(.16,.40,.95),smoothstep(.15,.55,x)),vec3(.62,.42,.98),smoothstep(.5,.9,x));   // 밤: 청록, 파랑, 연보라
  }
  vec3 n=c+pearl*.040,m=c*(1.+(sum-dot(sum,vec3(.333))*.55)*vec3(.17,.12,.11));
  return mix(c,mix(n,m,smoothstep(.35,.65,d)),uBeam);
}
void main(){
  vec2 g=uView.xy+vS*uView.zw;                    // 화면 점 → 바닥
  if(uIn<=0.){                                    // 글자가 화면 밖이면 하늘만 칠해요
    float d=dayAt(g);vec3 f=pow(beams(floorCol(d),d),vec3(1./2.2));f+=(fract(dot(floor(gl_FragCoord.xy),vec2(.7548776662,.5698402910)))-.5)*(1.6/255.);o=vec4(f,1);return;
  }
  vec3 V=normalize(vec3((g-uView.xy)*.075+uTilt,-1.));
  vec2 p=g-V.xy/-V.z*(uGap+.05);
  float d=dayAt(g),m=form(dayAt(p));vec2 hs=field(p,m,0.);
  float px=2.*uView.w/uRes.y,cov=smoothstep(-px*.7,px*.7,hs.x);
  vec3 L0=irr(g),Ls=soft(g);L0=min(Ls,1.)*mix(.9,1.,d)+mix(.1,0.,d)+max(L0-1.,0.)*.62+max(Ls-1.,0.)*.6;
  vec3 c=beams(ground(g,d,mix(vec3(1),L0,uLight),0.),d);
  if(cov>0.){
    vec2 sl=slope(p,m,0.);vec3 n=normalize(vec3(-sl,1.));
    float ct=max(dot(n,-V),0.),F=.04+.96*pow(1.-ct,5.);
    vec3 acc=vec3(0),wt=vec3(0);float t0=0.;
    for(int i=0;i<${N_VIEW};i++){
      float x=(float(i)+.5)/${N_VIEW}.;vec3 w=spec(x);float ior=mix(1.56,1.42,x)+mix(.10,.0,m)*(1.-x),tir;
      vec2 q=trace(p,V,ior,m,vec2(1.,hs.y),sl,0.,tir);t0+=tir;
      float ins=smoothstep(-.16,.03,field(q,m,0.).x);
      acc+=w*ground(q,dayAt(q),mix(vec3(1),irr(q),uLight),ins);wt+=w;
    }
    vec3 tr=acc/wt;t0/=${N_VIEW}.;
    float thick=hs.y/.11;
    tr*=mix(vec3(1),mix(vec3(.72,.95,.98),vec3(1.,.93,.9),m),clamp(thick,0.,1.)*.5);
    vec3 R=reflect(V,n);R.z=abs(R.z);
    vec3 E=env(R,d);
    float th=.34+.22*sin(p.x*2.1+p.y*1.4+uTime*.13)+.16*sin(p.y*3.7-uTime*.17+p.x)+.25*hs.y/.1;
    vec3 I=film(ct,th);
    vec3 f0=F+I*mix(.10,.085,m)*(1.-F);
    vec3 s=tr*(1.-f0)+E*(f0+.02);
    s=mix(s,E*.55+tr*.45,t0*.65);
    vec3 H=normalize(-uL-V);float sp=pow(max(dot(n,H),0.),mix(900.,420.,m));
    s+=mix(vec3(.9,1.1,1.25),vec3(1.3,1.22,1.1),d)*sp*3.2;
    float rim=smoothstep(.022,.0,hs.x);           // 유리 모서리: 어두운 선과 무지개
    s=mix(s,s*mix(.55,.62,d)+I*mix(vec3(.16,.26,.3),vec3(.30,.25,.27),d),rim*.75);
    c=mix(c,s,cov*uIn);
  }
  c=max(c,0.);c=mix(c,1.-exp(-c*1.0),smoothstep(.75,1.6,max(c.r,max(c.g,c.b))));
  c=pow(c,vec3(1./2.2));
  c+=(fract(dot(floor(gl_FragCoord.xy),vec2(.7548776662,.5698402910)))-.5)*(1.6/255.);
  o=vec4(c,1);
}`;
const mk=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}};
const PC=mk(VS_C,FS_C),PF=mk(VS_F,FS_F);

/* ───── 버퍼 ───── */
const quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const mesh=gl.createVertexArray();let mCount=0;const mvb=gl.createBuffer(),mib=gl.createBuffer();
const buildMesh=(fw,fh)=>{
  const k=opt.low?64:100,nx=Math.round(fw*k),ny=Math.round(fh*k),v=new Float32Array((nx+1)*(ny+1)*2),ix=new Uint32Array(nx*ny*6);
  let o=0;for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){v[o++]=x/nx*2-1;v[o++]=y/ny*2-1}
  o=0;for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const a=y*(nx+1)+x,b=a+1,c=a+nx+1,d=c+1;ix[o++]=a;ix[o++]=c;ix[o++]=b;ix[o++]=b;ix[o++]=c;ix[o++]=d}
  mCount=ix.length;gl.bindVertexArray(mesh);gl.bindBuffer(gl.ARRAY_BUFFER,mvb);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
};
const tex=(f,wr=gl.CLAMP_TO_EDGE)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return t};
const tF=tex(gl.LINEAR_MIPMAP_LINEAR),tC=tex(gl.LINEAR_MIPMAP_LINEAR),tA=[0,1].map(()=>{const t=tex(gl.LINEAR_MIPMAP_LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([60,90,110,255]));gl.generateMipmap(gl.TEXTURE_2D);return t});
const fb=gl.createFramebuffer();let cw=0,ch=0,F=null,isCol=null,lod=0,view=[0,0,1,1],W=1,H=1;

const wl=Array.from({length:N_CAU},(_,i)=>(i+.5)/N_CAU);
const sp=x=>{const s=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};return[s(.45,.95,x)+.32*s(.2,0,x),s(.12,.5,x)*s(.92,.55,x),s(.62,.12,x)]};
const sum=wl.map(sp).reduce((a,b)=>a.map((v,i)=>v+b[i]));
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));

const S={ready:false};
let box;
S.scale=dpr=>{cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);lod=Math.max(0,Math.log2(427/(S.em*dpr)))};
S.layout=(w,h,dpr,b)=>{                        // b: 글자 묶음이 놓일 화면 영역(px) {cx,cy,w,h,col}
  W=w;H=h;box=b;
  if(isCol!==box.col){
    isCol=box.col;F=buildField(isCol);buildMesh(F.fw,F.fh);
    gl.bindTexture(gl.TEXTURE_2D,tF);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,F.w,F.h,0,gl.RGBA,gl.FLOAT,F.o);gl.generateMipmap(gl.TEXTURE_2D);F.o=null;
  }
  const em=Math.min(box.w/F.bw,box.h/F.bh);S.em=em;S.scale(dpr);
  view=[(w/2-box.cx)/em,(h/2-box.cy)/em,w/2/em,h/2/em];S.half=F.fh/2*em;
  const q=opt.low?.6:.85,k=Math.min(1,1400/Math.max(w,h));cw=Math.round(w*q*k*1.15);ch=Math.round(h*q*k*1.15);
  gl.bindTexture(gl.TEXTURE_2D,tC);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,cw,ch,0,gl.RGBA,gl.HALF_FLOAT,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tC,0);
  S.ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  return S.ok;
};
S.art=(i,img)=>{gl.bindTexture(gl.TEXTURE_2D,tA[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D)};
S.draw=s=>{                                    // s:{t,time,light:[x,y],tilt:[x,y],show,lit,gap,y,beam}  y: 글자가 위로 올라간 거리(px)
  view[1]=(H/2-box.cy+s.y)/S.em;
  const com=u=>{gl.uniform2f(u.uFs,F.fw,F.fh);gl.uniform2f(u.uTx,F.fw/F.w,F.fh/F.h);gl.uniform4fv(u.uView,view);gl.uniform1f(u.uT,s.t);gl.uniform1f(u.uTime,s.time);gl.uniform1f(u.uGap,s.gap);gl.uniform1i(u.uCol,isCol?1:0);gl.uniform1i(u.uF,0);gl.uniform1i(u.uC||null,1);gl.uniform1i(u.uA0,2);gl.uniform1i(u.uA1,3);gl.uniform1f(u.uLod,lod)};
  const n=Math.hypot(s.light[0],s.light[1],1),L=[s.light[0]/n,s.light[1]/n,-1/n];
  [tF,null,tA[0],tA[1]].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});
  gl.useProgram(PC.p);com(PC.u);gl.uniform1i(PC.u.uF,0);gl.uniform3fv(PC.u.uL,L);
  if(s.show>0&&s.cau!==false){
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,cw,ch);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(mesh);
  gl.uniform1f(PC.u.uNeg,1);gl.uniform3f(PC.u.uW,1,1,1);gl.drawElements(gl.TRIANGLES,mCount,gl.UNSIGNED_INT,0);gl.uniform1f(PC.u.uNeg,0);
  wl.forEach(x=>{const w=sp(x);gl.uniform3f(PC.u.uW,w[0]/sum[0],w[1]/sum[1],w[2]/sum[2]);gl.uniform1f(PC.u.uIor,1.60-.20*x);gl.drawElements(gl.TRIANGLES,mCount,gl.UNSIGNED_INT,0)});
  gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tC);gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tC);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(PF.p);const u=PF.u;com(u);
    gl.uniform3fv(u.uL,L);gl.uniform3fv(u.uDay,S.days);gl.uniform2fv(u.uTilt,s.tilt);gl.uniform2f(u.uRes,cv.width,cv.height);
  gl.uniform1f(u.uIn,s.show);gl.uniform1f(u.uBeam,s.beam);gl.uniform1f(u.uY,s.y/H);gl.uniform1f(u.uLight,s.lit);
  gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
};
S.days=new Float32Array(opt.days.flatMap(lin));
return S;
};
