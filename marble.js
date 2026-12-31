/* 유리구슬: 두 게임의 그림이 구슬 안에 들어 있어요. 끌면 안을 둘러볼 수 있어요. */
window.WoojuMarble=(cv,opt)=>{
const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
if(!gl||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
const FS=`#version 300 es
precision highp float;
in vec2 vS;out vec4 o;
uniform vec2 uRes;uniform vec4 uS[2];uniform vec3 uR[2];uniform vec3 uL,uTint[2];uniform float uTime,uDay;
uniform sampler2D uC,uA0,uA1,uM0,uM1;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 art(int i,vec2 u,float l){return lin(i==0?textureLod(uA0,u,l).rgb:textureLod(uA1,u,l).rgb);}
float dep(int i,vec2 u){return i==0?textureLod(uM0,u,1.).r:textureLod(uM1,u,1.).r;}
vec3 spec(float x){return vec3(smoothstep(.45,.95,x)+.32*smoothstep(.2,.0,x),smoothstep(.12,.5,x)*smoothstep(.92,.55,x),smoothstep(.62,.12,x));}
vec3 film(float ct,float th){float s2=(1.-ct*ct)/1.77,p=2.*1.33*th*sqrt(1.-s2);return .5+.5*cos(6.2832*p/vec3(.63,.53,.45)+3.1416);}
vec2 h22(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float motes(vec2 p,float t,float dir){           // 구슬 안에 떠다니는 빛
  float s=0.;for(int k=0;k<3;k++){float z=3.5+float(k)*2.2;vec2 q=p*z+vec2(sin(t*.3+float(k))*.4,dir*t*(.22+.1*float(k)));vec2 i=floor(q),f=fract(q)-.5,h=h22(i+float(k)*17.);
    float d=length(f-(h-.5)*.7);s+=smoothstep(.09,.0,d)*step(.62,h.x)*(.4+.6*sin(t*2.*h.y+h.x*40.));}
  return max(s,0.);
}
vec3 env(vec3 r){
  vec2 c=r.xy/(max(r.z,0.)+.42);
  vec3 e=mix(mix(vec3(.012,.03,.07),vec3(.05,.12,.22),smoothstep(-.2,1.,r.z)),mix(vec3(.55,.64,.75),vec3(.75,.88,1.),smoothstep(0.,1.,r.z)),uDay);
  vec2 s=-uL.xy/-uL.z,a=normalize(s),b=vec2(-a.y,a.x);vec2 w=vec2(dot(c-s*1.05,a),dot(c,b));   // 창문
  float win=smoothstep(-.2,.35,r.z)*smoothstep(.40,.34,abs(w.x))*smoothstep(.46,.40,abs(w.y))*smoothstep(.012,.03,abs(w.x))*smoothstep(.012,.03,abs(w.y));
  e+=mix(vec3(.9,1.15,1.3),vec3(1.5,1.45,1.35),uDay)*win*2.2;
  e+=mix(vec3(.4,.8,.9),vec3(1.2,1.,.9),uDay)*smoothstep(.16,.02,abs(length(c)-1.55))*smoothstep(.1,1.2,-dot(c,a))*.9;
  return e;
}
void main(){
  vec2 q=vec2(vS.x*.5+.5,.5-vS.y*.5)*uRes;vec3 add=vec3(0);float al=0.;vec2 off=uL.xy/-uL.z;
  for(int i=0;i<2;i++){                          // 바닥: 그림자와 구슬이 모은 빛
    vec2 g=(q-uS[i].xy)/uS[i].z;
    vec3 P=vec3(g,-1.);float along=dot(P,uL);float d=length(P-uL*along);
    float sh=smoothstep(1.06,.62,d)*step(0.,along);
    vec2 cu=(g-off)/3.2*.5+.5;vec3 c=vec3(0);
    for(int k=0;k<12;k++){float a=float(k)*2.4,r=sqrt(float(k)+.3)*.0042;c+=textureLod(uC,cu+r*vec2(cos(a),sin(a)),1.).rgb;}
    c/=12.;c=c/(1.+c*.55);c+=exp(-dot(g-off*1.25,g-off*1.25)*4.2)*uTint[i]*uTint[i]*mix(.30,.30,uDay);
    float on=uS[i].w;
    al=max(al,sh*mix(.40,.17,uDay)*on);add+=c*mix(vec3(1),uTint[i],.6)*mix(.34,.42,uDay)*on;
  }
  add*=1.-exp(-1.);vec4 col=vec4(pow(add,vec3(1./1.8)),al);
  for(int i=0;i<2;i++){
    vec2 v=(q-uS[i].xy)/uS[i].z;float l=dot(v,v),px=1.5/uS[i].z;if(l>1.+px*2.)continue;
    float z=sqrt(max(0.,1.-l));vec3 n=vec3(v,z);vec3 acc=vec3(0),wt=vec3(0);
    float lod=max(0.,log2(900./(uS[i].z*2.)));
    for(int k=0;k<6;k++){
      float x=(float(k)+.5)/6.;vec3 w=spec(x);vec3 d=refract(vec3(0,0,-1),n,1./(1.275-.035*x));
      vec3 e=n+d*2.*dot(-n,d);
      vec2 o0=e.xy*vec2(.5625,1.)*.46+uR[i].xy,u=o0;
      for(int t=0;t<3;t++){float D=dep(i,u);u=o0+(D-.5)*(uR[i].xy-vec2(uR[i].z,.5))*.55+d.xy*(D-.5)*.05;}   // 깊이만큼 어긋나 보이게
      acc+=w*art(i,u,lod);wt+=w;
    }
    vec3 c=acc/wt;
    c+=(i==0?vec3(.35,1.,.9):vec3(1.,.72,.4))*motes(n.xy*.8+uR[i].xy*2.,uTime,i==0?1.:-1.)*.7*smoothstep(.98,.6,l);
    c*=mix(1.12,.5,pow(l,3.));                    // 가장자리로 갈수록 깊게
    c+=c*smoothstep(.5,1.,dot(normalize(vec3(uL.xy,-.15)),n))*1.1; // 빛이 모이는 반대쪽 안벽
    float F=.04+.96*pow(1.-z,5.);vec3 I=film(z,.42+.2*sin(v.x*2.+v.y*3.+uTime*.2)+.12*sin(v.y*5.-uTime*.15));
    vec3 E=env(reflect(vec3(0,0,-1),n));
    vec3 f0=F+I*(mix(.05,.02,uDay)+mix(.28,.20,uDay)*pow(1.-z,mix(1.6,2.6,uDay)))*(1.-F);
    c=c*(1.-f0)+E*(f0+.03);
    vec3 H=normalize(-uL+vec3(0,0,1));c+=pow(max(dot(n,H),0.),700.)*2.5;
    c=mix(c,1.-exp(-c),smoothstep(.7,1.6,max(c.r,max(c.g,c.b))));
    float a=smoothstep(1.+px,1.-px,sqrt(l));
    vec4 s=vec4(pow(max(c,0.),vec3(1./2.2)),1.)*a;col=s+col*(1.-s.a);
  }
  col.rgb+=(fract(dot(floor(gl_FragCoord.xy),vec2(.7548776662,.5698402910)))-.5)*(1.4/255.)*step(.004,col.a+col.g);
  o=max(col,0.);
}`;
const VC=`#version 300 es
precision highp float;layout(location=0) in vec2 aP;uniform vec3 uL;uniform float uIor;out vec2 vP;out vec2 vG;out float vF;
void main(){
  vec3 b1=normalize(vec3(-uL.y,uL.x,0.)),b2=cross(uL,b1);vec2 d=aP.x*vec2(cos(aP.y),sin(aP.y));
  float z=sqrt(max(0.,1.-dot(d,d)));vec3 n=b1*d.x+b2*d.y-uL*z,r=refract(uL,n,1./uIor);
  vec3 e=n+r*2.*dot(-n,r);vec3 t=refract(r,-e,uIor);if(dot(t,t)<.5)t=r;float gz=smoothstep(.16,.42,-t.z);t.z=min(t.z,-.06);
  vec2 g=e.xy+t.xy/-t.z*max(0.,e.z+1.);float F=.04+.96*pow(1.-z,5.);vF=(1.-F)*(1.-F)*gz;vP=d;vG=g;
  gl_Position=vec4((g-uL.xy/-uL.z)/3.2,0,1);
}`;
const FC=`#version 300 es
precision highp float;in vec2 vP;in vec2 vG;in float vF;uniform vec3 uW;uniform float uLz;out vec4 o;
void main(){vec2 a=dFdx(vP),b=dFdy(vP),c=dFdx(vG),d=dFdy(vG);o=vec4(uW*vF*min(abs(a.x*b.y-a.y*b.x)/max(abs(c.x*d.y-c.y*d.x),1e-9)/uLz,14.),1);}`;
const mk=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}};
const P=mk(`#version 300 es
layout(location=0) in vec2 aP;out vec2 vS;void main(){vS=aP;gl_Position=vec4(aP,0,1);}`,FS),Q=mk(VC,FC);
const vao=(d,ix)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);if(ix){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW)}gl.bindVertexArray(null);return v};
const quad=vao(new Float32Array([-1,-1,3,-1,-1,3]));
const nr=90,ns=160,vd=[],id=[];for(let r=0;r<=nr;r++)for(let s=0;s<=ns;s++)vd.push(1-Math.pow(1-r/nr,1.7)*1,s/ns*6.28319);
for(let r=0;r<nr;r++)for(let s=0;s<ns;s++){const a=r*(ns+1)+s,b=a+ns+1;id.push(a,b,a+1,a+1,b,b+1)}
const disc=vao(new Float32Array(vd),new Uint32Array(id)),CS=512;
const tex=(mip,wr)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return t};
const tC=tex(1,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,CS,CS,0,gl.RGBA,gl.HALF_FLOAT,null);
const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tC,0);
const T=[0,1,2,3].map(()=>{const t=tex(1,gl.MIRRORED_REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([90,120,140,255]));gl.generateMipmap(gl.TEXTURE_2D);return t});
const sp=x=>{const s=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};return[s(.45,.95,x)+.32*s(.2,0,x),s(.12,.5,x)*s(.92,.55,x),s(.62,.12,x)]},wl=[...Array(9)].map((_,i)=>(i+.5)/9),sum=wl.map(sp).reduce((a,b)=>a.map((v,i)=>v+b[i]));
const S={};let W=1,H=1,lk='';
S.image=(i,im)=>{gl.bindTexture(gl.TEXTURE_2D,T[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D)};   // 0,1 그림  2,3 깊이
S.size=(w,h,d)=>{W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d)};
S.draw=s=>{                                    // s:{ball:[[cx,cy,r,on]…],rot:[[u,v,center]…],light,day,time}
  const n=Math.hypot(s.light[0],s.light[1],1),L=[s.light[0]/n,s.light[1]/n,-1/n],k=L.map(v=>v.toFixed(3)).join();
  if(k!==lk){lk=k;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,CS,CS);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(Q.p);gl.uniform3fv(Q.u.uL,L);gl.uniform1f(Q.u.uLz,-L[2]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(disc);
    wl.forEach(x=>{const w=sp(x);gl.uniform3f(Q.u.uW,w[0]/sum[0],w[1]/sum[1],w[2]/sum[2]);gl.uniform1f(Q.u.uIor,1.36-.12*x);gl.drawElements(gl.TRIANGLES,id.length,gl.UNSIGNED_INT,0)});gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,tC);gl.generateMipmap(gl.TEXTURE_2D)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(P.p);const u=P.u;[tC,...T].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(u.uC,0);gl.uniform1i(u.uA0,1);gl.uniform1i(u.uA1,2);gl.uniform1i(u.uM0,3);gl.uniform1i(u.uM1,4);
  gl.uniform2f(u.uRes,W,H);gl.uniform4fv(u.uS,s.ball.flat());gl.uniform3fv(u.uR,s.rot.flat());gl.uniform3fv(u.uL,L);gl.uniform1f(u.uTime,s.time);gl.uniform1f(u.uDay,s.day);
  gl.uniform3fv(u.uTint,[.25,1,.92,1,.66,.42]);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);
};
return S;
};
