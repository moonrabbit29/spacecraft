// The design's shaders, kept as the designer wrote them.
//   deep: the dark sky, mote: the stars, hole: a story inside a ring of candles,
//   sheet: the market surface, bang: the opening burst, veil: the aurora in the footer
const NOISE = `float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }
vec2 rot(vec2 p,float a){ float c=cos(a),s=sin(a); return vec2(p.x*c-p.y*s,p.x*s+p.y*c); } `;

const BEND = `uniform vec4 uC[6]; float H(vec2 p){ float y=0.0; for(int i=0;i<6;i++){ vec2 d=(p-uC[i].xy)/uC[i].w; float q=dot(d,d); y+=uC[i].z*(uC[i].z>0.0?exp(-q*0.8)*0.75+0.25/(1.0+q*5.0):1.0/pow(1.0+q*1.5,1.35)); } return y; } `;

const QUAD = `attribute vec4 a; varying vec2 v; void main(){ v=a.xy; gl_Position=vec4(a.xy,0.0,1.0); }`;

export type ShaderName = 'deep' | 'mote' | 'hole' | 'sheet' | 'bang' | 'veil';

// each one is [vertex shader, fragment shader]
export const shaders: Record<ShaderName, [string, string]> = {
	deep: [
		QUAD,
		`precision highp float; varying vec2 v; uniform float uAsp,uT,uTrip; uniform vec3 uTint,uTintB; ${NOISE}void main(){ vec2 p=vec2(v.x*uAsp,v.y)*0.75+vec2(uT*0.006,-uTrip*0.16); float w=fbm(p*1.3+4.0),f=fbm(p+w*1.5),g=fbm(p*2.1-w+9.0); vec3 c=vec3(0.009,0.013,0.015)+uTint*pow(f,2.2)*0.95+uTintB*pow(g,3.4)*1.25; gl_FragColor=vec4(c+(h(gl_FragCoord.xy*0.137+fract(uT))-0.5)*0.008,1.0); }`
	],
	mote: [
		`precision highp float; attribute vec4 a; uniform float uAsp,uTrip,uT,uPx,uBig; varying vec4 c; void main(){ float z=mod(a.z*4.0-uTrip*0.45-uT*0.012,4.0)+0.1; float w=uAsp*6.2; vec2 q=vec2((a.x-0.5)*w,(a.y-0.5)*6.2)/z; gl_Position=vec4(q.x/uAsp,q.y,0.0,1.0); float s=uPx*(0.0016+0.004*a.w*a.w*a.w)/z*2.0; float k=smoothstep(4.1,3.0,z)*smoothstep(0.1,0.4,z); gl_PointSize=clamp(s,1.0,mix(3.4,26.0,uBig)); c=vec4(a.w<0.1?vec3(1.0,0.6,0.42):vec3(0.8,0.95,0.97),k*step(0.4,fract(a.x*977.0))*min(1.0,1.6/max(s*0.22,1.0))*(0.25+0.6*a.w)*mix(0.5,1.0,uBig)*(0.75+0.25*sin(uT*1.5+a.x*60.0))); }`,
		`precision highp float; varying vec4 c; void main(){ float d=length(gl_PointCoord-0.5); gl_FragColor=vec4(c.rgb*c.a*smoothstep(0.5,0.36,d),1.0); }`
	],
	hole: [
		QUAD,
		`precision highp float; varying vec2 v; uniform float uAsp,uT,uPx,uK,uDim,uRing,uFade; uniform vec3 uC,uP; uniform vec2 uPt; uniform sampler2D uA,uB; ${NOISE}
vec2 uv(vec2 w){ vec2 s=(uC.xy+w-uP.xy)/uP.z; return vec2(0.5+s.x/2.4,0.5-s.y*0.5); }
float pf(float i){ float a=i*0.0476; return 0.46+0.2*sin(a*3.0+1.0)+0.13*sin(a*7.0+2.0)+0.09*sin(a*13.0)+(h(vec2(i,3.0))-0.5)*0.24; }
void main(){ vec2 q=vec2(v.x*uAsp,v.y)-uC.xy; float R=uC.z,L=length(q),r=L/R; if(r>2.9){ gl_FragColor=vec4(0.0); return; } vec2 dir=q/max(L,1e-4); float aa=1.0/(uPx*R); vec3 c=vec3(0.0); float al=smoothstep(1.0+aa,1.0-aa,r); vec2 lean=(uPt.x<8.0?(uPt-uC.xy):vec2(0.0))*0.035*R; lean/=1.0+length(lean)*6.0;
if(r<1.0+aa){ float ed=smoothstep(0.5,1.0,r); vec2 w=q*(1.0-0.1*ed*ed)+lean*(1.0-ed);
vec3 A=texture2D(uA,uv(w*(1.0-0.16*uK))).rgb,B=texture2D(uB,uv(w*(0.86+0.14*uK))).rgb; vec3 k=mix(A,B,smoothstep(0.0,0.35,uK*1.35-r*0.35));
k=pow(k,vec3(0.94))*1.12; k*=1.0-0.4*pow(r,8.0); c=k*al*uDim; }
float o=max(r-1.0,0.0); if(r>1.0-aa*2.0){ vec2 b=dir*R*0.82; vec3 im=mix(texture2D(uA,uv(b),6.5).rgb,texture2D(uB,uv(b),6.5).rgb,uK); float side=0.8+0.35*dot(dir,normalize(vec2(-0.8,0.45))); vec3 g=(im*im*1.5+im*0.3)*exp(-o*3.6)*side*0.62+vec3(0.86,1.0,0.98)*(exp(-abs(o-0.004)*170.0)*0.85+exp(-o*30.0)*0.14)*side;
float an=atan(q.y,q.x)-uT*0.03; float U=fract(an/6.2831853+0.5)*132.0,id=floor(U),f=fract(U)-0.5; float op=pf(id),cl=pf(mod(id+1.0,132.0)); vec2 mp=uC.xy+dir*R*1.21-uPt; float nr=exp(-dot(mp,mp)*26.0); float lo=min(op,cl)-0.025,hi=max(op,cl)+0.025+nr*0.35; float y=(o-0.1)/0.23; float px=aa/0.23,pw=aa/(0.0476*r); float bd=smoothstep(px,-px,abs(y-(lo+hi)*0.5)-(hi-lo)*0.5)*smoothstep(pw,-pw,abs(f)-0.3); float wk=smoothstep(px,-px,abs(y-(lo+hi)*0.5)-(hi-lo)*0.5-0.05-0.1*h(vec2(id,9.0)))*smoothstep(pw,-pw,abs(f)-max(0.045,pw*0.5)); float fd=0.3+0.7*smoothstep(-0.7,0.8,sin(an*1.0+uT*0.03+2.4)); vec3 cc=cl>op?vec3(0.62,0.98,0.92):vec3(1.0,0.45,0.25); g+=cc*max(bd,wk*0.8)*(fd*0.72+nr*0.7);
c+=g*(1.0-al)*uRing*smoothstep(2.6,1.2,r); }
gl_FragColor=vec4(c,al)*uFade; }`
	],
	sheet: [
		`#version 300 es
precision highp float; in vec4 a; uniform vec3 uO; uniform float uAsp,uT; uniform vec2 uM; out vec2 w; out vec2 scr; ${BEND}void main(){ w=a.xy; float d=distance(w,uM); float y=H(w)+0.014*sin(w.x*2.1+uT*0.7)*sin(w.y*1.7-uT*0.5)+0.045*sin(d*13.0-uT*5.0)*exp(-d*2.4); float dy=y-1.9,dz=3.9-w.y; float c=0.8961,s=0.4439; float z=dz*c-dy*s; gl_Position=vec4((w.x*uO.z+uO.x*z)/uAsp,(dy*c+dz*s)*uO.z+uO.y*z,(z-5.5)/7.0*z,z); scr=gl_Position.yw; }`,
		`#version 300 es
precision highp float; in vec2 w; in vec2 scr; uniform float uT; uniform vec4 uHot; out vec4 o; ${BEND}void main(){ float h=H(w); vec2 g=w/0.24,f=fwidth(g); vec2 d=abs(fract(g-0.5)-0.5)/max(f,1e-4); vec2 l=(1.0-smoothstep(0.35,1.5,d))*(1.0-smoothstep(0.22,0.75,f)); float ln=l.y; float up=clamp(h/0.42,0.0,1.3),dn=clamp(-h/0.6,0.0,1.3); vec3 T=vec3(0.5,1.0,0.92),R=vec3(1.0,0.4,0.18);
vec3 c=vec3(0.16,0.27,0.27)*ln*0.42+T*(ln*pow(up,0.8)*0.95+up*up*0.05)+R*(ln*pow(dn,0.7)*1.2+pow(dn,1.6)*0.1); if(uHot.w>0.5){ float q=distance(w,uHot.xy)/uHot.z; c+=vec3(0.8,1.0,0.97)*(ln*exp(-q*q*0.7)*0.45); }
float k=smoothstep(-4.6,-1.9,w.y)*smoothstep(2.4,0.9,w.y)*smoothstep(-6.7,-3.6,w.x)*smoothstep(6.7,3.6,w.x)*smoothstep(-0.98,-0.55,scr.x/scr.y); o=vec4(c*k,1.0); }`
	],
	bang: [
		QUAD,
		`precision highp float; varying vec2 v; uniform vec2 uO; uniform float uAsp,uT,uB,uLoad,uEnd; ${NOISE}void main(){ vec2 q=vec2(v.x*uAsp,v.y)-uO; float r=length(q)+1e-4,a=1.0; vec2 d=q/r; vec3 c=vec3(0.0),warm=vec3(1.0,0.93,0.86),fire=vec3(1.0,0.4,0.19),sea=vec3(0.3,0.86,0.82);
if(uB<0.0){ float sq=1.0-smoothstep(0.0,0.76,uEnd),lr=log(r),tw=lr*(1.7+2.2*uEnd)+uT*0.55+uEnd*uEnd*5.0; vec2 e=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*d; float f=fbm(e*2.3+vec2(lr*1.6+uT*0.9,3.0)),g=fbm(e*4.6+vec2(lr*3.2+uT*1.5,8.0)); float reach=0.1+0.42*uLoad; float dust=pow(f,2.4)*(0.35+1.5*g)*exp(-r/(reach*(0.08+0.92*sq)))*smoothstep(0.012,0.07,r);
c+=mix(fire,sea,smoothstep(0.32,0.62,g+(r-0.2)*0.4))*dust*(0.35+1.5*uLoad)*(1.0+uEnd*4.0); c+=mix(sea,warm,0.5)*pow(n(d*26.0+3.0),7.0)*exp(-abs(r-1.7*(1.0-uEnd*1.25))*4.0)*uEnd*3.0; float s=(0.00016+0.00042*uLoad)*(1.0+0.16*sin(uT*7.0))*(sq+0.05); c+=warm*(s/(r*r+0.00006)+s*5.0/(r+0.02)); c*=1.0-0.96*smoothstep(0.74,0.86,uEnd); }
else { float t=uB,S=3.3*(1.0-exp(-t*2.7))+0.03,k=r/S,cool=exp(-t*1.55);
float w=n(d*3.1+vec2(t*0.3,4.0)),fing=n(d*7.5+vec2(9.0,-t*0.4))*0.55+n(d*17.0+2.0)*0.45,edge=0.36+0.42*w+0.4*fing; vec2 u=q/S; float f=fbm(u*4.2+d*(0.9-t*0.5)+3.0),m=fbm(u*10.0-d*t*2.2+f*3.4); float body=smoothstep(edge,edge*0.45,k),hole=mix(1.0,smoothstep(0.15,1.0,r/0.66),smoothstep(0.32,0.62,t)),heat=clamp((1.2-k/edge*0.95)*(0.1+pow(f,1.7)*2.6)*(0.22+1.5*m*m*1.5)*1.75*cool*hole,0.0,1.6);
vec3 hot=mix(vec3(0.42,0.06,0.02),fire,smoothstep(0.08,0.42,heat)); hot=mix(hot,vec3(1.0,0.74,0.42),smoothstep(0.42,0.8,heat)); hot=mix(hot,warm,smoothstep(0.8,1.25,heat)); c+=hot*body*heat*2.3;
c+=sea*smoothstep(edge*0.62,edge*1.02,k)*smoothstep(edge*1.42,edge*1.0,k)*pow(f,1.5)*1.9*cool;
float ray=pow(n(d*11.0+vec2(5.0,t*0.5)),4.5)*1.3+pow(n(d*29.0+1.0),6.0)*1.6; c+=mix(warm,fire,clamp(t*2.4+r*0.25,0.0,1.0))*ray*exp(-t*3.8)*3.4*exp(-r*0.55);
c+=mix(warm,fire,clamp(t*5.0+r*0.22-0.1,0.0,1.0))*exp(-t*10.0)*3.6*exp(-r*0.55)+warm*exp(-t*3.6)*0.075/(r*r+0.006+t*0.1);
float R1=5.2*(1.0-exp(-t*1.9)),t2=max(t-0.13,0.0),R2=3.6*(1.0-exp(-t2*1.8)),z1=0.007+0.05*t,z2=0.006+0.03*t2; vec3 o1=(r-R1)/z1+vec3(0.5,0.0,-0.35); c+=exp(-o1*o1)*vec3(1.0,0.86,0.8)*1.1*exp(-t*2.6)+exp(-max(R1-r,0.0)*7.0)*step(r,R1)*mix(fire,sea,0.45)*0.2*exp(-t*3.0); c+=mix(warm,sea,0.7)*exp(-abs(r-R2)/z2)*0.55*exp(-t2*2.4)*step(0.001,t2);
float an=atan(q.y,q.x)/6.2831853+0.5; for(int i=0;i<4;i++){ float fi=float(i),n1=64.0+38.0*fi,g=an*n1,id=floor(g),x=(fract(g)-0.5-(h(vec2(id,fi+5.0))-0.5)*0.5)*6.2831853*r/n1,v1=0.3+1.35*h(vec2(id,fi+1.0)),y=r-S*v1,L=0.02+v1*0.75*exp(-t*3.4)*min(t*9.0,1.0); float z=0.0013+0.003*pow(h(vec2(id,fi+9.0)),3.0); float tr=clamp(1.0+y/L,0.0,1.0); float sp=exp(-x*x/(z*z))*tr*tr*smoothstep(0.006,-0.002,y); c+=mix(fire,mix(warm,sea,h(vec2(id,fi+3.0))),step(0.4,h(vec2(id,fi+7.0))))*sp*exp(-t*(0.7+h(vec2(id,fi+2.0))))*2.1; }
for(int i=0;i<2;i++){ float fi=float(i),n1=15.0+8.0*fi,g=an*n1,id=floor(g); vec2 k1=vec2(id,fi+21.0); float x=(fract(g)-0.5)*6.2831853*r/n1,vv=0.3+0.62*h(k1),z=S*vv,y=r-z,sz=z*(0.016+0.034*h(k1+3.0)),b=h(k1+5.0)*6.28+t*(h(k1+7.0)-0.5)*11.0*exp(-t*0.8); vec2 p=mat2(cos(b),-sin(b),sin(b),cos(b))*vec2(x,y); float aa=0.004,bd=smoothstep(aa,-aa,abs(p.x)-sz*0.42)*smoothstep(aa,-aa,abs(p.y)-sz),wk=smoothstep(aa,-aa,abs(p.x)-sz*0.07)*smoothstep(aa,-aa,abs(p.y)-sz*1.75); float mk=max(bd,wk)*smoothstep(0.02,0.1,t)*(1.0-smoothstep(0.75,1.7,t)); vec3 cc=h(k1+9.0)>0.5?vec3(0.45,0.95,0.88):vec3(1.0,0.42,0.22); c=mix(c,cc*(0.45+1.3*exp(-t*2.2)+0.5*smoothstep(sz,-sz,y)),mk); }
a=1.0-smoothstep(0.12,1.0,t); c*=1.0-smoothstep(1.9,2.8,t); }
c=1.0-exp(-c*1.25); gl_FragColor=vec4(c,a); }`
	],
	veil: [
		QUAD,
		`precision highp float; varying vec2 v; uniform vec2 uPt; uniform float uAsp,uT,uTall; ${NOISE}float hem(float x,float k){ return (n(vec2(x*0.85+k*7.0-uT*0.03,k+uT*0.035))-0.5)*0.42+(n(vec2(x*2.6+k*3.0+uT*0.05,k*5.0+uT*0.06))-0.5)*0.13+(n(vec2(x*9.0-uT*0.09,k*2.0+uT*0.16))-0.5)*0.028; }
void main(){ vec2 p=vec2(v.x*uAsp,v.y); vec3 c=vec3(0.0); vec2 m=p-uPt; float near=exp(-m.x*m.x*7.0)*exp(-max(abs(m.y)-0.2,0.0)*4.0); for(int i=0;i<3;i++){ float k=float(i),dp=1.0-k*0.3; float x=p.x*(1.0+k*0.35)+k*1.7; x+=0.05*sin(p.y*4.0+uT*0.22+k*2.0+x*1.3); float y0=(uTall>0.5?0.66:0.4)+k*0.1+p.x*0.07+hem(x,k+1.0)-0.03*near*(1.0-k*0.4); float z=p.y-y0;
float fold=pow(n(vec2(x*1.5+uT*0.045,k*3.0+uT*0.05)),1.6)*1.5+0.12; float ray=n(vec2(x*24.0+uT*0.2,k+uT*0.13))*0.55+n(vec2(x*62.0-uT*0.3,k*2.0+uT*0.2))*0.45; float len=(0.1+0.42*fold)*(0.45+0.95*ray); float up=smoothstep(-0.004-0.05*k,0.012+0.05*k,z)*exp(-max(z,0.0)/len*1.9); float lit=fold*(0.35+0.9*ray)*(1.0+near*1.5);
float q=clamp(z/(len*1.5),0.0,1.0); vec3 hue=mix(vec3(0.62,1.0,0.93),vec3(0.1,0.5,0.52),smoothstep(0.0,0.4,q)); hue=mix(hue,vec3(0.95,0.36,0.18),smoothstep(0.12,0.62,q)*0.95*smoothstep(0.3,0.62,n(vec2(x*0.9+9.0,k)))); c+=hue*up*lit*dp*0.62; float ln=exp(-pow(z/0.0035,2.0)); c+=vec3(0.75,1.0,0.96)*ln*(0.2+0.8*fold)*(k<0.5?0.75:0.0)*(1.0+near)+vec3(0.16,0.5,0.5)*exp(-abs(z)*7.0)*fold*dp*0.13; }
c=(1.0-exp(-c*1.25))*smoothstep(1.0,0.72,v.y)*smoothstep(-1.0,-0.6,v.y); gl_FragColor=vec4(c,1.0); }`
	]
};
