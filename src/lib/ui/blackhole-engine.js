// @ts-nocheck
// Reusable WebGL renderer extracted from the SpaceCraft Main (Tour) design.
// WebGL shaders, geometry, textures and image particles are preserved from the design.
export class BlackHoleEngine {
constructor() {
this.p = 0;
this.seen = 0;
const T = [['BTC', '69,870', 1.8], ['ETH', '3,268', 2.4], ['SOL', '148.20', -3.1], ['LINK', '13.42', -1.6], ['AVAX', '30.35', -0.9], ['BNB', '604.10', 0.5]];
this.ticks = T.map(([coin, price, m]) => ({ coin, price, up: m > 0 ? 1 : 0, move: (m > 0 ? '+' : '−') + Math.abs(m).toFixed(1) + '%', color: m > 0 ? '#BFF3EA' : '#FF9A78' }));
// face, [x, y, radius] on wide and tall screens, depth, resting angles
this.coins = [
[0, [-0.76, 0.44, 0.145], [-0.66, 0.5, 0.1], 0.7, [0.3, 0.5, -0.16]],
[1, [0.7, 0.5, 0.115], [0.64, 0.6, 0.08], 0.62, [0.25, -0.55, 0.1]],
[2, [0.74, -0.3, 0.135], [0.68, -0.4, 0.092], 0.72, [-0.3, -0.45, 0.1]],
[3, [-0.38, -0.56, 0.08], [0.1, -0.54, 0.05], 0.9, [-0.5, 0.4, 0.16]],
[4, [0.3, -0.62, 0.088], [-0.08, 0.62, 0.046], 0.8, [-0.5, -0.3, -0.12]],
[5, [-0.8, -0.26, 0.108], [-0.7, -0.44, 0.082], 0.66, [0.34, 0.6, 0.1]],
[1, [-1, 0.94, 0.27], [-1.12, 0.1, 0.17], 0.06, [0.5, 0.8, 0.4]],
[0, [1.02, -0.86, 0.29], [1.18, 0.16, 0.18], 0.02, [-0.4, -0.8, 0.3]],
[2, [0.34, 0.76, 0.042], [0.32, 0.46, 0.028], 0.98, [0.6, -0.5, 0.1]],
[3, [-0.3, 0.7, 0.034], [-0.34, 0.42, 0.024], 1, [0.5, 0.8, 0.1]]
].map(([face, wide, tall, z, a], i) => ({ face, id: this.ticks[face].coin, up: this.ticks[face].up, wide, tall, z, a, d: 0.008 * i, ox: 0, oy: 0, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, tx: 0, ty: 0, tz: 0 }));
this.shots = [
['/images/home/story-1.png', 'Price candles getting thinner as they stand over still water at dusk, between two lines of light'],
['/images/home/story-2.png', 'A toll booth on a desert road at night with its barrier raised'],
['/images/home/story-3.png', 'A round vault door standing open, with stacks of coins glowing inside'],
['/images/home/story-4.png', 'A crystal ball on a brass stand with a falling price chart inside'],
['/images/home/story-5.png', 'A snowy mountain at night with a single lit tent below it']
];
this.news = [
['Bitcoin holds its range as spot volume thins out', 'Markets, 12 minutes ago', 'The price has barely moved all week while daily volume keeps falling. Sellers are running low, and so are buyers.', 'Quiet weeks like this one often end with a sharp move, because it takes fewer orders to push the price out of its range. The side that gives up first usually sets the direction.', 'Two levels matter now. A close above the top of the range would show buyers are back. A drop below the bottom would mean the calm was only a pause.'],
['Ethereum fees drop after a quiet upgrade week', 'Networks, 40 minutes ago', 'Sending money on Ethereum costs less than it did before the upgrade, and small transfers are picking up again.', 'Lower fees help the people who left first: those moving small amounts, where a high fee eats most of the value. Their return is an early sign that the network is being used, not only traded.', 'The next test is a busy day. If fees stay low when traffic climbs, the upgrade has done its job.'],
['Solana traders cut leverage ahead of a token unlock', 'Tokens, 2 hours ago', 'Traders closed borrowed positions before new tokens reach the market, which leaves fewer people to be forced out.', 'An unlock adds supply on a known date, so many traders step back early instead of waiting to see who sells. That lowers the risk of a sudden chain of forced sales.', 'It also means fewer buyers are waiting underneath. If the new tokens are sold quickly, the price has less to land on.'],
['Oracle tokens slip as DeFi lending cools', 'DeFi, 5 hours ago', 'People are borrowing less in lending apps, and the tokens behind their price feeds are falling with them.', 'Lending apps pay for live prices so they know when a loan is at risk. Fewer loans mean less need for those prices, and the tokens tied to them tend to follow.', 'Our LINK signal expected a bounce here. It never came, and the signal was stopped out.'],
['Avalanche activity slows after a busy month', 'Networks, yesterday', 'Fewer people are using the network than last month, and trading on it is thinning out.', 'Some slowdown is normal after a rush of new users. What matters is how many of them stay once the first wave has passed.', 'Buyers have been fading at each small rise. Until activity turns up again, sellers have the easier job.']
];
this.signals = [
{ pair: 'BTC/USDT', side: 'Long', entry: '68,400', target: '72,900', stop: '66,200', n: [68400, 72900, 66200], status: 'Open', end: 0.45, why: 'Price keeps holding its range while sellers run out of volume.' },
{ pair: 'ETH/USDT', side: 'Long', entry: '3,120', target: '3,480', stop: '2,960', n: [3120, 3480, 2960], status: 'Open', end: 0.62, why: 'Lower fees are bringing users back after the upgrade.' },
{ pair: 'SOL/USDT', side: 'Short', entry: '164.0', target: '146.0', stop: '172.0', n: [164, 146, 172], status: 'Hit target', end: 1, why: 'Traders cut leverage early, so the unlock met few buyers.' },
{ pair: 'LINK/USDT', side: 'Long', entry: '14.20', target: '16.50', stop: '13.30', n: [14.2, 16.5, 13.3], status: 'Stopped out', end: -1, why: 'We expected a bounce. Lending demand fell and it never came.' },
{ pair: 'AVAX/USDT', side: 'Short', entry: '31.40', target: '27.80', stop: '33.10', n: [31.4, 27.8, 33.1], status: 'Open', end: 0.3, why: 'Activity is slowing after a busy month and buyers are fading.' }
];
this.charts = this.signals.map((s, i) => this.chart(s, i));
this.cap = 0;
}
rand(seed) { let a = seed * 7919 + 13; return () => { a = (a * 16807) % 2147483647; return (a & 0xfffff) / 0xfffff; }; }
chart(s, idx) {
const [e, t, p] = s.n, lo = Math.min(t, p), hi = Math.max(t, p), pad = (hi - lo) * 0.12;
const y = (v) => 320 - ((v - lo + pad) / (hi - lo + 2 * pad)) * 320;
const r = this.rand(idx + 3), n = 44, at = 24, w = 600 / n, span = Math.min(Math.abs(t - e), Math.abs(p - e));
const goal = s.end >= 0 ? e + (t - e) * s.end : p;
const c = { up: '', down: '', wickUp: '', wickDown: '', bars: [] }, yn = (q) => 1 - q / 160;
let v = e - (t - e) * 0.12;
for (let i = 0; i < n; i++) {
const base = i < at ? e + span * 0.55 * Math.sin(i * 0.42 + idx * 1.7) * (1 - i / at) : e + (goal - e) * ((i - at + 1) / (n - at));
let nx = i === n - 1 ? goal : base + (r() - 0.5) * span * 0.42;
nx = Math.max(lo, Math.min(hi, nx));
const a = y(v), b = y(nx), top = Math.min(a, b), h = Math.max(2, Math.abs(a - b)), x = i * w, k = nx >= v;
const wt = Math.max(3, top - r() * 14), wb = Math.min(317, top + h + r() * 14);
c[k ? 'up' : 'down'] += `M${(x + 2.4).toFixed(1)} ${top.toFixed(1)}h${(w - 4.8).toFixed(1)}v${h.toFixed(1)}h-${(w - 4.8).toFixed(1)}z`;
c[k ? 'wickUp' : 'wickDown'] += `M${(x + w / 2).toFixed(1)} ${wt.toFixed(1)}V${wb.toFixed(1)}`;
c.bars.push(yn(a), yn(b), yn(wb), yn(wt));
v = nx;
}
c.lv = [yn(y(t)), yn(y(e)), yn(y(p)), c.bars[c.bars.length - 3]]; c.bars = new Float32Array(c.bars);
const x0 = (at * w).toFixed(1);
c.lineT = `M${x0} ${y(t)}H606`; c.lineE = `M${x0} ${y(e)}H606`; c.lineS = `M${x0} ${y(p)}H606`;
return c;
}
buildFar(h) {
const { gl, mk, buf } = h, r = this.rand(63), P = 'precision highp float; ';
const quad = 'attribute vec4 a; varying vec2 v; void main(){ v=a.xy; gl_Position=vec4(a.xy,0.0,1.0); }';
const flat = P + 'varying vec4 c; void main(){ gl_FragColor=vec4(c.rgb*c.a,c.a); }';
const rot = 'vec3 turn(vec3 p,vec2 r){ float c=cos(r.x),s=sin(r.x); p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s); c=cos(r.y); s=sin(r.y); p.yz=vec2(p.y*c-p.z*s,p.z*c+p.y*s); return p; } float h1(float n){ return fract(sin(n*127.1)*43758.5453); } ';
const cam = 'uniform vec3 uCp,uCr,uCu,uCf; uniform vec2 uCs; uniform float uAsp; vec4 cam(vec3 p){ vec3 d=p-uCp; float z=dot(d,uCf); return vec4(dot(d,uCr)*1.7/uAsp+uCs.x*z,dot(d,uCu)*1.7+uCs.y*z,z*1.002-0.0801,z); } ';
h.progs.deep = mk(quad, P + `varying vec2 v; uniform float uAsp,uT,uTrip,uPan; uniform vec3 uTint,uTintB;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }
void main(){ vec2 q=vec2(v.x*uAsp,v.y); vec2 p=q*(0.75-0.12*sin(uTrip*0.21))+vec2(uT*0.006+uPan*0.85,-uTrip*0.07); float w=fbm(p*1.3+4.0),f=fbm(p+w*1.5),g=fbm(p*2.1-w+9.0);
vec3 c=vec3(0.012,0.017,0.02)+uTint*pow(f,2.2)*0.95+uTintB*pow(g,3.4)*1.25; c*=0.55+0.6*smoothstep(-0.9,0.9,v.x*0.6+0.35);
gl_FragColor=vec4(c+(h(gl_FragCoord.xy*0.137+fract(uT))-0.5)*0.008,1.0); }`);
const star = 'attribute vec4 a; attribute vec4 b; uniform float uAsp,uTrip,uT,uPx,uPan; varying vec4 c; vec2 at(float z,float z0){ float w=uAsp*6.2; return vec2((fract(a.x+uPan*1.7*z0/w)-0.5)*w,(a.y-0.5)*6.2)/z; } ';
h.progs.mote = mk(star + `void main(){ float z=mod(a.z*4.0-uTrip*0.34,4.0)+0.1; vec2 q=at(z,z); gl_Position=vec4(q.x/uAsp,q.y,0.0,1.0); float s=uPx*(0.0016+0.004*a.w*a.w*a.w)/z*2.0; float k=smoothstep(4.1,3.0,z)*smoothstep(0.1,0.4,z); gl_PointSize=clamp(s,1.0,40.0); c=vec4(a.w<0.1?vec3(1.0,0.6,0.42):vec3(0.8,0.95,0.97),k*min(1.0,1.6/max(s*0.22,1.0))*(0.35+0.65*a.w)*(0.75+0.25*sin(uT*1.5+a.x*60.0))); }`,
P + 'varying vec4 c; void main(){ float d=length(gl_PointCoord-0.5); float k=smoothstep(0.5,0.36,d); gl_FragColor=vec4(c.rgb*c.a*k,1.0); }');
h.progs.orb = mk(quad, P + `varying vec2 v; uniform float uAsp,uWarm,uBurst,uSee,uDusk; uniform vec4 uGlobe; void main(){ float d=length(vec2(v.x*uAsp,v.y)-uGlobe.xy),R=uGlobe.z; float s=smoothstep(R*1.003+0.003,R*0.998,d); float e=max(d-R,0.0)/(0.05+R*0.12); vec3 g=mix(vec3(0.36,0.62,0.62)*exp(-e*2.6)*0.75+vec3(0.8,1.0,0.98)*exp(-e*16.0)*0.5,vec3(1.0,0.3,0.09)*exp(-e*3.4)*0.5+vec3(1.0,0.72,0.5)*exp(-e*18.0)*0.7,uDusk); float up=0.35+0.65*smoothstep(-0.6,0.9,(v.y-uGlobe.y)/max(d,0.001)); if(uWarm>0.5){ vec3 h=vec3(1.0,0.34,0.12)*exp(-e*1.7)*(0.55+uBurst*0.7)+vec3(1.0,0.78,0.55)*exp(-e*12.0)*(0.5+uBurst); vec3 in0=(vec3(1.0,0.6,0.34)*(0.55+uBurst)+vec3(1.0,0.75,0.5)*smoothstep(R,0.0,d)*0.7)*smoothstep(0.1,0.9,uBurst); gl_FragColor=vec4((h*(1.0-s)+in0*s)*uSee,s*uSee*(1.0-uBurst*0.9)); return; }
gl_FragColor=vec4(g*(1.0-s)*up*(0.4+0.6*smoothstep(0.02,0.3,R)),s); }`);
h.progs.globe = mk(P + `attribute vec4 a; attribute vec4 b; uniform vec4 uGlobe; uniform float uAsp,uPulse,uTouch,uSee,uWarm,uBurst; uniform vec2 uPt; float hs(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); } varying vec4 c;
const float TL=0.5; vec3 at(float la,float lo){ vec3 p=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo)); float s=sin(TL),k=cos(TL); return vec3(p.x,p.y*k-p.z*s,p.z*k+p.y*s); }
void main(){ float lo=a.x+uGlobe.w; vec3 m=at((a.y+a.z)*0.5,lo); vec2 sp=uGlobe.xy+m.xy*uGlobe.z; float d=length(sp-uPt); float lift=uTouch*exp(-d*d*16.0); float ring=length(sp-uGlobe.xy-vec2(0.0,uGlobe.z)); float wv=uPulse>0.0?exp(-pow((ring-uPulse*2.6)/0.16,2.0))*(1.0-uPulse*0.7):0.0; lift=max(lift,wv);
float wk=b.z; float la=mix(a.y-(wk>0.5?0.008:0.0),a.z+(wk>0.5?0.008:0.0)+lift*0.05,b.y); vec3 p=at(la,lo+b.x*(wk>0.5?0.0011:0.0048)/max(cos(la),0.25)); p*=1.0+lift*0.045*(0.3+b.y); float r9=hs(vec2(a.x,floor(a.y*15.1))); float bu=max(uBurst*1.5-r9*0.5,0.0); if(uWarm>0.5){ float far=bu*bu*(0.5+r9*2.6); p+=m*far; p.y-=bu*bu*0.7*r9; p.xy/=max(1.0-max(m.z,0.0)*min(far*0.3,0.75),0.2); }
vec2 q=uGlobe.xy+p.xy*uGlobe.z; gl_Position=vec4(q.x/uAsp,q.y,0.0,1.0); float lit=clamp(0.15+0.8*(m.y*0.85-m.x*0.35+m.z*0.15),0.0,1.0);
vec3 k=a.w>0.5?vec3(0.72,1.0,0.96):vec3(1.0,0.45,0.25); k=mix(k,vec3(0.9,1.0,0.99),lift*0.5); if(uWarm>0.5) k=mix(vec3(1.0,0.34+0.3*r9,0.16+0.12*r9),vec3(1.0,0.85,0.7),lift*0.6); c=vec4(k,mix(step(0.02,p.z)*smoothstep(0.02,0.16,m.z),1.0-smoothstep(0.6,1.4,bu),uWarm*smoothstep(0.0,0.3,bu))*(mix(lit*0.85,0.75,uWarm*0.6)+lift*0.8)*mix(0.16,1.0,smoothstep(0.05,0.7,uGlobe.z))*uSee); }`, flat);
h.progs.bars = mk(P + rot + cam + `attribute vec4 a; attribute vec4 b; uniform vec4 uTo[44]; uniform float uForm,uT; varying vec4 c; varying vec3 n; varying float dz;
void main(){ int i=int(a.w+0.5); float id=a.w; vec4 q=uTo[i]; float r1=h1(id+3.1),r2=h1(id+9.7),r3=h1(id+17.3); float f=clamp(uForm*1.9-r1*0.9,0.0,1.0); f=f*f*(3.0-2.0*f); float sc=1.0-f;
bool wk=b.w>0.5; float lo=wk?min(q.z,q.w):min(q.x,q.y),hi=wk?max(q.z,q.w):max(q.x,q.y); float hw=1.6/44.0*(wk?0.075:0.68);
vec3 t=a.xyz*vec3(hw,max((hi-lo)*0.425,0.005),wk?hw:hw*1.5); float w=sc*(5.0+r2*7.0)+sc*uT*0.4; t=turn(t,vec2(w,w*0.7)); n=turn(b.xyz,vec2(w,w*0.7));
vec3 p=vec3(((id+0.5)/22.0-1.0)*1.6,(lo+hi)*0.425,0.0)+t+vec3(r1-0.5,r2-0.5,r3-0.2)*sc*vec3(5.0,4.0,9.0); gl_Position=cam(p); dz=gl_Position.w;
c=vec4(q.y>=q.x?vec3(0.7,1.0,0.95):vec3(1.0,0.43,0.22),smoothstep(0.0,0.3,f)*smoothstep(0.04,0.16,dz)*exp(-dz*0.035)); }`,
P + 'varying vec4 c; varying vec3 n; varying float dz; uniform vec3 uCf; void main(){ if(c.a<0.02) discard; vec3 N=normalize(n); float l=0.3+0.55*max(dot(N,normalize(vec3(-0.35,0.7,0.6))),0.0)+0.5*pow(1.0-abs(dot(N,uCf)),2.0); gl_FragColor=vec4(c.rgb*l*c.a,c.a); }');
h.progs.beam = mk(P + cam + `attribute vec4 a; uniform vec4 uLv; uniform float uForm,uX0,uGx; varying vec4 c; varying vec2 e; void main(){ float k=a.z; float y=(k<0.5?uLv.x:k<1.5?uLv.y:k<2.5?uLv.z:uLv.w)*0.85; float f=smoothstep(0.55,1.0,uForm); vec3 p;
if(k<2.5){ p=vec3(mix(uX0,uX0+(1.76-uX0)*f,a.x),y+a.y*0.034,0.0); e=vec2(a.x*60.0,a.y); c=vec4(k<0.5?vec3(0.72,1.0,0.96):k<1.5?vec3(0.93,0.96,0.95):vec3(1.0,0.45,0.25),f); }
else { p=vec3((43.5/22.0-1.0)*1.6,y,0.0)+(uCr*(a.x*2.0-1.0)+uCu*a.y)*0.14-uCf*0.05; e=vec2(a.x*2.0-1.0,a.y); c=vec4(vec3(0.95,1.0,0.99),f+2.0); }
gl_Position=cam(p); if(gl_Position.w<0.05) c.a=0.0; }`,
P + 'varying vec4 c; varying vec2 e; uniform float uT; void main(){ float a; if(c.a>1.5){ float d=length(e),q=fract(uT*0.6); a=(exp(-d*d*60.0)*1.6+exp(-pow((d-q)/0.07,2.0))*(1.0-q)*0.7*step(d,1.0))*(c.a-2.0); } else { float d=abs(e.y); a=(smoothstep(0.2,0.08,d)*0.95+exp(-d*4.5)*0.35*(1.0-d))*c.a*(c.r>0.9&&c.g>0.9?step(0.45,fract(e.x*0.5)):1.0); } gl_FragColor=vec4(c.rgb*a,1.0); }');
h.progs.gate = mk(P + cam + `attribute vec4 a; attribute vec4 b; uniform vec4 uGate; uniform float uT,uLay,uHot; varying vec4 c; varying float e; void main(){ float ly=a.w; float x=uGate.x+ly*0.42; float an=a.x+uT*0.09*(mod(ly,2.0)<0.5?1.0:-1.0); float R=uGate.z; vec3 p; e=a.y; vec3 k=uHot>0.5?vec3(0.7,1.0,0.95):vec3(1.0,0.43,0.22); float al=uGate.w*step(ly,uLay)*(1.0-ly*0.24);
if(a.z<0.5){ float r=R+a.y*0.055; p=vec3(x,uGate.y+sin(an)*r,cos(an)*r); al*=1.3; }
else { float r=R+0.04+b.z+(b.w>0.5?b.x*(b.y+0.06)-0.03:b.x*b.y); an+=a.y*(b.w>0.5?0.0014:0.017)*0.45/R; p=vec3(x,uGate.y+sin(an)*r,cos(an)*r); e=2.0; al*=0.8; }
gl_Position=cam(p); float z=gl_Position.w; c=vec4(k,al*smoothstep(0.03,0.2,z)*exp(-z*0.04)); }`,
P + 'varying vec4 c; varying float e; void main(){ float d=abs(e); float a=e>1.5?1.0:smoothstep(0.22,0.1,d)*1.5+exp(-d*4.0)*0.5*(1.0-d); gl_FragColor=vec4(c.rgb*c.a*a,1.0); }');
// a story picture made of particles: colour from the picture, relief from its depth map
h.progs.pix = mk(P + `attribute vec4 a; attribute vec4 b; uniform sampler2D uTexD; uniform vec4 uBox; uniform vec2 uRot,uPt; uniform float uAsp,uT,uF,uBurst,uPx,uA0,uA1,uRows,uSee; varying vec4 c; varying vec4 q;
void main(){ float r1=a.z,r2=a.w,r3=b.x,r4=b.y; float k=clamp(uF*1.75-r1*0.75,0.0,1.0); k=k*k*(3.0-2.0*k); float d=mix(texture2D(uTexD,vec2((uA0+a.x)/5.0,a.y)).r,texture2D(uTexD,vec2((uA1+a.x)/5.0,a.y)).r,k);
vec2 h=vec2(a.x*2.0-1.0,1.0-a.y*2.0); vec3 H=vec3(h.x*1.2,h.y,(d-0.35)*0.95); H.xy*=1.0-(d-0.35)*0.16; H.z+=0.02*sin(uT*1.3+a.x*9.0+a.y*7.0);
float e=min(min(a.x,1.0-a.x)*1.2,min(a.y,1.0-a.y)); float lo=smoothstep(0.075,0.0,e+(r2-0.5)*0.11); float t=fract(uT*(0.05+0.06*r4)+r3); H.xy+=normalize(h+vec2(r3-0.5,r4-0.5))*lo*t*0.42; H.z+=lo*t*(r4-0.3)*0.7;
float b1=clamp(uBurst*1.7-r2*0.7,0.0,1.0); b1=b1*b1*(3.0-2.0*b1); float bl=max(pow(max(sin(3.14159*k),0.0),0.75),b1);
float rad=0.1+1.45*pow(r3,0.75),an=floor(r4*3.0)*2.0944+rad*2.7+(r2-0.5)*(0.34+0.34/rad)-uT*0.35/(0.35+rad)-uF*5.0; vec3 G=vec3(cos(an)*rad,(r1-0.5)*0.16*(1.6-rad),sin(an)*rad); G=vec3(G.x*0.95-G.y*0.3,G.y*0.84+G.z*0.46+G.x*0.24,G.z*0.8-G.y*0.46); G+=(vec3(r1,r4,r2)-0.5)*0.1;
vec3 p=mix(H,G*(1.0+b1*0.6),bl); vec2 s0=uBox.xy+p.xy*uBox.w; vec2 dd=s0-uPt; float l=length(dd),f=exp(-l*l*30.0); p.xy+=dd/max(l,0.02)*f*(0.1+0.3*r2)*(0.5+0.5*bl); p.z+=f*(0.15+0.75*r1);
float cy=cos(uRot.x),sy=sin(uRot.x); p.xz=vec2(p.x*cy+p.z*sy,p.z*cy-p.x*sy); cy=cos(uRot.y); sy=sin(uRot.y); p.yz=vec2(p.y*cy-p.z*sy,p.z*cy+p.y*sy);
float w=3.1/max(3.1-p.z,0.3); vec2 o=uBox.xy+p.xy*uBox.w*w; gl_Position=vec4(o.x/uAsp,o.y,-p.z*0.3,1.0); float free=clamp(max(max(bl*1.6,lo*t*3.0),f*1.3),0.0,1.0); float z=2.0*uBox.w*uPx/uRows*w; gl_PointSize=max(z*mix(1.32,0.62+0.7*r4,free),1.0);
q=vec4(a.xy,mix(1.32/uRows,0.0,free),free); c=vec4(k,(1.0-lo*t)*(1.0-0.55*bl*step(0.45,r1))*uSee,1.0+0.9*bl+f*0.5,r1); if(c.y<0.02) gl_Position=vec4(9.0); }`,
P + 'varying vec4 c; varying vec4 q; uniform sampler2D uTex,uTexB; void main(){ vec2 g=gl_PointCoord-0.5; if(length(g)>mix(0.75,0.5,q.w)) discard; vec2 u=clamp(q.xy+g*q.z*vec2(0.8333,1.0),0.002,0.998); vec3 k=mix(texture2D(uTex,u).rgb,texture2D(uTexB,u).rgb,c.x); k=pow(k,vec3(0.94))*1.12*c.z+vec3(0.02,0.05,0.055)*(c.z-1.0); vec3 star=c.w<0.3?vec3(1.0,0.46,0.22):c.w<0.62?vec3(0.36,0.95,0.92):vec3(0.55,0.72,1.0); float gal=clamp((c.z-1.25)*1.5,0.0,1.0); k=mix(k,star*(0.35+1.5*dot(k,vec3(0.4))),gal*0.75); float a=min(c.y,1.0); gl_FragColor=vec4(k*a,a); }');
// a red giant at the end of its life: it boils and sheds shells, then collapses into a pulsar that keeps sending
h.progs.giant = mk(quad, P + `varying vec2 v; uniform vec4 uGlobe; uniform vec2 uPt; uniform float uAsp,uT,uBurst,uSee,uPul,uPx; float h3(vec3 p){ p=fract(p*vec3(0.1031,0.1030,0.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); vec2 e=vec2(1,0); return mix(mix(mix(h3(i),h3(i+e.xyy),f.x),mix(h3(i+e.yxy),h3(i+e.xxy),f.x),f.y),mix(mix(h3(i+e.yyx),h3(i+e.xyx),f.x),mix(h3(i+e.yxx),h3(i+e.xxx),f.x),f.y),f.z); }
float f3(vec3 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=a*n3(p); p=p*2.03+vec3(3.1,1.7,5.3); a*=0.5; } return s; }

void main(){ vec2 q=vec2(v.x*uAsp,v.y)-uGlobe.xy; float S=uGlobe.z,b=uBurst,L=length(q); vec2 dir=q/max(L,1e-4); float beat=0.5+0.5*sin(uT*0.8)*sin(uT*0.31+1.0);
float fallin=smoothstep(0.26,0.46,b); float Rr=S*mix(1.0+0.1*smoothstep(0.0,0.26,b)+0.012*beat,0.05,fallin); float l=L/Rr; float aa=1.5/(Rr*uPx); vec3 c=vec3(0.0); float al=0.0; vec2 m=q+uGlobe.xy-uPt; float heat=exp(-dot(m,m)*16.0/(S*S+0.02)*0.25);
float alive=1.0-fallin;
if(l<1.0+aa&&alive>0.01){ float z=sqrt(max(1.0-l*l,0.0)); vec3 n=vec3(q/Rr,z); float a=uGlobe.w,cs=cos(a),sn=sin(a); n=vec3(n.x*cs+n.z*sn,n.y,n.z*cs-n.x*sn); vec3 w=vec3(uT*0.03,-uT*0.045,uT*0.02);
float big=f3(n*2.1+w+7.0); float cell=f3(n*5.2+big*2.6-w*2.0); float r=1.0-abs(2.0*f3(n*4.0+cell*1.5+w)-1.0); float vein=pow(r,7.0); float fine=n3(n*26.0+cell*5.0-w*9.0);
float T=0.5+1.15*(cell-0.42)+0.55*(big-0.45)+0.5*vein+0.16*(fine-0.5)+0.1*beat; T+=0.34*pow(1.0-z,2.2)+0.55*heat+0.62*smoothstep(0.12,0.3,b); T=max(T,0.36);
c=vec3(1.0,0.17,0.03)*T*1.02+vec3(1.0,0.56,0.17)*pow(T,2.6)*0.62+vec3(0.6,0.75,1.0)*pow(max(T-1.15,0.0),2.0)*0.8; c*=0.62+0.38*smoothstep(0.0,0.75,z)+0.3*pow(1.0-z,4.0); al=smoothstep(1.0+aa,1.0-aa,l); c*=al; }
float o=max(l-1.0,0.0); if(alive>0.01&&o<3.4){ float tg=f3(vec3(dir*2.3,o*1.5-uT*0.16)+3.0); float tf=f3(vec3(dir*6.5,o*3.4-uT*0.42)); float lick=exp(-o/(0.02+0.42*pow(tg,2.5)+0.1*heat))*(0.35+1.25*tf); vec3 g=vec3(1.0,0.24,0.05)*(lick*0.95+exp(-o*4.2)*0.34+exp(-o*1.35)*0.13)+vec3(1.0,0.7,0.34)*exp(-o*26.0)*0.6*(0.6+tf);
for(int i=0;i<3;i++){ float ph=fract(uT*0.035+float(i)/3.0); float wb=f3(vec3(dir*1.7+float(i)*5.0,uT*0.04)); float rr=1.05+ph*1.75+(wb-0.45)*0.5*ph; float fil=pow(f3(vec3(dir*5.0+float(i)*9.0,l*2.2-uT*0.06)),2.0)*3.0; float d=(l-rr)/(0.025+0.09*ph); g+=mix(vec3(1.0,0.36,0.12),vec3(0.72,0.2,0.2),ph)*exp(-d*d)*fil*(1.0-ph)*(1.0-ph)*smoothstep(0.0,0.12,ph)*0.62; }
c+=g*(1.0-al)*alive*(1.0+1.6*smoothstep(0.1,0.3,b)); }
float fl=exp(-pow((b-0.47)/0.075,2.0)); c+=vec3(1.0,0.86,0.74)*fl*(exp(-L*L*3.0)*1.5+0.05)+vec3(1.0,0.62,0.4)*fl*exp(-abs(q.y)*46.0)*exp(-abs(q.x)*1.1)*1.1;
float k=smoothstep(0.42,1.0,b); if(k>0.0){ float rn=S*(0.22+1.75*k); float w1=f3(vec3(dir*1.9,k*1.2+2.0)),w2=f3(vec3(dir*4.6+w1*2.0,L/S*2.4-uT*0.05)); float d=(L-rn*(0.5+1.05*w1))/(S*(0.07+0.24*k)); float sh=exp(-d*d); float in1=smoothstep(rn*1.1,0.0,L)*pow(w2,1.5)*1.3; vec3 ng=mix(vec3(0.18,0.72,0.72),vec3(1.0,0.3,0.1),smoothstep(-0.7,0.9,d))*(sh*pow(w2,1.6)*2.6+in1*0.8); c+=ng*(0.24+0.76*(1.0-k)); }
if(uPul>0.0){ float a=uT*1.15; vec2 ax=vec2(cos(a),sin(a)*0.3+cos(a)*0.24); float ln=length(ax); ax/=max(ln,0.05); float u=abs(dot(q,ax)),w=abs(q.x*ax.y-q.y*ax.x); float bw=0.006+u*(0.05+0.05*(1.0-ln)); float bm=exp(-w*w/(bw*bw))*exp(-u*0.85)*smoothstep(0.0,0.06,u)*(0.35+0.65*ln); float face=pow(abs(sin(a)),14.0); vec3 pc=vec3(0.66,1.0,0.97); c+=pc*uPul*(bm*0.62+exp(-L*46.0)*2.2+exp(-L*9.0)*(0.22+0.4*face)+exp(-abs(q.y)*90.0)*exp(-abs(q.x)*5.0)*face*0.7);
float ph=fract(a/3.14159-0.5); float rd=(L-ph*2.3)/0.012; c+=pc*uPul*exp(-rd*rd)*(1.0-ph)*(1.0-ph)*0.3; }
gl_FragColor=vec4(c*uSee,al*alive*uSee); }`);
// a curtain of light whose lower edge moves like a price
h.progs.veil = mk(quad, P + `varying vec2 v; uniform vec2 uPt; uniform float uAsp,uT,uPx,uOn,uTall,uPulse,uPan;
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
float hem(float x,float k){ return (nn(vec2(x*0.85+k*7.0-uT*0.03,k+uT*0.035))-0.5)*0.42+(nn(vec2(x*2.6+k*3.0+uT*0.05,k*5.0+uT*0.06))-0.5)*0.13+(nn(vec2(x*9.0-uT*0.09,k*2.0+uT*0.16))-0.5)*0.028; }
void main(){ vec2 p=vec2(v.x*uAsp,v.y); vec3 c=vec3(0.0); vec2 m=p-uPt; float near=exp(-m.x*m.x*7.0)*exp(-max(abs(m.y)-0.2,0.0)*4.0);
for(int i=0;i<3;i++){ float k=float(i),dp=1.0-k*0.3; float x=p.x*(1.0+k*0.35)+k*1.7+uPan*0.2; x+=0.05*sin(p.y*4.0+uT*0.22+k*2.0+x*1.3); float y0=(uTall>0.5?0.52:0.2)+k*0.1+p.x*0.07+hem(x,k+1.0)-0.03*near*(1.0-k*0.4); float h=p.y-y0;
float fold=pow(nn(vec2(x*1.5+uT*0.045,k*3.0+uT*0.05)),1.6)*1.5+0.12; float ray=nn(vec2(x*24.0+uT*0.2,k+uT*0.13))*0.55+nn(vec2(x*62.0-uT*0.3,k*2.0+uT*0.2))*0.45; float id=floor(x*26.0); float cx=abs(fract(x*26.0)-0.5); float r1=hh(vec2(id,k+3.0)); float col=smoothstep(0.36,0.2,cx)*step(0.62,r1)*(0.55+0.45*sin(uT*(0.5+r1)+r1*40.0));
float len=(0.1+0.42*fold)*(0.45+0.95*ray); float up=smoothstep(-0.004-0.05*k,0.012+0.05*k,h)*exp(-max(h,0.0)/len*1.9); float lit=fold*(0.35+0.9*ray)+col*0.32*fold; lit*=1.0+near*1.5;
float wv=uPulse>0.0?exp(-pow((p.x+uAsp*1.2-uPulse*uAsp*2.6)/0.2,2.0))*(1.0-uPulse*0.4):0.0; lit+=wv*(0.7+ray);
float q=clamp(h/(len*1.5),0.0,1.0); vec3 hue=mix(vec3(0.62,1.0,0.93),vec3(0.1,0.5,0.52),smoothstep(0.0,0.4,q)); hue=mix(hue,vec3(0.95,0.36,0.18),smoothstep(0.12,0.62,q)*0.95*smoothstep(0.3,0.62,nn(vec2(x*0.9+9.0,k)))); c+=hue*up*lit*dp*0.62;
float ln=exp(-pow(h/(0.0035+0.004*k),2.0)); c+=vec3(0.75,1.0,0.96)*ln*(0.2+0.8*fold)*dp*(k<0.5?0.75:0.0)*(1.0+near+wv*2.0); c+=vec3(0.16,0.5,0.5)*exp(-abs(h)*7.0)*fold*dp*0.13; }
float open9=smoothstep(0.0,0.55,uOn*1.6-abs(p.x)/uAsp*0.6); c*=open9; c=1.0-exp(-c*1.25); gl_FragColor=vec4(c*uOn,1.0); }`);
h.progs.shard = mk(P + rot + `attribute vec4 a; attribute vec4 b; uniform float uAsp,uT,uTrip,uEmber,uAmt,uPan; uniform vec2 uPt; varying vec4 c; varying vec3 n;
void main(){ float id=a.w; float r1=h1(id+1.3),r2=h1(id+5.9),r3=h1(id+11.2),r4=h1(id+23.0); float z=mod(r2*7.0-uTrip*(0.75+r3*0.5)-uT*0.03,7.0)+0.22; float an=r1*6.2832+uTrip*0.05; float ra=0.55+r3*r3*2.6; vec2 o=vec2(cos(an)*ra*max(uAsp*0.8,0.6),sin(an)*ra)*1.7/z;
vec2 d=o-uPt; float l=length(d); o+=d/max(l,0.01)*0.16*exp(-l*l*14.0); bool wk=b.w>0.5; vec3 t=a.xyz*(wk?vec3(0.0032,0.085+0.09*r4,0.0032):vec3(0.02,0.03+0.075*r4,0.02)); vec2 w=vec2(uT*(0.2+r4*0.4)+r1*6.0,uT*0.17+r2*6.0+uTrip*0.4); t=turn(t,w); n=turn(b.xyz,w);
vec2 q=o+t.xy*1.7/z; gl_Position=vec4(q.x/uAsp,q.y,(z-t.z)*0.13,1.0); c=vec4(r4<mix(0.5,0.95,uEmber)?vec3(1.0,0.45,0.25):vec3(0.72,1.0,0.96),(0.3+0.5*r3)*step(id,uAmt*90.0)*smoothstep(7.0,4.0,z)*smoothstep(0.22,0.6,z)); }`,
P + 'varying vec4 c; varying vec3 n; void main(){ if(c.a<0.01) discard; vec3 N=normalize(n); float l=0.25+0.7*max(dot(N,normalize(vec3(-0.45,0.7,0.6))),0.0); gl_FragColor=vec4(c.rgb*l*c.a,c.a); }');
// geometry
const box = [], F = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
for (const [x, y, z] of F) for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) box.push([x || (y ? s : z ? s : 0), y || (x ? s : z ? t : 0), z || (x || y ? t : 0), x, y, z]);
const boxes = (n) => { const o = []; for (let i = 0; i < n; i++) for (const w of [0, 1]) for (const q of box) o.push(q[0], q[1], q[2], i, q[3], q[4], q[5], w); return buf(o); };
h.geo.bars = boxes(44); h.geo.shard = boxes(90);
const m = []; for (let i = 0; i < 2600; i++) m.push(r(), r(), r(), r(), 0, 0, 0, 0); h.geo.mote = buf(m);
const gt = []; for (let y = 0; y < 3; y++) { for (let i = 0; i < 96; i++) for (const [u, x] of [[i, -1], [i + 1, -1], [i + 1, 1], [i, -1], [i + 1, 1], [i, 1]]) gt.push(u / 96 * 6.283185, x, 0, y, 0, 0, 0, 0); let q = 0.04; for (let i = 0; i < 84; i++) { const nx = 0.02 + r() * 0.07, lo = Math.min(q, nx), hh = Math.max(0.014, Math.abs(nx - q)); for (const w of [0, 1]) for (const [x, k] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) gt.push(i / 84 * 6.283185, x, 1, y, k, hh, lo, w); q = nx; } } h.geo.gate = buf(gt);
const grid = (X, Y) => { const o = []; for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) o.push((x + 0.5) / X, (y + 0.5) / Y, r(), r(), r(), r(), 0, 0); return buf(o); };
h.geo.pix = grid(300, 250); h.geo.pixs = grid(204, 170); h.shots = [];
[...this.shots.map((q) => q[0]), '/images/home/depth-atlas.png'].forEach((u, i) => { h.shots[i] = null; fetch(u).then((q) => q.blob()).then((b) => createImageBitmap(b)).then((im) => { const x = h.tex2(gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); h.shots[i] = x; if (h.shots.every(Boolean)) { this.stale = true; if (this.mq && this.mq.matches) { if (typeof this.stills === 'function') this.stills(); else if (typeof this.redrawStill === 'function') this.redrawStill(); } } }).catch(() => 0); });

