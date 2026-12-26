export const BASE_VS = `#version 300 es
in vec2 p; out vec2 vS;
void main(){ vS=p*.5+.5; vS.y=1.-vS.y; gl_Position=vec4(p,0.,1.); }`

export const BASE_FS = `#version 300 es
precision highp float;
in vec2 vS; out vec4 o;
uniform sampler2D uBase,uMask,uDepth;
uniform vec2 uCanvas,uOff,uSize,uPar,uVp; uniform float uScale,uT,uFlowSpd,uFlowAmt,uWater,uWaterSpd,uLights,uHasMask,uHasDepth,uZN,uZFloor;
uniform vec4 uZ[4]; uniform vec4 uFade;
float hs(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y); }
void main(){
  vec2 p=(vS*uCanvas-uOff)/uScale;
  vec2 uv=p/uSize;
  if(uHasDepth>.5){
    float d=texture(uDepth,uv).r; vec2 q=uv+uPar*(d-.4)/uSize;
    d=texture(uDepth,q).r; uv=uv+uPar*(d-.4)/uSize; p=uv*uSize;
  }
  vec3 mk=uHasMask>.5?texture(uMask,uv).rgb:vec3(0.);
  float T=uT*uWaterSpd;
  float w1=sin(p.y*.92+T*1.9+sin(p.x*.045+T*.6)*2.2);
  float w2=sin(p.y*.41-T*1.25+p.x*.055);
  float w3=sin(p.x*.11+p.y*.23+T*2.3);
  vec2 off=vec2(w1*1.25+w2*1.1,w2*.42+w3*.3)*uWater*mk.r;
  vec3 col;
  if(mk.g>.01&&uFlowAmt!=0.){
    vec2 dir=(p-uVp)*uFlowAmt*mk.g;
    float a=fract(uT*uFlowSpd),b=fract(a+.5);
    vec3 A=texture(uBase,(p+off+dir*(a-.5))/uSize).rgb;
    vec3 B=texture(uBase,(p+off+dir*(b-.5))/uSize).rgb;
    col=mix(A,B,abs(2.*a-1.));
  } else col=texture(uBase,(p+off)/uSize).rgb;
  float glint=pow(max(0.,w1*w3),6.)*mk.r;
  col+=col*glint*.55*uWater;
  float warm=smoothstep(.12,.42,col.r-col.b);
  float ph=ns(p/46.)*6.2832;
  col*=1.+mk.b*warm*uLights*(.2*sin(uT*1.5+ph)+.07*sin(uT*3.7+ph*2.));
  if(uZN>.5){
    float l=0.;
    for(int i=0;i<4;i++){ if(float(i)>=uZN)break; vec4 z=uZ[i];
      l=max(l,z.z*smoothstep(z.x-70.,z.x+50.,p.x)*(1.-smoothstep(z.y-50.,z.y+70.,p.x))); }
    float g=dot(col,vec3(.3,.59,.11));
    col=mix(mix(vec3(g)*vec3(.72,.98,1.3),col,.6)*uZFloor+vec3(.0,.012,.03),col,l);
  }
  float al=1.;
  if(uFade.x>0.)al*=smoothstep(0.,uFade.x,p.x);
  if(uFade.y>0.)al*=smoothstep(0.,uFade.y,p.y);
  if(uFade.z>0.)al*=smoothstep(0.,uFade.z,uSize.x-p.x);
  if(uFade.w>0.)al*=smoothstep(0.,uFade.w,uSize.y-p.y);
  o=vec4(col*al,al);
}`

export const SPRITE_VS = `#version 300 es
in vec2 p; in vec3 q; out vec3 vQ;
uniform vec2 uCanvas,uOff; uniform float uScale;
void main(){ vQ=q; vec2 s=(p*uScale+uOff)/uCanvas; gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.); }`

export const SPRITE_FS = `#version 300 es
precision highp float;
in vec3 vQ; out vec4 o;
uniform sampler2D uTex; uniform vec2 uS; uniform float uAlpha,uBright,uWA,uWBlur; uniform int uWN; uniform vec4 uW[8];
void main(){
  vec2 uv=vQ.xy/vQ.z; vec4 c=texture(uTex,uv);
  for(int i=0;i<8;i++){ if(i>=uWN)break;
    vec4 W=uW[i]; vec2 q=(uv*uS-W.xy)/W.zw; float r=length(q);
    if(r<1.){
      vec4 s=vec4(0.);
      for(int j=0;j<5;j++){ float a=uWA+float(j)*uWBlur; float C=cos(a),D=sin(a);
        vec2 k=vec2(C*q.x-D*q.y,D*q.x+C*q.y); s+=textureLod(uTex,(k*W.zw+W.xy)/uS,0.); }
      c=mix(c,s*.2,smoothstep(1.,.9,r));
    } }
  vec2 e=min(uv,1.-uv)/max(fwidth(uv),vec2(1e-5));
  o=vec4(c.rgb*uBright,c.a)*uAlpha*clamp(min(e.x,e.y),0.,1.);
}`

export const TRAIL_VS = `#version 300 es
in vec2 p; in vec2 q; out vec2 vQ;
uniform vec2 uCanvas,uOff,uShift; uniform float uScale;
void main(){ vQ=q; vec2 s=((p+uShift)*uScale+uOff)/uCanvas; gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0.,1.); }`

export const TRAIL_FS = `#version 300 es
precision highp float;
in vec2 vQ; out vec4 o;
uniform vec3 uC; uniform float uT,uSpd,uN,uBaseI,uReveal,uAlpha,uNormal;
void main(){
  float v=vQ.y,u=vQ.x;
  float halo=exp(-v*v*5.),core=exp(-v*v*70.);
  float f=fract(u*uN-uT*uSpd); float pulse=pow(f,7.)*(1.-smoothstep(.97,1.,f));
  float m=smoothstep(0.,.03,u)*(1.-smoothstep(uReveal-.025,uReveal,u))*(1.-smoothstep(.96,1.,u)*step(.999,uReveal));
  float edge=1.-smoothstep(.75,1.,abs(v));
  float tip=exp(-pow((u-uReveal)*26.,2.))*step(uReveal,.999);
  float lit=uBaseI+pulse*1.15+tip*1.6;
  vec3 c=uC*(halo*.42+core*.9)*lit+vec3(1.)*core*(pulse+tip)*.75;
  if(uNormal>.5){ float a=clamp((halo*.38+core)*lit,0.,1.)*m*edge*uAlpha; vec3 k=mix(uC,vec3(1.),core*clamp(pulse+tip,0.,1.)*.8); o=vec4(k*a,a); }
  else o=vec4(c*m*edge*uAlpha,0.);
}`

export const GLOW_FS = `#version 300 es
precision highp float;
in vec3 vQ; out vec4 o; uniform vec3 uC; uniform float uAlpha,uStreak;
void main(){
  vec2 k=(vQ.xy/vQ.z)*2.-1.; float r=length(k);
  float g=exp(-r*r*7.)*.75+exp(-r*r*60.)*.9; g*=1.-smoothstep(.8,1.,r);
  float s=exp(-k.y*k.y*900.)*exp(-k.x*k.x*4.)*(1.-smoothstep(.8,1.,abs(k.x)))*uStreak;
  o=vec4((uC*(g+s)+vec3(1.)*exp(-r*r*120.)*.5)*uAlpha,0.);
}`