const bm = []; for (let k = 0; k < 4; k++) for (const [x, y] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) bm.push(x, y, k, 0, 0, 0, 0, 0); h.geo.beam = buf(bm);
const g = []; for (let b = 0; b < 38; b++) { const la = (-60 + b * 3.8) * Math.PI / 180, n = Math.round(300 * Math.cos(la)); let v = 0; for (let i = 0; i < n; i++) { const u = i / n * 6.2832, w = 0.014 * Math.sin((2 + b % 3) * u + b) + 0.009 * Math.sin((5 + b % 4) * u + b * 2) + (r() - 0.5) * 0.044; for (const k of [0, 1]) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) g.push(u, la + Math.min(v, w), la + Math.max(v, w, Math.min(v, w) + 0.006), w > v ? 1 : 0, x, y, k, 0); v = w; } } h.geo.globe = buf(g);

}
drawFar(h, t, run, W, H, s, bind) {
const ss2 = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const { gl } = h, base = this.snap ? this.snap.el : null, a = this.way = this.scout(H), asp = W / H, v = this.views, m = this.snap ? [0.25, -0.1] : this.mouse || [0, 0], pt = this.pt && !this.snap && !this.away && !(this.touch && t - (this.last || 0) > 0.7) ? [this.pt[0], this.pt[1]] : [9, 9];
const dk = a.end || 0, hue = (x, y) => x.map((q, i) => q + (y[i] - q) * dk), T = [[0.1, 0.3, 0.33], [0.1, 0.17, 0.34], [0.5, 0.13, 0.06], hue([0.09, 0.3, 0.32], [0.2, 0.07, 0.07])], B = [[0.26, 0.2, 0.2], [0.13, 0.34, 0.4], [0.62, 0.24, 0.1], [0.07, 0.15, 0.16]], w = a.w, sum = Math.max(0.35, w[0] + w[1] + w[2] + w[3]), mixc = (C) => [0, 1, 2].map((k) => w.reduce((o, x, i) => o + x * C[i][k], 0.06) / sum);
const X = { uTrip: a.trip, uTint: mixc(T), uTintB: mixc(B), uPt: pt, uEmber: w[2], uAmt: Math.min(1, 0.22 + 0.2 * w[0] + w[2] * 0.8) * (1 - 0.9 * (a.end || 0)) * (asp < 0.8 ? 0.5 : 1) * (1 - 0.7 * w[1]), uSee: 1, uPan: (this.fly ? this.fly.pan : 0) + (this.gg || 0) * 0.5 };
gl.disable(gl.BLEND); run('deep', 'quad', gl.TRIANGLES, 0, X);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); run('mote', 'mote', gl.POINTS, asp < 1 ? 1100 : 0, X);
if (a.in[2] > 0.001 && a.gone < 0.999) {
const k = a.in[2], b = a.fall, tall = asp < 0.8, f = a.beam, S = (tall ? 0.36 : Math.min(0.56, asp * 0.33)) * (0.25 + 0.75 * k), c = [(tall ? 0.04 * (1 - f) : asp * (0.42 + 0.08 * f)) + m[0] * 0.05 + (1 - k) * 0.2, (tall ? 0.3 - 1.0 * f : 0.08 - 0.02 * f) - m[1] * 0.04 + Math.sin(t * 0.5) * 0.012 + a.gone * 0.7], q = { ...X, uGlobe: [c[0], c[1], S, t * 0.05], uBurst: b, uPul: ss2(0.62, 0.95, b) * (1 + (this.wave0 ? 2.2 * Math.exp((this.wave0 - t) * 2.2) : 0)), uSee: k * (1 - a.gone) };
gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); run('giant', 'quad', gl.TRIANGLES, 0, q);
const g = ss2(0.44, 1.15, b); if (g > 0.001 && f < 0.98) { gl.blendFunc(gl.ONE, gl.ONE); run('globe', 'globe', gl.TRIANGLES, 0, { ...q, uGlobe: [c[0], c[1], S * 0.8, t * 0.05 + b * 0.5], uWarm: 1, uBurst: 0.42 + g * 1.2, uTouch: 0, uPulse: 0, uSee: k * ss2(0.44, 0.52, b) * (1 - ss2(0.6, 1, b)) }); }
}
const L = a.land;
if (L > 0.001) { gl.blendFunc(gl.ONE, gl.ONE); run('veil', 'quad', gl.TRIANGLES, 0, { ...X, uOn: L, uTall: asp < 0.8 ? 1 : 0, uPulse: 0 }); }
gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); run('shard', 'shard', gl.TRIANGLES, 0, X);
if (w[1] > 0.001 && this.shown3(h)) {
const e = v.pics.getBoundingClientRect(), z = base ? base.getBoundingClientRect() : { left: 0, top: 0 }, tall = asp < 0.8, hh = tall ? Math.min(e.width / H / 1.2, e.height / H * 1.2) : e.height / H, g = this.snap ? (this.state ? this.state.story : 0) : this.gg || 0, n = Math.min(4, Math.floor(g + 0.0005)), f = Math.max(0, g - n), n1 = Math.min(4, n + 1), mid = Math.sin(Math.PI * f);
gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); bind(h.shots[n], 0); bind(h.shots[n1], 1); bind(h.shots[5], 2); gl.activeTexture(gl.TEXTURE0);
run('pix', tall ? 'pixs' : 'pix', gl.POINTS, 0, { ...X, uTex: 0, uTexB: 1, uTexD: 2, uBox: [((e.left - z.left + e.width / 2) * 2 - W) / H, (H - (e.top - z.top + e.height / 2) * 2) / H, 0, hh], uF: f, uBurst: this.snap ? 0 : Math.max(1 - a.in[1], a.out[1]), uA0: n, uA1: n1, uRows: tall ? 170 : 250, uRot: [m[0] * 0.42 + Math.sin(t * 0.35) * 0.09 - 0.05, -m[1] * 0.2 + Math.sin(t * 0.27) * 0.04 - mid * 0.1], uSee: Math.min(1, w[1] * 3) });
}
const r = this.fly;
if (r && w[0] > 0.001) {
const g = a.in[0], Z = { ...X, uCp: r.P, uCr: r.R, uCu: r.U, uCf: r.F, uCs: r.S, uForm: r.form, 'uTo[0]': this.charts[r.i].bars, uLv: this.charts[r.i].lv, uX0: r.X0, uGx: r.GX }, bad = this.signals[r.i].end < 0;
gl.disable(gl.DEPTH_TEST); if (this.moon && this.moon.al > 0.01) { const o = this.moon; bind(h.tiles.tex); run('lens', 'unit', gl.TRIANGLES, 0, { uTex: 0, uBox: [o.X, o.Y, o.R * 1.5], uCell: [3, 2], uBlr: 0.035, uA: o.al, uDim: 0.5 }); }
gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); run('bars', 'bars', gl.TRIANGLES, 0, Z);
gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); run('beam', 'beam', gl.TRIANGLES, 0, Z);
const f = Math.max(0, r.form * 2 - 1) * g; run('gate', 'gate', gl.TRIANGLES, 0, { ...Z, uGate: [r.GX, r.gy, 0.45, f * (0.28 + 0.72 * r.go)], uLay: 2, uHot: bad ? 0 : 1 }); run('gate', 'gate', gl.TRIANGLES, 0, { ...Z, uGate: [r.X0, r.y(1), 0.17, f * 0.4], uLay: 0, uHot: 1 }); gl.depthMask(true);
}
gl.disable(gl.DEPTH_TEST);
}
route(i, s, asp, m, t) {
const tall = asp < 0.8, c = this.charts[i], y = (k) => c.lv[k] * 0.85, gy = this.signals[i].end < 0 ? y(2) : y(0), GX = 2.45, d = Math.PI / 180;
const K = tall ? [[0, -0.6, 0.6, 16, 0, 0], [0.26, -3.5, 0.5, 3.5, 45, -4], [0.52, -3, 0.42, 3, 47, -4]] : [[0, -1.2, 0.7, 16, 0, 0], [0.26, -1.35, 0.42, 2.6, 24, -4], [0.5, -1.36, 0.36, 2.36, 25, -4]];
K.push([0.7, -0.62, y(1) + 0.3, tall ? 0.6 : 0.72, 70, -5], [0.84, 1.15, (y(3) + gy) / 2 + 0.1, 0.42, 84, (gy - y(3)) * 9], [0.93, GX, gy, 0, 90, 0], [1, GX + 1.6, gy, 0, 90, 0]);
if (!tall) { const f = Math.max(1, 2 / asp); for (const k of [1, 2]) { K[k][1] = 0.35 + (K[k][1] - 0.35) * f; K[k][3] *= f; } }
let j = 0; while (j < K.length - 2 && s > K[j + 1][0]) j++;
const A = K[j], B = K[j + 1], h = B[0] - A[0], u = (s - A[0]) / h, tan = (q, k) => { const a = K[Math.max(0, q - 1)], b = K[Math.min(K.length - 1, q + 1)]; let g = (b[k] - a[k]) / (b[0] - a[0]); if (k < 4) { const l = q ? (K[q][k] - K[q - 1][k]) / (K[q][0] - K[q - 1][0]) : g, r = q < K.length - 1 ? (K[q + 1][k] - K[q][k]) / (K[q + 1][0] - K[q][0]) : g; g = l * r <= 0 ? 0 : 2 * l * r / (l + r); } return g; };
const v = [1, 2, 3, 4, 5].map((k) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * A[k] + (u3 - 2 * u2 + u) * h * tan(j, k) + (3 * u2 - 2 * u3) * B[k] + (u3 - u2) * h * tan(j + 1, k); });
const ss = (a, b) => { const k = Math.max(0, Math.min(1, (s - a) / (b - a))); return k * k * (3 - 2 * k); }, hold = ss(0.08, 0.26) * (1 - ss(0.54, 0.7)), bank = Math.sin(Math.PI * ss(0.54, 0.9)) * -0.2;
const yaw = v[3] * d + m[0] * 0.05, pit = v[4] * d + m[1] * 0.03, F = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), -Math.cos(yaw) * Math.cos(pit)], R0 = [Math.cos(yaw), 0, Math.sin(yaw)], U0 = [-Math.sin(yaw) * Math.sin(pit), Math.cos(pit), Math.cos(yaw) * Math.sin(pit)], cb = Math.cos(bank), sb = Math.sin(bank);
const R = R0.map((x, k) => x * cb + U0[k] * sb), U = U0.map((x, k) => x * cb - R0[k] * sb), sway = 0.02 * Math.sin(t * 0.5);
const P = [v[0] + R0[0] * m[0] * 0.14, v[1] - m[1] * 0.1 + sway, v[2] + R0[2] * m[0] * 0.14];
const out = { i, s, P, R, U, F, S: tall ? [-0.1 * hold, 0.17 * hold] : [0.18 * hold, 0.13 * hold], gy, GX, X0: 0.145, y, pan: (this.snap ? 0 : this.turn || 0) * Math.PI / 2 + yaw, form: ss(0.03, 0.25), go: ss(0.56, 0.72) * (1 - ss(0.94, 1)), cross: Math.max(0, Math.min(1, (s - 0.905) / 0.095)), hold };
// keep the price labels clear of the edge and the side guide
const sw = this.snap ? this.snap.W : this.views && this.views.hero ? this.views.hero.clientWidth : this.canvas.clientWidth, x = (this.see(out, [1.86, y(1), 0], asp)[0] / asp + 1) / 2 * sw; if (hold > 0 && sw > 640) out.S[0] -= Math.max(0, (x - (sw - 205)) / sw * 2) * hold;
return out;
}
see(r, p, asp) { const d = p.map((x, k) => x - r.P[k]), D = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], z = D(r.F); return [D(r.R) * 1.7 / z + r.S[0] * asp, D(r.U) * 1.7 / z + r.S[1], z]; }
rise(r, t, asp, k) {
const p = this.see(r, asp < 0.8 ? [6.5, 3.6, -5.4] : [5, 3.5, -7.8], asp), y = Math.sin(t * 0.22) * 0.5 + r.s * 0.9 - 0.4, x = 0.25, [ca, sa, cb, sb] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y)];
this.moon = { id: 'm', face: r.i, up: this.ticks[r.i].up, X: p[0], Y: p[1], R: Math.min(1.4, (asp < 0.8 ? 1.7 : 2.7) * 1.7 / Math.max(p[2], 0.5)), al: p[2] > 1 ? k * Math.max(0, r.form * 1.6 - 0.6) : 0, lit: 0.25, M: [cb, sa * sb, -ca * sb, 0, ca, sa, sb, -sa * cb, ca * cb] };
}
flat() {
const c = this.canvas || (this.views && this.views.hero), W = c.clientWidth, H = c.clientHeight; if (this.flatOf === W + 'x' + H || !W) return;
const g = c.getContext('2d'); if (!g) return; this.flatOf = W + 'x' + H; c.width = W; c.height = H;
const r = this.rand(5), R0 = Math.min(H * 0.38, W * 0.44), bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#040607'); bg.addColorStop(1, '#1c2a33');
g.fillStyle = bg; g.fillRect(0, 0, W, H); g.translate(W / 2, H * 0.49); g.rotate(-0.07);
const ring = (i, hh) => { for (let k = 0; k < i; k++) { const R = R0 * (1.25 + 2.6 * Math.pow(r(), 1.4)), a = hh * r() * 3.14; g.strokeStyle = `rgba(215,232,236,${(0.08 + 0.3 * r() * R0 / R).toFixed(3)})`; g.beginPath(); g.ellipse(0, 0, R, R * 0.3, 0, Math.min(a, a + hh * 0.3), Math.max(a, a + hh * 0.3)); g.stroke(); } };
ring(420, -1); g.shadowColor = 'rgba(150,205,210,.5)'; g.shadowBlur = 40; g.fillStyle = '#000'; g.strokeStyle = 'rgba(190,220,222,.5)'; g.beginPath(); g.arc(0, 0, R0, 0, 7); g.fill(); g.stroke(); g.shadowBlur = 0; ring(260, 1);
}
buildHole(cv) {
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
if (!gl) return null;
const cam = `precision highp float;
uniform vec3 uC,uR,uU,uF; uniform float uD,uS,uT,uAsp,uWarp,uIn,uGo,uFade,uStr,uSig,uBend,uTrav,uMood,uSq,uCalm,uTall,uCap; uniform vec2 uSh;
const float FL=1.7;
vec4 proj(vec3 P){ vec3 d=P-uC; float x=dot(d,uR),y=dot(d,uU),z=dot(d,uF); vec2 q=vec2(x,y)*FL;
float bh=smoothstep(0.0,2.2,z-uD);
if(bh>0.0){ vec2 n=q/z; float b=length(n); float b2=0.5*(b+sqrt(b*b+4.0*uS*uS*1.1*bh)); q=n*(b2/max(b,1e-4))*z; }
return vec4(q.x/uAsp+uSh.x*z,q.y+uSh.y*z,0.0,z); }
vec2 bend(float z){ float h=uTrav*0.055; return vec2(0.0,uMood*0.017*z*z)+uBend*2.6*vec2(sin(z*0.085+h)-sin(h)-z*0.085*cos(h)*0.6,0.7*(cos(z*0.07+h*0.8)-cos(h*0.8)+z*0.07*sin(h*0.8)*0.6)); }
vec4 tube(float an,float ra,float z){ float t=an+z*(0.05+uSq*0.11)+uT*0.1+uTrav*0.012; vec2 q=(vec2(cos(t),sin(t))*ra+bend(z))*FL; return vec4(q.x/uAsp+uSh.x*z,q.y+uSh.y*z,0.0,z); }
float spin(float r){ return uT*1.9*pow(r,-1.5)+uGo*9.0*pow(r,-1.2); }
float calm(vec4 g){ vec2 n=g.xy/max(g.w,0.01); float lo=(1.0-smoothstep(0.05/uAsp,0.24/uAsp,abs(n.x)))*(1.0-smoothstep(-0.88,-0.66,n.y)); float side=1.0-smoothstep(0.35,1.1,length((n-vec2(0.0,-0.02))/(uTall>0.5?vec2(1.15,0.24):vec2(0.62,0.36)))); float cap=uCap*0.86*((1.0-smoothstep(0.16,0.46,abs(n.y+0.66)))*(1.0-smoothstep(0.05,0.75,n.x)*(1.0-uTall))); return (1.0-uCalm*max(lo*0.88,side*0.5))*(1.0-cap); }
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
vec3 tint(float s){ return s<0.13?vec3(1.0,0.46,0.27):(s<0.36?vec3(0.68,0.96,0.93):vec3(0.84,0.9,0.94)); }
`;
const mk = (v, f) => {
const p = gl.createProgram();
[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p);
const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
return { p, u };
};
const quad = 'attribute vec4 a; varying vec2 v; void main(){ v=a.xy; gl_Position=vec4(a.xy,0.0,1.0); }';
const flat = 'precision highp float; varying vec4 c; void main(){ gl_FragColor=vec4(c.rgb*c.a,1.0); }';
const progs = {
sky: mk(quad, `precision highp float; varying vec2 v; uniform float uS,uAsp,uT,uIn,uRoll; uniform vec2 uSh,uOff;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float star(vec2 p,float k){ vec2 g=p*k+uOff*k,i=floor(g),f=fract(g)-0.5; float r=h(i); vec2 o=vec2(h(i+7.1),h(i+3.7))-0.5; float d=length(f-o*0.7); return step(0.86,r)*smoothstep(0.09,0.0,d)*(0.35+0.65*h(i+1.9)); }
void main(){ vec2 q=vec2((v.x-uSh.x)*uAsp,v.y-uSh.y); float b=length(q); vec2 s=q*(1.0-uS*uS/max(b*b,1e-4));
float y=clamp(v.y*0.5+0.5,0.0,1.0);
vec3 col=mix(vec3(0.125,0.185,0.225),vec3(0.008,0.012,0.014),smoothstep(0.0,0.72,y));
col+=vec3(0.85,0.95,1.0)*(star(s,9.0)+star(s+3.1,17.0)*0.7);
float an=atan(q.y,q.x), e=(b-uS)/uS, lop=(0.72+0.28*cos(an-2.6))*mix(0.4,1.0,smoothstep(-0.75,0.1,q.y/max(b,1e-3)));
float ring=(exp(-pow((e-0.02)/0.009,2.0))*0.5+exp(-pow((e-0.08)/0.03,2.0))*0.07)*(1.0+uIn);
float glow=exp(-max(e,0.0)*3.6)*0.15;
col+=(vec3(0.86,0.97,0.97)*ring+vec3(0.42,0.62,0.68)*glow)*lop;
col*=smoothstep(-0.02,0.015,e);
col*=1.0-uIn;
col+=(h(gl_FragCoord.xy*0.137+fract(uT))-0.5)*0.008;
gl_FragColor=vec4(max(col,0.0),1.0); }`),
arc: mk(cam + `attribute vec4 a; attribute vec4 b; varying vec4 c;
void main(){ float r=a.x*(1.0+0.05*b.x),L=(0.05+b.y*b.y*0.75)*(1.0+uWarp*1.6); float an=a.y+spin(a.x)-b.x*L;
vec3 P=vec3(cos(an)*r,a.z,sin(an)*r); gl_Position=proj(P); float z=gl_Position.w;
float dop=1.0+0.55*dot(normalize(vec3(-sin(an),0.0,cos(an))),-uF);
float band=0.12+0.88*pow(h1(floor(a.x*3.0)),2.0);
float al=(0.3+0.95*pow(3.0/a.x,1.6))*band*dop*(1.0-b.x)*(0.35+0.65*a.w)*smoothstep(0.25,1.6,z)*smoothstep(26.0,17.0,a.x);
c=vec4(tint(b.z),al*uFade*calm(gl_Position)); }`, flat),
candle: mk(cam + `attribute vec4 a; attribute vec4 b; varying vec4 c;
void main(){ if(uIn<0.001){ float an=a.y+spin(a.x),wk=b.w; float w=mix(0.03,0.005,wk)*(0.7+a.x*0.05); float y=wk>0.5?mix(-0.45,1.45,b.y):b.y;
vec3 P=vec3(cos(an)*a.x,a.z+y*a.w*(1.0+uWarp*1.4),sin(an)*a.x)+uR*b.x*w; gl_Position=proj(P);
vec3 o=vec3(cos(an)*a.x,a.z,sin(an)*a.x)-uC; float oz=dot(o,uF),ob=length(vec2(dot(o,uR),dot(o,uU)))*FL/max(oz,0.01); float cut=oz>uD-0.6?smoothstep(0.12,0.3,ob):1.0;
float z=gl_Position.w; c=vec4(b.z>0.5?vec3(0.72,1.0,0.96):vec3(1.0,0.45,0.25),cut*0.8*smoothstep(1.5,4.0,z)*mix(1.0,0.3,smoothstep(4.0,18.0,z))*uFade*uFade*calm(gl_Position)); }
else { float k=fract(a.y*5.13+a.x*7.7)*12.0,hoop=floor(k),wk=b.w; float z=mod(hoop*4.0-uTrav-uT*1.6,48.0)+0.2; float an=(floor(a.y*7.0)+hoop*0.5)/7.0; float ra=(1.55+0.35*sin(an*3.0+hoop)+a.z*0.35)*(1.0-0.28*uSq);
float y=wk>0.5?mix(-0.5,1.5,b.y):b.y; float len=(1.0+a.w*9.0)*uStr*(1.0+uWarp*2.0); float zz=max(z+y*len,0.1);
float w=mix(0.045,0.007,wk)*mix(1.0,0.35,uStr); gl_Position=tube(an+b.x*w/ra,ra+y*(0.12+a.w*1.5)*(1.0-uStr*0.96),zz);
vec3 cc=b.z>0.5?vec3(0.72,1.0,0.96):vec3(1.0,0.47,0.27); cc=mix(cc,uMood<0.0?vec3(1.0,0.36+0.16*a.w,0.18):vec3(0.62+0.2*a.w,1.0,0.95),smoothstep(0.1,0.8,abs(uMood))*0.94);
c=vec4(cc,exp(-zz*0.05)*mix(smoothstep(1.3,4.2,zz),smoothstep(0.1,1.4,zz),uStr)*smoothstep(48.0,30.0,z)*uIn*(1.0-0.88*uSig)*mix(0.95,mix(0.95,0.1,b.y),uStr)*calm(gl_Position)); } }`, flat),
dust: mk(cam + `attribute vec4 a; attribute vec4 b; uniform float uPx; varying vec4 c; varying float g; varying float s;
void main(){ float z; float al;
if(uIn<0.001){ float an=a.y+spin(a.x); vec3 P=vec3(cos(an)*a.x,a.z*2.2,sin(an)*a.x); gl_Position=proj(P); z=gl_Position.w; al=(0.26+1.1*pow(3.0/a.x,1.2))*(0.15+0.85*pow(h1(floor(a.x*3.0)),2.0))*smoothstep(0.3,1.2,z)*smoothstep(26.0,18.0,a.x)*uFade*calm(gl_Position); }
else { float zz=mod(b.y*44.0-uTrav*1.2-uT*2.2,44.0)+0.3; gl_Position=tube(a.y,0.6+b.x*3.2,zz); z=zz; al=exp(-zz*0.07)*smoothstep(44.0,34.0,zz)*uIn*(0.8-0.7*uSig)*calm(gl_Position); }
s=uPx*(0.012+0.05*b.w*b.w)*(1.0+uIn*1.5)*FL/max(z,0.05); al*=clamp(s/1.3,0.25,1.0); s=clamp(s,1.3,64.0); gl_PointSize=s; g=floor(b.z*16.0); c=vec4(mix(tint(a.w),uMood<0.0?vec3(1.0,0.5,0.32):vec3(0.7,1.0,0.96),uIn*0.8*smoothstep(0.1,0.8,abs(uMood))),al); }`,
`precision highp float; varying vec4 c; varying float g; varying float s; uniform sampler2D uA;
void main(){ vec2 p=gl_PointCoord; float d=smoothstep(0.5,0.18,length(p-0.5)); float t=texture2D(uA,vec2((g+p.x)/16.0,p.y)).a; float m=mix(d,t,smoothstep(6.0,10.0,s)); gl_FragColor=vec4(c.rgb*c.a*m,1.0); }`),
flash: mk(quad, `precision highp float; varying vec2 v; uniform float uAsp,uCore; uniform vec2 uSh;
void main(){ vec2 q=vec2((v.x-uSh.x)*uAsp,v.y-uSh.y); float b=length(q),R=uCore*uCore*5.0; float a=1.0-smoothstep(R*0.72,R+0.02,b); a+=exp(-max(b-R,0.0)*(7.0-5.0*uCore))*min(1.0,uCore*2.2)*0.9; a+=exp(-abs(q.y)*(90.0-60.0*uCore))*exp(-abs(q.x)*1.4)*min(1.0,uCore*4.0)*0.8;
gl_FragColor=vec4(vec3(0.902,0.929,0.922),clamp(a,0.0,1.0)); }`)
};
const r = this.rand(77), buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return { b, n: d.length / 8 }; };
const arcs = [], dust = [], can = [], K = 7;
for (let i = 0; i < 5200; i++) {
const R = 3.02 + 23 * Math.pow(r(), 1.2), A = r() * 6.2832, Y = (r() - 0.5) * 0.035 * R, w = r(), l = r(), c = r();
for (let k = 0; k < K; k++) arcs.push(R, A, Y, w, k / K, l, c, 0, R, A, Y, w, (k + 1) / K, l, c, 0);
}
for (let i = 0; i < 24000; i++) dust.push(3.02 + 23 * Math.pow(r(), 1.35), r() * 6.2832, (r() - 0.5) * 0.4 * Math.pow(r(), 2), r(), r(), r(), r() * 0.999, r());
for (let g = 0; g < 4; g++) {
const R = [4.1, 6, 8.4, 11.4][g], n = Math.round(R * 6.2832 / 0.19), f1 = 2 + g % 4, f2 = 7 + g % 5, o = r() * 6;
const val = (i) => { const u = i / n * 6.2832; return 0.34 + 0.2 * Math.sin(u * f1 + o) + 0.12 * Math.sin(u * f2 + o * 2); };
let p = val(0);
for (let i = 0; i < n; i++) {
const q = val(i + 1) + (r() - 0.5) * 0.26, lo = Math.max(0.03, Math.min(p, q)), h = Math.max(0.035, Math.abs(q - p)), up = q > p ? 1 : 0, A = i / n * 6.2832;
for (const wk of [0, 1]) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) can.push(R, A, lo, h, x, y, up, wk);
p = q;
}
}
const at = document.createElement('canvas'); at.width = 1024; at.height = 64; const x = at.getContext('2d');
const ink = () => { x.clearRect(0, 0, 1024, 64); x.fillStyle = '#fff'; x.font = "500 52px 'Geist Mono', Menlo, monospace"; x.textAlign = 'center'; x.textBaseline = 'middle'; [...'0123456789+-%₿Ξ$'].forEach((ch, i) => x.fillText(ch, i * 64 + 32, 34)); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, at); };
const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
[[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
ink(); document.fonts && document.fonts.ready.then(ink);
progs.line = mk(cam + `attribute vec4 a; attribute vec4 b; varying vec4 c; varying float e;
float walk(float s){ return 0.36*sin(s*0.55)+0.2*sin(s*1.27+1.3)+0.1*sin(s*2.3+0.4); }
vec2 at(float z){ float s=z+uTrav+uT*1.6; float k=smoothstep(30.0,2.0,z); return vec2(1.25*k,-0.22*k+walk(s)*k*0.95); }
vec2 sc(float z){ return (at(z)+bend(z))*FL/z; }
void main(){ float z=0.45+a.x*a.x*32.0,h=0.02+z*0.012; vec2 p=sc(z),t=normalize(sc(z+h)-sc(z-h)+vec2(1e-5,0.0)); vec2 q=p+vec2(-t.y,t.x)*b.x*min(0.13,0.02+0.2/z); gl_Position=vec4(q.x/uAsp+uSh.x,q.y+uSh.y,0.0,1.0); e=b.x; c=vec4(vec3(0.75,1.0,0.96),uSig*smoothstep(1.02,0.7,a.x)*smoothstep(0.3,1.2,z)*step(1.0-uSig*1.02,1.0-a.x*0.2+0.2)); }`,
'precision highp float; varying vec4 c; varying float e; void main(){ float d=abs(e); gl_FragColor=vec4(c.rgb*c.a*(smoothstep(0.12,0.05,d)*2.6+exp(-d*4.0)*0.5*(1.0-d)),1.0); }');
const ln = []; for (let i = 0; i < 420; i++) for (const [u, x] of [[i, -1], [i, 1], [i + 1, 1], [i, -1], [i + 1, 1], [i + 1, -1]]) ln.push(u / 420, 0, 0, 0, x, 0, 0, 0);
const h = { gl, cv, progs, mk, buf, atlas: tex, tex2: (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); return t; }, geo: { arc: buf(arcs), dust: buf(dust), candle: buf(can), quad: buf([-1, -1, 0, 0, 0, 0, 0, 0, 3, -1, 0, 0, 0, 0, 0, 0, -1, 3, 0, 0, 0, 0, 0, 0]) } };
h.geo.line = buf(ln);
this.buildFx(h); this.buildFar(h);
return h;
}
shot(p, W, H) {
const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const tall = W / H < 0.8, S0 = tall ? 0.44 : Math.min(0.76, W / H * 0.44), D0 = Math.sqrt(6.76 + Math.pow(4.42 / S0, 2)), m = this.mouse || [0, 0];
// near the edge, whip out and around, then dive
const q = Math.max(0, Math.min(1, (p - 0.5) / 0.26)), ln = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
const a = ss(0.03, 0.24, p), b = ss(0.25, 0.5, p), w = ss(0.02, 0.44, p), out = tall ? D0 + 3 : 10.5;
const D = mix(mix(D0, out, a), 2.63, Math.pow(b, 0.8));
const el = mix(mix(0.285, 0.38, ss(0, 0.13, p)), -0.2, ss(0.13, 0.33, p)) * (1 - ss(0.36, 0.5, p)) + m[1] * 0.025;
const az = 0.5 + w * 4.4 + m[0] * 0.05, roll = -0.07 - 0.62 * Math.sin(Math.PI * ss(0.04, 0.42, p)) + 0.07 * b;
return { D, el, az, roll, S: 1.7 * 2.6 / Math.sqrt(Math.max(D * D - 6.76, 0.02)), sx: 0, sy: mix(tall ? 0.05 : 0.02, 0.06, a) * (1 - b), warp: ss(0.62, 0.8, q), inn: ss(0, 0.1, q), fade: 1 - ss(0.455, 0.5, p), str: ss(0.64, 0.8, q), sig: ss(0.8, 0.92, q), bend: ss(0.05, 0.2, q) * (1 - 0.6 * ss(0.18, 0.26, q) * (1 - ss(0.56, 0.62, q))) * (1 - ss(0.72, 0.9, q)), trav: 128 * q + 100 * Math.max(0, p - 0.76), mood: ss(0.42, 0.52, q) * (1 - ss(0.6, 0.72, q)) - ss(0.18, 0.28, q) * (1 - ss(0.34, 0.44, q)), sq: ss(0.56, 0.68, q) * (1 - ss(0.82, 0.92, q)), wave: 0.55 * ln(0.42, 0.5, p) + 0.45 * ln(0, 0.075, q), core: ss(0.76, 0.845, p) * (1 - ss(0.87, 1, p)) };
}
drawHole(h, t, p) {
const { gl, cv, progs, geo } = h, sn = this.snap, far = !!sn || p > 0.86, W = sn ? sn.W : cv.clientWidth, H = sn ? sn.H : cv.clientHeight, k = Math.min(window.devicePixelRatio || 1, this.live ? 1.5 : 1) * (this.res || 1);
if (!W || !H) return;
const w = Math.round(W * k), q = Math.round(H * k);
if (cv.width !== w || cv.height !== q) { cv.width = w; cv.height = q; }
const s = this.shot(p, W, H), ce = Math.cos(s.el), se = Math.sin(s.el), ca = Math.cos(s.az), sa = Math.sin(s.az);
const C = [s.D * ce * ca, s.D * se, s.D * ce * sa], F = [-ce * ca, -se, -ce * sa], R0 = [sa, 0, -ca], U0 = [-se * ca, ce, -se * sa];
const cr = Math.cos(s.roll), sr = Math.sin(s.roll), R = R0.map((v, i) => v * cr + U0[i] * sr), U = U0.map((v, i) => v * cr - R0[i] * sr);
const v = { uD: s.D, uS: s.S, uT: t, uAsp: W / H, uWarp: s.warp, uIn: s.inn, uGo: p, uFade: s.fade, uPx: q * 0.5, uCore: s.core, uStr: s.str, uSig: s.sig, uBend: s.bend, uTrav: s.trav, uMood: s.mood, uSq: s.sq, uWave: s.wave, uCalm: Math.max(0, 1 - p / 0.13), uTall: W / H < 0.8 ? 1 : 0, uCap: this.cap || 0 };
this.fit(h, w, q);
if (far && this.fly && !(sn && sn.i)) { const x = this.fly.cross; v.uWave = this.way && !sn && this.way.w[0] < 0.01 ? 0 : x; }
const hero = p < 0.24 , near = Math.max(0, 1 - p / 0.13), zoom = Math.min(0.32, Math.abs(this.rush || 0) * 0.55 + (s.inn * 0.012 + s.str * 0.03 * (1 - s.sig)) * (1 - s.core)) * (far ? 0 : 1) + 0;
Object.assign(v, { uC: C, uR: R, uU: U, uF: F, uSh: [s.sx, s.sy], uOff: [s.az * 0.6, s.el], uFp: this.fp || [0.4, 0.1], uSoft: 0.62 * near, uHov: (this.hov || 0) * near, uEdge: 0.5 * (1 - s.core) * (far && this.way ? 1 - 0.85 * Math.max(this.way.w[1], this.way.end || 0) : 1), uMax: q / 2 * 0.032, uZoom: zoom < 0.004 ? 0 : zoom, uCa: 0.0022 + zoom * 0.03 });
const run = (name, g, mode, n, extra) => {
const { p: pr, u } = progs[name]; gl.useProgram(pr);
for (const src of [v, extra || {}]) for (const key in src) { const l = u[key], x = src[key]; if (!l) continue; if (typeof x === 'number') key.startsWith('uTex') || key === 'uFace' || key === 'uA' && name === 'dust' ? gl.uniform1i(l, x) : gl.uniform1f(l, x); else if (x.length === 2) gl.uniform2fv(l, x); else if (x.length === 3) gl.uniform3fv(l, x); else if (x.length !== 9) gl.uniform4fv(l, x); else gl.uniformMatrix3fv(l, false, x); }
gl.bindBuffer(gl.ARRAY_BUFFER, geo[g].b);
gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
gl.drawArrays(mode, 0, n || geo[g].n);
};
const bind = (x, i) => { gl.activeTexture(gl.TEXTURE0 + (i || 0)); gl.bindTexture(gl.TEXTURE_2D, x); };
const into = (o, ms) => { gl.bindFramebuffer(gl.FRAMEBUFFER, o ? (ms ? o.ms : o.fb) : null); gl.viewport(0, 0, o ? o.W : w, o ? o.H : q); };
const settle = (o) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, o.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, o.fb); gl.blitFramebuffer(0, 0, o.W, o.H, 0, 0, o.W, o.H, gl.COLOR_BUFFER_BIT, gl.NEAREST); };
gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
const asp = W / H, list = hero ? this.coins.map((c, i) => [c, i]).filter(([c]) => c.M && c.al > 0.01) : [], moon = !far ? [] : [[this.moon, 11, 0]].filter(([c, , k]) => c && c.al > 0.004 && (sn ? sn.i === k : this.way && this.way.w[k] > 0.003)), cell = (i) => [i % 4, Math.floor(i / 4)];
if (list.length + moon.length) {
into(h.tiles, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); bind(h.face);
for (const [c, i] of list.concat(moon)) { const L = [s.sx * asp - c.X, s.sy - c.Y, -0.18], l = Math.hypot(...L) || 1; run('coin', 'coin', gl.TRIANGLES, 0, { uM: c.M, uCell: cell(i), uFace: 0, uId: c.face, uUp: c.up, uLit: c.lit || 0, uL: L.map((x) => x / l) }); }
gl.disable(gl.DEPTH_TEST); settle(h.tiles); gl.disable(gl.BLEND);
}
into(h.scene, true); bind(h.atlas);
if (far) this.drawFar(h, t, run, W, H, s, bind); else {
run('sky', 'quad', gl.TRIANGLES);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
if (s.fade > 0.001 && s.inn < 0.001) { run('arc', 'arc', gl.LINES, W < 640 ? 45000 : 0); run('dust', 'dust', gl.POINTS); run('candle', 'candle', gl.TRIANGLES); }
if (s.inn >= 0.001) { run('dust', 'dust', gl.POINTS, 6000); run('candle', 'candle', gl.TRIANGLES); if (s.sig > 0.001) run('line', 'line', gl.TRIANGLES); }
}
gl.disable(gl.BLEND); settle(h.scene);
bind(h.scene.tex); into(h.lo); run('half', 'quad', gl.TRIANGLES, 0, { uTex: 0, uPix: [0.5 / h.lo.W, 0.5 / h.lo.H] });
bind(h.lo.tex); into(h.soft); run('blur', 'quad', gl.TRIANGLES, 0, { uTex: 0, uPix: [1 / h.lo.W, 1 / h.lo.H] });
into(null); bind(h.soft.tex, 1); bind(h.scene.tex); run('post', 'quad', gl.TRIANGLES, 0, { uTex: 0, uTexB: 1 });
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); bind(h.tiles.tex);
list.sort((a, b) => b[0].z - a[0].z).forEach(([c, i]) => { const g = Math.abs(c.z - (this.foc ?? 0.84)), f = (c.z < 0.3 ? 1 : 0.42) * (g * 0.05 + g * g * 0.15) + (this.hov || 0) * (1 - (c.lit || 0)) * 0.006 + c.e * 0.02; run('lens', 'unit', gl.TRIANGLES, 0, { uTex: 0, uBox: [c.X, c.Y, c.R * 1.5], uCell: cell(i), uBlr: Math.min(0.26, f / (c.R * 1.5)), uA: c.al, uDim: c.z < 0.3 ? 0.42 : 1 }); });
if (s.core > 0.001 && !sn) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); run('flash', 'quad', gl.TRIANGLES); }
}
buildFx(h) {
const { gl, mk } = h, r = this.rand(9);
const quad = 'attribute vec4 a; varying vec2 v; void main(){ v=a.xy*0.5+0.5; gl_Position=vec4(a.xy,0.0,1.0); }';
const coc = `uniform vec2 uFp; uniform float uAsp,uSoft,uHov,uCalm,uTall,uEdge;
float coc(vec2 u){ vec2 n=u*2.0-1.0; float d=length((n-uFp)*vec2(uAsp,1.0)); float t=1.0-smoothstep(0.55,1.15,length((n-vec2(0.0,-0.02))/(uTall>0.5?vec2(1.1,0.26):vec2(0.66,0.4))));
float c=uSoft*smoothstep(0.3,1.5,d)+uSoft*0.35*t+uHov*0.7*smoothstep(0.1,0.7,d); return clamp(max(c,uEdge*smoothstep(0.75,1.7,length(n*vec2(uAsp*0.62,1.0)))),0.0,1.0); }
`;
const P = 'precision highp float; varying vec2 v; ';
h.progs.half = mk(quad, P + 'uniform sampler2D uTex; uniform vec2 uPix; void main(){ vec4 c=vec4(0.0); for(int i=0;i<4;i++){ vec2 o=vec2(mod(float(i),2.0),floor(float(i)*0.5))*2.0-1.0; c+=min(texture2D(uTex,v+o*uPix),vec4(1.3)); } gl_FragColor=c*0.25; }');
h.progs.blur = mk(quad, P + 'uniform sampler2D uTex; uniform vec2 uPix; uniform float uMax; ' + coc + `void main(){ float c=coc(v),R=c*uMax; vec3 s=texture2D(uTex,v).rgb; float w=1.0; float an=fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453)*0.7;
for(int i=1;i<56;i++){ float f=float(i),q=sqrt(f/55.0); an+=2.39996; vec2 u=v+vec2(cos(an),sin(an))*q*R*uPix; vec3 t=texture2D(uTex,u).rgb; float l=0.6+min(dot(t,vec3(0.5)),3.0); s+=t*l; w+=l; } gl_FragColor=vec4(s/w,1.0); }`);
h.progs.post = mk(quad, P + 'uniform sampler2D uTex,uTexB; uniform float uT,uZoom,uCa,uWave; uniform vec2 uSh; ' + coc + `float hh(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
vec3 pick(vec2 u){ float k=smoothstep(0.03,0.3,coc(u)); return mix(texture2D(uTex,u).rgb,texture2D(uTexB,u).rgb*1.04,k); }
void main(){ vec2 c=uSh*0.5+0.5,d0=v-c; float wd=length(d0*vec2(uAsp,1.0))*2.0,wr=uWave*2.7,wa=uWave>0.001&&uWave<0.999?exp(-pow((wd-wr)/0.13,2.0))*(1.0-uWave*0.5):0.0; vec2 v2=v-d0*wa*0.42; vec2 d=v2-c; vec2 n=(v*2.0-1.0)*vec2(uAsp*0.7,1.0); float e=dot(n,n); vec3 s;
if(uZoom>0.002){ s=vec3(0.0); float j=hh(v*917.0+uT); for(int i=0;i<14;i++){ float f=(float(i)+j)/14.0; vec2 q=c+d*(1.0-uZoom*f); s+=min(vec3(texture2D(uTex,q+d*uCa*0.6).r,texture2D(uTex,q).g,texture2D(uTex,q-d*uCa*0.6).b),vec3(2.2)); } s/=14.0; vec3 b=texture2D(uTexB,v2).rgb; s=mix(s,b,smoothstep(0.05,0.6,coc(v2))*0.7); }
else { vec2 o=d*uCa*(0.25+e*0.9); s=vec3(pick(v2+o).r,pick(v2).g,pick(v2-o).b); }
if(uWave>0.001&&uWave<0.999){ float q=wd-wr; s+=vec3(0.7,0.95,0.96)*(1.0-uWave)*(exp(-pow(q/0.012,2.0))*0.75+exp(-abs(q)*9.0)*0.16+exp(-pow((q+0.16)/0.02,2.0))*0.18); } s*=1.0-0.42*smoothstep(0.7,2.6,e); s=min(s,1.6); s=mix(s,s/(1.0+s*0.3),0.85); s+=(fract(sin(dot(gl_FragCoord.xy+fract(uT*7.13)*61.0,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.05; gl_FragColor=vec4(max(s,0.0),1.0); }`);
h.progs.coin = mk(`attribute vec4 a; attribute vec4 b; uniform mat3 uM; uniform vec2 uCell; varying vec3 n; varying vec3 o; varying vec3 q;
void main(){ vec3 p=uM*a.xyz; n=uM*b.xyz; o=a.xyz; q=p; float w=1.0-p.z*0.22; vec2 s=p.xy/w/1.5; gl_Position=vec4((uCell+s*0.5+0.5)*vec2(0.5,2.0/3.0)-1.0,p.z*-0.3,1.0); }`,
`precision highp float; varying vec3 n; varying vec3 o; varying vec3 q; uniform mat3 uM; uniform sampler2D uFace; uniform float uId,uUp,uLit; uniform vec3 uL;
float tex(vec2 p,float row){ p.x*=o.z<0.0?-1.0:1.0; vec2 u=clamp(p*0.5+0.5,0.004,0.996); return texture2D(uFace,vec2((uId+u.x)/6.0,(row+1.0-u.y)*0.5)).a; }
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
void main(){ vec3 N=normalize(n); float face=step(0.045,abs(o.z))*step(length(o.xy),0.835); float g=0.0; float an=atan(o.y,o.x);
if(face>0.5){ float e=0.012; g=tex(o.xy,0.0); vec2 gr=vec2(tex(o.xy+vec2(e,0.0),1.0)-tex(o.xy-vec2(e,0.0),1.0),tex(o.xy+vec2(0.0,e),1.0)-tex(o.xy-vec2(0.0,e),1.0)); float br=(h1(floor(length(o.xy)*150.0))-0.5)*0.05*(1.0-g); vec2 rd=o.xy/max(length(o.xy),0.001);
N=normalize(N-uM*vec3(gr*1.5+rd*br,0.0)); }
else if(length(o.xy)>0.985&&abs(o.z)<0.075){ N=normalize(N+uM*vec3(-sin(an),cos(an),0.0)*sin(an*110.0)*0.55); }
vec3 V=normalize(vec3(-q.xy*0.2,1.0)),R=reflect(-V,N); vec3 lc=mix(vec3(1.0,0.5,0.28),vec3(0.72,0.97,0.98),uUp); vec3 ac=mix(vec3(1.0,0.4,0.2),vec3(0.6,1.0,0.95),uUp);
float df=max(dot(N,uL),0.0),sp=pow(max(dot(R,uL),0.0),18.0),fr=pow(1.0-max(dot(N,V),0.0),3.0);
float band=exp(-pow((R.y-R.x*0.22+0.12)/0.085,2.0)); float up=smoothstep(-0.3,1.0,R.y*0.7-R.x*0.5);
lc=mix(lc,vec3(0.86,0.94,0.97),0.45); vec3 m=mix(vec3(0.2,0.225,0.25),vec3(0.8,0.84,0.86),g); float side=0.5+0.5*dot(normalize(q+vec3(0.0,0.0,0.001)),uL);
vec3 c=m*(vec3(0.075,0.09,0.105)+vec3(0.5,0.58,0.64)*up*up*0.9+vec3(0.85,0.95,1.0)*band*0.95+lc*(df*1.1*side*side+sp*3.0)); c+=mix(lc,ac,0.35)*fr*(0.15+0.85*side*side)*0.9; c+=ac*g*(0.1+uLit*0.45); c*=1.0+uLit*0.3;
gl_FragColor=vec4(min(c,1.0),1.0); }`);
h.progs.lens = mk('attribute vec4 a; varying vec2 v; uniform vec3 uBox; uniform float uAsp; void main(){ v=a.xy; gl_Position=vec4((uBox.x+a.x*uBox.z)/uAsp,uBox.y+a.y*uBox.z,0.0,1.0); }',
P + `uniform sampler2D uTex; uniform vec2 uCell; uniform float uBlr,uA,uT,uDim; vec4 at(vec2 p){ p=clamp(p,-0.995,0.995); return texture2D(uTex,(uCell+p*0.5+0.5)*vec2(0.25,1.0/3.0)); }
void main(){ vec4 s; float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+uT)*43758.5453); if(uBlr<0.006) s=at(v); else { s=vec4(0.0); float an=g*1.2,w=0.0; for(int i=0;i<48;i++){ float q=sqrt((float(i)+0.5)/48.0); an+=2.39996; vec4 t=at(v+vec2(cos(an),sin(an))*q*uBlr); float l=0.7+dot(t.rgb,vec3(0.45)); s+=t*l; w+=l; } s/=w; }
s.rgb+=(g-0.5)*0.045*s.a; s.rgb*=uDim; gl_FragColor=s*uA; }`);
// coin mesh: a turned profile with a raised rim
const pr = [[0, 0.055], [0.835, 0.055], [0.87, 0.1], [0.955, 0.1], [1, 0.062], [1, -0.062], [0.955, -0.1], [0.87, -0.1], [0.835, -0.055], [0, -0.055]], M = [], S = 120;
for (let i = 0; i < pr.length - 1; i++) {
const [r0, z0] = pr[i], [r1, z1] = pr[i + 1], l = Math.hypot(r1 - r0, z1 - z0) || 1, nr = (z0 - z1) / l, nz = (r1 - r0) / l;
for (let j = 0; j < S; j++) {
const f = (k, R, z) => { const t = k / S * 6.283185, c = Math.cos(t), s = Math.sin(t); return [R * c, R * s, z, 0, nr * c, nr * s, nz, 0]; };
const A = f(j, r0, z0), B = f(j + 1, r0, z0), C = f(j + 1, r1, z1), D = f(j, r1, z1);
M.push(...A, ...B, ...C, ...A, ...C, ...D);
}
}
h.geo.coin = h.buf(M);
h.geo.unit = h.buf([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1].reduce((o, x, i, d) => i % 2 ? o : o.concat([x, d[i + 1], 0, 0, 0, 0, 0, 0]), []));
// engraved faces: symbol, ring of candles; second row is a softened copy used as height
const N = 512, fc = document.createElement('canvas'); fc.width = N * 6; fc.height = N * 2; const x = fc.getContext('2d'), sm = document.createElement('canvas'); sm.width = sm.height = 96;
const ink = () => {
x.clearRect(0, 0, fc.width, fc.height); const rr = this.rand(21);
this.coins.slice(0, 6).forEach((c, i) => {
x.save(); x.translate(i * N + N / 2, N / 2); x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
let q = 14; for (let k = 0; k < 64; k++) { x.save(); x.rotate(k / 64 * 6.2832); const nx = 6 + rr() * 26, lo = Math.min(q, nx), hh = Math.max(5, Math.abs(nx - q)); x.fillRect(-3.6, -196 + 0 + lo - 20, 7.2, hh); x.fillRect(-0.9, -196 + lo - 28, 1.8, hh + 16); q = nx; x.restore(); }
if (c.id === 'BTC') { x.font = "700 236px Geist, Arial, sans-serif"; x.fillText('B', 6, 10); for (const s of [-1, 1]) for (const d of [-20, 22]) x.fillRect(d - 9, s > 0 ? 78 : -112, 18, 36); }
else if (c.id === 'ETH') { for (const [y, w] of [[-72, 150], [0, 112], [72, 150]]) x.fillRect(-w / 2, y - 15, w, 30); }
else { x.font = `600 ${c.id.length > 3 ? 92 : 116}px Geist, Arial, sans-serif`; x.fillText(c.id, 0, 6); }
x.restore();
});
for (let i = 0; i < 6; i++) { const y = sm.getContext('2d'); y.clearRect(0, 0, 96, 96); y.imageSmoothingQuality = 'high'; y.drawImage(fc, i * N, 0, N, N, 0, 0, 96, 96); x.imageSmoothingQuality = 'high'; x.save(); x.beginPath(); x.rect(i * N, N, N, N); x.clip(); x.drawImage(sm, i * N, N, N, N); x.restore(); }
gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, h.face); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fc); gl.generateMipmap(gl.TEXTURE_2D);
};
h.face = h.tex2(gl.LINEAR_MIPMAP_LINEAR); ink(); document.fonts && document.fonts.load("600 90px Geist").then(ink, () => 0);
}
fit(h, w, q) {
const { gl } = h; if (h.w === w && h.q === q) return; h.w = w; h.q = q;
(h.trash || []).forEach((f) => f()); h.trash = [];
const hdr = !!gl.getExtension('EXT_color_buffer_float'), F = hdr ? gl.RGBA16F : gl.RGBA8, T = hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
const target = (W, H, f, t, ms) => {
const o = { W, H, tex: h.tex2(gl.LINEAR), fb: gl.createFramebuffer() };
gl.texImage2D(gl.TEXTURE_2D, 0, f, W, H, 0, gl.RGBA, t, null); gl.bindFramebuffer(gl.FRAMEBUFFER, o.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.tex, 0);
const del = [() => { gl.deleteTexture(o.tex); gl.deleteFramebuffer(o.fb); }];
if (ms) { const n = Math.min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, f, gl.SAMPLES) || [0])[0] || 0); o.ms = gl.createFramebuffer(); const c = gl.createRenderbuffer(), d = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, o.ms); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT16, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); del.push(() => { gl.deleteFramebuffer(o.ms); gl.deleteRenderbuffer(c); gl.deleteRenderbuffer(d); }); }
h.trash.push(...del); return o;
};
const a = Math.max(2, w >> 1), b = Math.max(2, q >> 1), cell = Math.min(400, Math.max(200, Math.round(q * 0.36)));
h.scene = target(w, q, F, T, true); h.lo = target(a, b, F, T); h.soft = target(a, b, F, T); h.tiles = target(cell * 4, cell * 3, gl.RGBA8, gl.UNSIGNED_BYTE, true);
}
place(t, dt, p, W, H) {
const s = this.shot(p, W, H), asp = W / H, tall = asp < 0.8, m = this.mouse || [0, 0], hole = [s.sx * asp, s.sy], pt = this.pt;
const ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
let hit = -1, best = 9;
this.coins.forEach((c, i) => {
const [ax, ay, R] = tall ? c.tall : c.wide, near = 1 - c.z;
c.vx += (-c.ox * 5 - c.vx * 2.2) * dt; c.vy += (-c.oy * 5 - c.vy * 2.2) * dt;
let x = ax * asp + Math.sin(t * 0.31 + i * 1.9) * 0.018 - m[0] * (0.03 + near * 0.13), y = ay + Math.sin(t * 0.43 + i * 2.7) * 0.024 + m[1] * (0.03 + near * 0.11);
if (pt && p < 0.02) {
const dx = x + c.ox - pt[0], dy = y + c.oy - pt[1], d = Math.hypot(dx, dy) || 1e-3;
if (d < R + 0.03 && d / R < best && c.z > 0.3) { best = d / R; hit = i; }
const f = Math.max(0, 1 - d / (R + 0.34)) * (d < R ? 0.3 : 1); c.vx += dx / d * f * f * dt * 1.9; c.vy += dy / d * f * f * dt * 1.9;
const sp = Math.min(2.5, Math.hypot(pt[2], pt[3])) * f; c.wy += pt[2] * f * dt * 9; c.wx -= pt[3] * f * dt * 9; c.vx += pt[2] * f * dt * 1.5; c.vy += pt[3] * f * dt * 1.5; c.wz += sp * dt;
}
c.ox += c.vx * dt; c.oy += c.vy * dt; c.wx *= Math.exp(-dt * 1.3); c.wy *= Math.exp(-dt * 1.3); c.wz *= Math.exp(-dt);
const e = c.z < 0.3 ? 0 : ss(0.008 + c.d, 0.13 + c.d, p), u = c.z < 0.3 ? ss(0, 0.11, p) : 0;
c.tx += c.wx * dt; c.ty += c.wy * dt; c.tz += c.wz * dt - c.tz * dt * 0.7; c.tx += (Math.round(c.tx / 6.28318) * 6.28318 - c.tx) * dt * 0.9; c.ty += (Math.round(c.ty / 6.28318) * 6.28318 - c.ty) * dt * 0.9;
x += c.ox; y += c.oy;
if (e) { const dx = x - hole[0], dy = y - hole[1], a = e * e * 2.6, k = Math.pow(1 - e, 1.25), q = [Math.cos(a), Math.sin(a)]; x = hole[0] + (dx * q[0] + dy * q[1]) * k; y = hole[1] + (dy * q[0] - dx * q[1]) * k; }
if (u) { x *= 1 + u * 1.5; y *= 1 + u * 1.5; }
c.X = x; c.Y = y; c.R = R * (1 - 0.94 * e) * (1 + u * 1.6); c.al = (1 - ss(0.8, 1, e)) * (1 - ss(0.6, 1, u)); c.e = e;
const A = c.a[0] + c.tx + Math.sin(t * 0.27 + i) * 0.16 + (pt && p < 0.02 ? (y - pt[1]) * 0.18 : 0) + e * 4, B = c.a[1] + c.ty + Math.sin(t * 0.21 + i * 1.3) * 0.22 - (pt && p < 0.02 ? (x - pt[0]) * 0.16 : 0) + e * 3, C = c.a[2] + c.tz * 0.35 + Math.sin(t * 0.33 + i * 2.1) * 0.07;
const [ca, sa, cb, sb, cc, sc] = [Math.cos(A), Math.sin(A), Math.cos(B), Math.sin(B), Math.cos(C), Math.sin(C)];
c.M = [cb * cc, sa * sb * cc + ca * sc, sa * sc - ca * sb * cc, -cb * sc, ca * cc - sa * sb * sc, ca * sb * sc + sa * cc, sb, -sa * cb, ca * cb];
});
if (pt) { pt[2] *= Math.exp(-dt * 6); pt[3] *= Math.exp(-dt * 6); }
const idle = !pt || t - (this.last || 0) > 5, turn = Math.floor(t / 3.4) % 8, auto = idle && p < 0.02 && turn % 2 ? [0, 0, 0, 1, 0, 2, 0, 3][turn] : -1;
this.hit = hit; const on = hit >= 0 ? hit : auto, k = 1 - Math.exp(-dt * 4.5);
this.foc = (this.foc ?? 0.84) + ((on >= 0 ? this.coins[on].z : 0.84) - (this.foc ?? 0.84)) * k; this.hov = (this.hov || 0) + ((on >= 0 ? 1 : 0) - (this.hov || 0)) * k;
this.coins.forEach((c, i) => { c.lit = (c.lit || 0) + ((i === on ? 1 : 0) - (c.lit || 0)) * k; });
const fp = this.fp || [s.sx, s.sy], g = pt && !idle ? [pt[0] / asp, pt[1]] : [0.62 * Math.sin(t * 0.23), 0.3 * Math.sin(t * 0.31)], j = 1 - Math.exp(-dt * 2.6);
this.fp = [fp[0] + (g[0] - fp[0]) * j, fp[1] + (g[1] - fp[1]) * j];
}
planet(el, spin, skip, topAt, radius, tilt) {
if (skip) { const q = el.getBoundingClientRect(); if (q.bottom < 0 || q.top > window.innerHeight) return; }
const W = el.clientWidth, H = el.clientHeight, k = Math.min(window.devicePixelRatio || 1, 1.5);
if (!W || !H) return;
if (el.width !== Math.round(W * k) || el.height !== Math.round(H * k)) { el.width = Math.round(W * k); el.height = Math.round(H * k); }
const g = el.getContext('2d'), R = radius(W), cx = W / 2, cy = H * topAt + R;
g.setTransform(k, 0, 0, k, 0, 0);
g.clearRect(0, 0, W, H);
for (const [x, y, s] of this.stars) { g.fillStyle = `rgba(215,235,232,${0.15 + s * 0.5})`; const d = 0.7 + s * 1.1; g.fillRect(x * W, y * H, d, d); }
const halo = g.createRadialGradient(cx, cy, R * 0.97, cx, cy, R * 1.13);
halo.addColorStop(0, 'rgba(150,215,210,0.34)'); halo.addColorStop(0.3, 'rgba(110,180,180,0.1)'); halo.addColorStop(1, 'rgba(110,180,180,0)');
g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, R * 1.13, 0, 7); g.fill();
g.fillStyle = '#070B0B'; g.beginPath(); g.arc(cx, cy, R * 1.004, 0, 7); g.fill();
const st = Math.sin(tilt), ct = Math.cos(tilt), body = [], wick = [];
for (let i = 0; i < 12; i++) { body.push(new Path2D()); wick.push(new Path2D()); }
const pt = (q, j, sl, cl) => { const c = q[2][j], y0 = q[1][j], z0 = c * cl; return [cx + R * c * sl, cy - R * (y0 * ct + z0 * st), z0 * ct - y0 * st]; };
const flip = -1;
for (const c of this.candles) {
const lon = c[0] + spin, sl = Math.sin(lon), cl = Math.cos(lon) * flip;
const a = pt(c, 0, sl, cl);
if (a[2] < 0.03 || a[1] > H + 20 || a[0] < -20 || a[0] > W + 20) continue;
const b = pt(c, 1, sl, cl), nx = (a[0] - cx) / R, ny = (cy - a[1]) / R;
const lit = Math.max(0, Math.min(0.999, 0.18 + 0.75 * (ny * 0.85 - nx * 0.45 + a[2] * 0.12)));
const q = Math.floor(lit * 6) + c[3] * 6;
body[q].moveTo(a[0], a[1]); body[q].lineTo(b[0], b[1]);
const d = pt(c, 2, sl, cl), e = pt(c, 3, sl, cl);
wick[q].moveTo(d[0], d[1]); wick[q].lineTo(e[0], e[1]);
}
for (let i = 0; i < 12; i++) {
const o = 0.1 + (i % 6) * 0.17;
g.strokeStyle = i < 6 ? `rgba(200,240,234,${o})` : `rgba(255,112,64,${o})`;
g.lineWidth = Math.max(1.6, R * 0.0098); g.stroke(body[i]);
g.lineWidth = Math.max(0.6, R * 0.0016); g.stroke(wick[i]);
}
}

initScene(cv) {
this.canvas = cv;
this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
const r = this.rand(41);
this.candles = [];
for (let b = 0; b < 45; b++) {
const lat = (-79 + b * 3.6) * Math.PI / 180, n = Math.round(350 * Math.cos(lat));
const f = [2 + (b % 3), 5 + (b % 4), 11 + (b % 5)], ph = [r() * 6, r() * 6, r() * 6];
const val = (i) => { const u = (i / n) * Math.PI * 2; return 0.013 * Math.sin(f[0] * u + ph[0]) + 0.008 * Math.sin(f[1] * u + ph[1]) + 0.006 * Math.sin(f[2] * u + ph[2]); };
let prev = val(0);
for (let i = 0; i < n; i++) {
const nx = val(i + 1) + (r() - 0.5) * 0.042, a = lat + Math.min(prev, nx), z = lat + Math.max(prev, nx);
const m = [a, Math.max(z, a + 0.005), a - r() * 0.012, z + r() * 0.012];
this.candles.push([(i / n) * Math.PI * 2, m.map(Math.sin), m.map(Math.cos), nx >= prev ? 0 : 1]);
prev = nx;
}
}
this.stars = Array.from({ length: 260 }, () => [r(), r(), r()]);
this.hole = cv ? this.buildHole(cv) : null;
return this.hole;
}
paintOpening(t) {
if (!this.canvas) return;
const W = this.canvas.clientWidth, H = this.canvas.clientHeight;
if (!W || !H) return;
this.p = 0;
this.cap = 0;
this.place(t, 0, 0, W, H);
this.hole ? this.drawHole(this.hole, t, 0) : this.flat();
}
startOpening(cv) {
if (typeof window === 'undefined') return () => {};
this.canvas = cv;
this.mouse = [0, 0];
this.aim = [0, 0];
this.away = false;
this.touch = false;
this.pt = undefined;
this.last = 0;
this.p = 0;
this.cap = 0;
this.res = 1;
this.raf = 0;
this.redrawStill = () => this.paintOpening(3);
this.hole = this.initScene(cv);
if (!this.hole) {
this.live = false;
this.paintOpening(3);
const flatResize = () => { this.flatOf = null; this.paintOpening(3); };
window.addEventListener('resize', flatResize);
const flatRo = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(flatResize) : null;
flatRo && flatRo.observe(cv);
return () => { window.removeEventListener('resize', flatResize); flatRo && flatRo.disconnect(); };
}

this.onMove = (e) => {
this.touch = e.pointerType === 'touch';
this.over = !!(e.target && e.target.closest && e.target.closest('a, button, input, .pic'));
this.away = false;
const b = this.canvas && this.canvas.getBoundingClientRect();
if (b && b.height) {
const x = (e.clientX - b.left - b.width / 2) / b.height * 2,
y = 1 - (e.clientY - b.top) / b.height * 2,
o = this.pt || [x, y, 0, 0],
n = performance.now() / 1000,
g = Math.max(0.008, n - (this.last || 0));
this.pt = [x, y, Math.max(-6, Math.min(6, (x - o[0]) / g)), Math.max(-6, Math.min(6, (y - o[1]) / g))];
this.last = n;
}
this.aim = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1];
};
this.onAway = () => { this.away = true; };
window.addEventListener('pointermove', this.onMove, { passive: true });
document.documentElement.addEventListener('mouseleave', this.onAway);

let raf = 0, was = 0, disposed = false;
const step = (now) => {
if (disposed) return;
raf = this.raf = requestAnimationFrame(step);
const t = now / 1000;
const raw = was ? t - was : 0.016;
was = t;
const dt = Math.min(0.1, raw);
const m = this.mouse || [0, 0], a = this.aim || [0, 0], k = 1 - Math.exp(-dt * 3);
this.mouse = [m[0] + (a[0] - m[0]) * k, m[1] + (a[1] - m[1]) * k];
const W = cv.clientWidth, H = cv.clientHeight;
if (!W || !H) return;
this.place(t, dt, 0, W, H);
this.hole ? this.drawHole(this.hole, t, 0) : this.flat();
};
const start = () => {
cancelAnimationFrame(raf);
if (disposed) return;
if (this.mq.matches) {
this.live = false;
this.paintOpening(3);
} else {
this.live = true;
was = 0;
raf = this.raf = requestAnimationFrame(step);
}
};
this.onMq = () => { start(); };
this.mq.addEventListener('change', this.onMq);
const onResize = () => { if (this.mq.matches) this.paintOpening(3); };
window.addEventListener('resize', onResize);
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
ro && ro.observe(cv);
start();

return () => {
disposed = true;
cancelAnimationFrame(raf);
this.mq && this.mq.removeEventListener('change', this.onMq);
window.removeEventListener('resize', onResize);
window.removeEventListener('pointermove', this.onMove);
document.documentElement.removeEventListener('mouseleave', this.onAway);
ro && ro.disconnect();
const x = this.hole && this.hole.gl.getExtension('WEBGL_lose_context');
x && x.loseContext();
this.hole = null;
};
}

}
