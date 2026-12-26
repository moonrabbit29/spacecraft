
// @ts-nocheck
// Tour (Main) page controller. Canvas rendering lives in BlackHoleEngine / BlackHole.svelte.
import { BlackHoleEngine } from '$lib/ui/blackhole-engine.js';

export class HomeController extends BlackHoleEngine {
constructor(state) {
super();
this.state = state;
this.views = {};
['hero', 'track', 'stage', 'copy', 'tag', 'tape', 'cap0', 'cap1', 'cap2', 'cap3', 'cap4', 'hud', 'mark', 'cross', 'crossX', 'crossY', 'ring', 's1', 's2', 's3', 's4', 'bg1', 'bg2', 'bg3', 'bg4', 'bg5', 'bg6', 's5', 's6', 'phone', 'dock', 'ship', 'white', 'form', 'plot', 'tagT', 'tagE', 'tagS', 'pin', 'pin3', 'pin1', 'tagG', 'head', 'info', 'pager', 'mast', 'wheel', 'pics', 'shut'].forEach((k) => { this[k + 'Ref'] = (el) => { this.views[k] = el; }; });

}
setState(patch) { Object.assign(this.state, patch); }
registerView(name, el) { this.views[name] = el; }
componentDidMount() {
this.hole = this.initScene(this.views.hero);
if (!this.hole) this.setState({ gl: false });
this.onMq = () => { cancelAnimationFrame(this.raf); this.size(); if (this.mq.matches) { this.p = 0; this.fall(0); this.paint(); } else this.loop(); };
this.mq.addEventListener('change', this.onMq);
this.onSize = () => { this.size(); this.tone = ''; this.stale = true; if (this.mq.matches) this.paint(); this.hud(); this.dock(); };
this.onRoll = () => { if (this.mq.matches) this.hud(); };
window.addEventListener('scroll', this.onRoll, { passive: true });
this.onKey = (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d && this.live && this.lead > 0.2 && this.lead < 1.2 && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) this.page1(this.state.aim + d); };
window.addEventListener('keydown', this.onKey);
window.addEventListener('resize', this.onSize);
this.onMove = (e) => {
this.touch = e.pointerType === 'touch'; this.over = !!(e.target && e.target.closest && e.target.closest('a, button, input, .pic')); this.away = false;
const b = this.views.hero && this.views.hero.getBoundingClientRect(); if (b && b.height) { const x = (e.clientX - b.left - b.width / 2) / b.height * 2, y = 1 - (e.clientY - b.top) / b.height * 2, o = this.pt || [x, y, 0, 0], n = performance.now() / 1000, g = Math.max(0.008, n - (this.last || 0)); this.pt = [x, y, Math.max(-6, Math.min(6, (x - o[0]) / g)), Math.max(-6, Math.min(6, (y - o[1]) / g))]; this.last = n; } this.aim = [e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1]; };
window.addEventListener('pointermove', this.onMove, { passive: true });
this.onAway = () => { this.away = true; }; document.documentElement.addEventListener('mouseleave', this.onAway);
this.onMq();
}
componentWillUnmount() {
if (typeof window === 'undefined') return;
cancelAnimationFrame(this.raf);
if (!this.mq) return;
this.mq.removeEventListener('change', this.onMq);
window.removeEventListener('resize', this.onSize);
window.removeEventListener('scroll', this.onRoll);
window.removeEventListener('keydown', this.onKey);
window.removeEventListener('pointermove', this.onMove);
document.documentElement.removeEventListener('mouseleave', this.onAway);
const x = this.hole && this.hole.gl.getExtension('WEBGL_lose_context'); x && x.loseContext();
}
path(u) { const v = u * 8.75; return v < 2.6 ? v / 5.2 : v < 7.5 ? 0.5 + (v - 2.6) / 4.9 * 0.26 : 0.76 + (v - 7.5) / 1.25 * 0.24; }
size() {
const { stage, track } = this.views, w = window.innerWidth, h = window.innerHeight;
if (!stage || !track) return;
this.page = h < 2400;
this.live = this.page && !this.mq.matches && !!this.hole;
const tall = h < 2400 ? Math.max(560, h) : w < 640 ? 844 : 1000;
stage.style.height = tall + 'px';
this.views.hud && this.views.hud.parentNode.style.setProperty('--h', (h < 2400 ? Math.max(560, h) : tall) + 'px');
track.style.height = (this.live ? tall * 9.75 : tall) + 'px';
track.style.marginBottom = (this.live ? -Math.round(tall * 0.3) : 0) + 'px';
this.views.hero.style.height = this.views.cross.style.height = tall + 'px'; this.views.hud.parentNode.classList.toggle('fly', this.live);
this.views.hero.parentNode.style.position = this.live ? 'sticky' : 'relative';
const { pin, s2, pin1, s1, pin3, s3 } = this.views; for (const e of [pin, pin1, pin3]) { e.style.height = (e === pin && !this.live && w > 640 ? Math.min(tall, 860) : tall) + 'px'; e.style.position = this.live ? 'sticky' : 'relative'; } s1.style.height = this.live ? tall * 1.95 + 'px' : 'auto'; s2.style.height = this.live ? tall * 3.6 + 'px' : 'auto'; s3.style.height = this.live ? tall * 2.4 + 'px' : 'auto';
}
loop() {
let n = 0, was = 0;
const step = (now) => {
this.raf = requestAnimationFrame(step);
const t = now / 1000;
if (!this.live && t - was < 0.09) return;
const raw = t - was, dt = Math.min(0.1, raw); was = t;
// steps the resolution down on slow devices
if (this.live && raw < 1.5) { this.lag = (this.lag ?? 0.016) * 0.94 + raw * 0.06; if (++this.seen > 45 && this.lag > 0.027) { if ((this.res || 1) > 0.5) this.res = Math.max(0.5, (this.res || 1) * 0.8); this.seen = 0; } }
const { track, stage } = this.views;
let want = 0;
if (this.live && track) want = this.path(Math.max(0, Math.min(1, -track.getBoundingClientRect().top / (track.clientHeight - stage.clientHeight))));
const old = this.p;
this.p += (want - this.p) * (1 - Math.exp(-dt * 7));
if (want > 0.83) this.p = Math.max(this.p, want - 0.012);
if (Math.abs(want - this.p) < 0.0004) this.p = want;
const m = this.mouse || [0, 0], a = this.aim || [0, 0], k = 1 - Math.exp(-dt * 3);
this.mouse = [m[0] + (a[0] - m[0]) * k, m[1] + (a[1] - m[1]) * k];
const q = stage && stage.getBoundingClientRect(), W = stage.clientWidth, H = stage.clientHeight, on = q.bottom > 0 && q.top < window.innerHeight, far = this.p > 0.86;
this.rush = (this.rush || 0) + ((dt ? (this.p - old) / dt * (this.p > 0.5 && this.p < 0.76 ? 2.4 : 1) : 0) - (this.rush || 0)) * (1 - Math.exp(-dt * 9));
if (on || far) {
if (this.live) { this.travel(H, dt, t); if (far) { const e = this.steer(H, dt, t); this.fly = this.route(e[0], e[1], W / H, this.mouse, t); this.rise(this.fly, t, W / H, Math.max(0, Math.min(1, this.lead * 4 + 1))); this.words1(this.fly, W / H, W, H); } }
if (far) { this.steer2(H, dt); this.words2(this.gg, H, W); } else this.place(t, dt, this.p, W, H);
if (on) { this.fall(this.p); this.label(); }
if (this.live) this.aimLines(); else this.views.cross.style.opacity = 0;
this.hole ? this.drawHole(this.hole, t, this.p) : this.flat();
}
this.hud(); this.dock();
if (!this.live) { const v = this.views, g = [v.s1, v.s2, v.s3, v.s4, v.s6].map((e) => e.clientHeight + 'x' + e.clientWidth).join(); if (g !== this.sig || this.stale) { this.sig = g; this.stills(); } } else if (this.sig) { this.sig = ''; this.stills(); }
};
this.raf = requestAnimationFrame(step);
}
paint() { const g = this.views.stage; g && this.place(3, 0, 0, g.clientWidth, g.clientHeight); this.hole ? this.drawHole(this.hole, 3, 0) : this.flat(); this.stills(); }
// where the traveller is, section by section
scout(H) {
const v = this.views, cl = (x) => Math.max(0, Math.min(1, x)), ss = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
if (this.snap) { if (this.snap.i === 5) return { in: [0, 0, 1, 0], out: [0, 0, 0, 0], w: [0, 0, 0.12, 0], trip: 18, vel: 0, fall: 1, end: 0, land: 0, gone: 0, beam: 1 }; const i = Math.min(3, this.snap.i); return { gone: 0, beam: 0, in: [0, 1, 2, 3].map((k) => k === i ? 1 : 0), out: [0, 0, 0, 0], w: [0, 1, 2, 3].map((k) => k === i ? 1 : 0), trip: 3 + i * 5, vel: 0, fall: i === 2 ? 0 : 0.2, end: this.snap.i === 4 ? 1 : 0, land: i === 3 ? 1 : 0 }; }
const q = [v.s1, v.s2, v.s3, v.s4].map((e) => e.getBoundingClientRect()), I = q.map((b) => ss(0.95, 0.3, b.top / H)), O = q.map((b, i) => i === 3 ? 0 : ss(0.72, 0.05, b.bottom / H));
const b6 = v.s6.getBoundingClientRect(), beam = ss(1.0, 0.3, b6.top / H), gone = ss(1.0, 0.3, b6.bottom / H); return { beam, gone, in: I, out: O, w: I.map((x, i) => x * (1 - O[i])), trip: this.way9 ?? 3, vel: this.vel || 0, fall: cl((-q[2].top / H - 0.22) / 1.1),  land: ss(0.92, 0.02, q[3].top / H), top: q };
}
// eased distance travelled, so the flight glides between scroll steps
travel(H, dt, t) {
const want = (H - this.views.s1.getBoundingClientRect().top) / H * 1.5 + 3 + t * 0.07 + (this.extra || 0), a = this.way9 ?? want, b = Math.abs(want - a) > 30 ? want : a + (want - a) * (1 - Math.exp(-dt * 5.5));
this.way9 = b; if (dt > 0) this.vel = (this.vel || 0) + (Math.max(-7, Math.min(7, (b - a) / dt)) - (this.vel || 0)) * (1 - Math.exp(-dt * 8));
}
flatTags() { const v = this.views, c = this.charts[this.state.pick]; if (!v.plot) return; const a = v.plot.getBoundingClientRect(), b = v.pin1.getBoundingClientRect(); [v.tagT, v.tagE, v.tagS].forEach((e, i) => { e.style.opacity = 1; e.style.visibility = 'visible'; e.style.transform = `translate(${(a.right - b.left + 12).toFixed(1)}px, ${(a.top - b.top + (1 - c.lv[i]) / 2 * a.height - 19).toFixed(1)}px)`; }); }
// StarLog is a route: approach a signal, read it, dive along its candles, leave through its gate
// pages turn by flying: out through this signal's gate, in to the next. Scrolling only enters and leaves
steer(H, dt, t) {
const b = this.views.s1.getBoundingClientRect(), ss = (a, z, x) => { const k = Math.max(0, Math.min(1, (x - a) / (z - a))); return k * k * (3 - 2 * k); };
this.lead = -b.top / H; const out = Math.max(0, Math.min(1, (H - b.bottom) / H / 0.62)), seen = (this.gone = Math.max(0, 1 - out * 5), this.lead > -0.6) && b.bottom > H * 0.35; let L = this.leg;
if (L && !seen) { this.setState({ pick: L.to, aim: L.to }); this.turn = L.turn + L.dir; this.extra = L.extra + L.dir * 2.4; this.leg = this.queue = L = null; }
if (L) {
L.k = Math.min(1, L.k + Math.min(dt, 0.05) / (this.queue != null ? 1.5 : 2.7)); const u = L.k, e = u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), g = 0.4 + L.dir * e, mid = L.dir > 0 ? g >= 1 : g < 0, i = mid ? L.to : L.from, s = mid ? g - L.dir : g;
if (mid && this.state.pick !== L.to) this.setState({ pick: L.to }); this.turn = L.turn + (mid ? L.dir : 0); this.extra = L.extra + L.dir * 2.4 * e;
if (u >= 1) { this.leg = null; const q = this.queue; this.queue = null; if (q != null && q !== L.to) this.page1(q); }
this.rest = 0.4; return [i, Math.max(0, Math.min(1, s))];
}
const want = out > 0 ? 0.4 + 0.6 * out : 0.4 * ss(0.02, 0.46, this.lead); this.rest = (this.rest ?? want) + (want - (this.rest ?? want)) * (1 - Math.exp(-dt * 6));
return [this.state.pick, Math.max(0, Math.min(1, this.rest + 0.022 * Math.sin(t * 0.4) * ss(0.3, 0.4, this.rest) * (1 - ss(0.4, 0.5, this.rest))))];
}
page1(i) {
if (i < 0 || i > 4) return; const from = this.leg ? this.leg.to : this.state.pick; this.setState({ aim: i });
if (!this.live) { this.setState({ pick: i }); this.stale = true; if (this.mq && this.mq.matches) setTimeout(() => this.stills(), 40); return; }
if (this.leg) { this.queue = i; return; } if (i === from) return;
this.leg = { from, to: i, dir: i > from ? 1 : -1, k: 0, turn: this.turn || 0, extra: this.extra || 0 };
}
// back to the homepage: a jump, so the whole flight doesn't play in reverse
home(e) {
e.preventDefault(); const page = this.views.hud && this.views.hud.parentNode; this.setState({ menu: false, reading: false });
window.scrollTo({ top: 0, behavior: 'instant' }); this.p = 0; this.way9 = this.gg = undefined;
if (page && page.animate && !(this.mq && this.mq.matches)) page.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
}
moonNow() {
const f = (((Date.now() / 86400000 - 10962.7597) / 29.530588853) % 1 + 1) % 1, lit = Math.round((1 - Math.cos(f * 2 * Math.PI)) * 50), n = lit > 97 ? 'Full moon' : lit < 3 ? 'New moon' : Math.abs(lit - 50) < 5 ? (f < 0.5 ? 'First quarter' : 'Last quarter') : (f < 0.5 ? 'Waxing' : 'Waning') + (lit > 50 ? ' gibbous' : ' crescent');
const k = Math.cos(f * 2 * Math.PI) * 9, a = f < 0.5 ? 1 : 0; return { text: `${n} tonight, ${lit}% lit`, d: `M10 1A9 9 0 0 ${a} 10 19A${Math.abs(k).toFixed(2)} 9 0 0 ${(k > 0) === (f < 0.5) ? 0 : 1} 10 1Z` };
}
// messages arrive when the channel comes into view, and the phone leans toward the cursor
tele() {
const e = this.views.phone, b = this.views.s6; if (!e || !b) return; const r = b.getBoundingClientRect(), H = window.innerHeight, wait = this.live && (e.getBoundingClientRect().top > H * 0.62 || r.bottom < 0); if (this.wait9 !== wait) { this.wait9 = wait; e.classList.toggle('wait', wait); }
const m = this.live && this.mouse && window.innerWidth > 760 ? this.mouse : [0, 0]; e.style.transform = `perspective(1100px) rotateY(${(m[0] * 9 - 7 * (window.innerWidth > 760 ? 1 : 0)).toFixed(2)}deg) rotateX(${(m[1] * 6).toFixed(2)}deg)`;
}
// the light on the dock's edge follows its outline
dock() {
const v = this.views, d = v.dock; this.tele(); if (!d || !d.clientWidth) return; const w = d.clientWidth, h = d.clientHeight, r = h / 2; if (this.dockW === w) return; this.dockW = w; [...d.querySelector('.edge').children].forEach((e) => { e.style.offsetPath = `path('M${r} 0H${w - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r}A${r} ${r} 0 0 1 ${r} 0Z')`; });
}
jump(k, i) {
const v = this.views, H = window.innerHeight; if (!this.live) return false;
const y = k ? v.s2.getBoundingClientRect().top + v.stage.clientHeight * (0.25 + 0.5 * i) : v.s1.getBoundingClientRect().top + v.stage.clientHeight * 0.62; if (!k) { this.leg = this.queue = null; this.setState({ pick: i, aim: i }); }
window.scrollTo({ top: window.scrollY + y, behavior: 'smooth' }); return true;
}
// words that ride along with the flight
words1(r, asp, W, H, base) {
const v = this.views, ss = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, st = !!base || !this.live, s = r.s;
const put = (e, o, x) => { e.style.opacity = o.toFixed(3); e.style.visibility = o < 0.01 ? 'hidden' : 'visible'; if (x !== undefined) e.style.transform = x; };
const L = st ? 0 : ss(0.02, 0.3, this.lead); put(v.head, 1 - L, `scale(${(1 + L * 1.1).toFixed(3)})`); v.head.style.filter = L > 0.002 && L < 0.99 ? `blur(${(L * 12).toFixed(1)}px)` : 'none';
const near = st ? 1 : ss(0.1, 0.22, s) * (1 - ss(0.5, 0.58, s)); put(v.info, near, `translateY(${((1 - ss(0.1, 0.24, s)) * 26).toFixed(1)}px)`); v.info.style.filter = near > 0.99 ? 'none' : `blur(${((1 - near) * 10).toFixed(1)}px)`;
put(v.pager, st ? 1 : ss(0.1, 0.34, this.lead) * Math.min(1, this.gone * 1.6));
const o = st ? 1 : ss(0.2, 0.3, s) * (1 - ss(0.56, 0.64, s)) * this.gone;
[v.tagT, v.tagE, v.tagS].forEach((e, k) => { const p = this.see(r, [1.86, r.y(k), 0], asp); put(e, p[2] > 0.1 ? o : 0, `translate(${((p[0] * H + W) / 2).toFixed(1)}px, ${((1 - p[1]) * H / 2 - 19).toFixed(1)}px)`); });
const g = this.see(r, [r.GX, r.gy - 0.62, 0], asp), go = st ? 0 : ss(0.62, 0.72, s) * (1 - ss(0.77, 0.83, s)) * this.gone; put(v.tagG, g[2] > 0.1 ? go : 0, `translate(${((g[0] * H + W) / 2).toFixed(1)}px, ${(Math.min(0.72, (1 - g[1]) / 2) * H).toFixed(1)}px) translateX(-50%)`);
}
// a coin hangs behind each signal like a moon
steer2(H, dt) {
const b = this.views.s2.getBoundingClientRect(), x = Math.max(0, Math.min(4, (-b.top / H - 0.25) / 0.5)), n = Math.min(3, Math.floor(x)), u = Math.max(0, Math.min(1, (x - n - 0.18) / 0.64)), want = n + u * u * (3 - 2 * u), f = this.gg ?? want;
this.gg = Math.abs(want - f) > 3 ? want : f + (want - f) * (1 - Math.exp(-dt * 6));
const i = Math.round(this.gg); if (i !== this.state.story && b.top < H * 0.6) this.setState({ story: i, reading: false });
else if (this.state.reading && (b.top > H * 0.6 || b.bottom < H * 0.4)) this.setState({ reading: false });
}
// a wheel of headlines, one in focus, each with its picture flying past
shown3(h) { return !!(h && h.shots && h.shots.length === 6 && h.shots.every(Boolean)); }
words2(pos, H, W) {
const v = this.views, tall = W < 700, D = Math.max(tall ? 168 : 196, Math.min(260, H * 0.285)), a = Math.min(1, pos / 0.45), q = a * a * (3 - 2 * a);
v.mast.style.transform = `scale(${(1 - (tall ? 0.45 : 0.62) * q).toFixed(4)})`;
[...v.wheel.children].filter((e) => e.classList.contains('hl')).forEach((e, i) => {
const o = i - pos, m = Math.abs(o), op = m < 1 ? 1 - 0.62 * m : Math.max(0, 0.38 * (1.7 - m) / 0.7), c = tall && o < 0 ? Math.max(0, 1 + o * 2) : 1;
e.style.opacity = (op * c).toFixed(3); e.style.visibility = op * c < 0.01 ? 'hidden' : 'visible'; e.style.zIndex = m < 0.5 ? 2 : 1;
e.style.transform = `translateY(calc(-50% + ${(o * D * (1 - 0.06 * m) + (o > 0 ? 22 * Math.min(1, o) : 0)).toFixed(1)}px)) rotateX(${(-o * 30).toFixed(2)}deg) scale(${(1 - 0.42 * Math.min(1, m) - 0.1 * Math.max(0, m - 1)).toFixed(4)})`;
e.style.filter = m < 0.04 ? 'none' : `blur(${Math.min(5, m * 1.1).toFixed(2)}px)`;
const k = Math.max(0, 1 - m * 3.2), l = e.querySelector('.act'); l.style.opacity = k.toFixed(3); l.style.visibility = k < 0.02 ? 'hidden' : 'visible';
});
const c = this.live ? this.mouse || [0, 0] : [0, 0], pics = [...v.pics.children].filter((e) => e.classList.contains('pic'));
pics.forEach((e, i) => {
if (this.shown3(this.hole)) { const on = Math.abs(i - pos) < 0.3; e.style.opacity = 0; e.style.filter = 'none'; e.style.transform = 'none'; e.style.visibility = on ? 'visible' : 'hidden'; e.style.pointerEvents = on ? 'auto' : 'none'; return; }
const o = i - pos, near = Math.max(0, -o), far = Math.max(0, o), op = o < 0 ? Math.max(0, 1 - near * near * 2.6) : Math.max(0, 1 - far * 1.25);
e.style.opacity = op.toFixed(3); e.style.visibility = op < 0.01 ? 'hidden' : 'visible'; e.style.zIndex = 9 - i; e.style.pointerEvents = Math.abs(o) < 0.3 ? 'auto' : 'none';
e.style.transform = `translate3d(${(near * near * 95 - far * (tall ? 0 : 42)).toFixed(2)}%, ${(near * -8).toFixed(2)}%, 0) rotateY(${((tall ? 0 : -7) + c[0] * 6 - near * 34 + far * 10).toFixed(2)}deg) rotateX(${(c[1] * 4).toFixed(2)}deg) scale(${(o < 0 ? 1 + near * 1.5 : 1 / (1 + far * 3.6)).toFixed(4)})`;
e.style.filter = Math.abs(o) < 0.03 ? 'none' : `blur(${Math.min(9, near * 14 + far * 4).toFixed(1)}px)`;
});
}
// stills for the canvas, exports and reduced motion
stills() {
const v = this.views, on = !this.live; this.stale = false;
[v.bg1, v.bg2, v.bg3, v.bg4, null, v.bg6].forEach((c, i) => {
if (!c) return; c.style.display = on ? 'block' : 'none'; if (!on) return;
const el = [v.s1, v.s2, v.s3, v.s4, v.s5, v.s6][i], W = el.clientWidth, H = el.clientHeight; if (!W || !H) return;
c.width = W; c.height = H; const g = c.getContext('2d');
if (this.hole) { this.snap = { i, el, W, H }; this.way = null; if (i === 1) this.words2(this.state.story, H, W); this.fly = this.route(this.state.pick, 0.4, W / H, [0, 0], 0); if (W > H) this.fly.S = [0.2, -0.04]; this.moon = null; if (!i) { this.rise(this.fly, 3, W / H, 1); this.words1(this.fly, W / H, W, H, el); } this.drawHole(this.hole, 3, 1); g.drawImage(this.hole.cv, 0, 0, W, H); this.snap = null; this.way = null; this.moon = null; }
else if (i === 3) { g.fillStyle = '#060a0b'; g.fillRect(0, 0, W, H); const r = this.rand(9); for (let x = 0; x < W; x += 5) { const y = H * (0.36 - 0.05 * x / W + 0.05 * Math.sin(x / W * 7) + 0.018 * Math.sin(x / W * 23)), l = H * (0.08 + 0.2 * r() * (0.6 + 0.4 * Math.sin(x / W * 11))), q = g.createLinearGradient(0, y - l, 0, y); q.addColorStop(0, 'rgba(255,122,77,0)'); q.addColorStop(0.5, 'rgba(60,150,150,.14)'); q.addColorStop(1, 'rgba(191,243,234,.5)'); g.fillStyle = q; g.fillRect(x, y - l, 4, l); } }
else { g.fillStyle = '#060a0b'; g.fillRect(0, 0, W, H); const r = this.rand(i + 5); for (let k = 0; k < 320; k++) { g.fillStyle = `rgba(210,235,232,${(0.1 + r() * 0.6).toFixed(2)})`; const d = 0.6 + r() * 1.5; g.fillRect(r() * W, r() * H, d, d); } }
});
if (on && !this.hole) { this.flatTags(); this.words2(this.state.story, v.pin.clientHeight, v.pin.clientWidth); }
if (on && this.hole) { const c = v.hero; this.place(3, 0, 0, c.clientWidth, c.clientHeight); this.drawHole(this.hole, 3, 0); }
}
hud() {
const v = this.views; if (!v.hud || !v.s4) return;
const h = this.page ? window.innerHeight : v.stage.clientHeight, q = [v.s1, v.s2, v.s3, v.s6, v.s4].map((e) => e.getBoundingClientRect().top), top = this.live && this.p > 0.82 && this.p < 0.93, mid = top, held = this.live && [0, 1, 2].some((i) => q[i] <= 2 && q[i + 1] >= h - 2);
const veil = q[0] < 30 && !held ? 1 : 0;
if (this.tone !== `${top}${mid}${veil}`) { this.tone = `${top}${mid}${veil}`; [['--veil', veil], ['--ink', top ? '#0A0E0E' : '#EEF3F2'], ['--paper', top ? '#E6EDEB' : '#050707'], ['--inv', top ? '1' : '0'], ['--axis', mid ? '#0A0E0E' : '#EEF3F2']].forEach(([a, b]) => v.hud.style.setProperty(a, b)); }
let y = 150 * Math.min(1, this.p), n = 'Orbit'; const mark = h * 0.4;
if (this.p > 0.48) n = 'Singularity';
if (this.page) for (let i = 0; i < 5; i++) if (q[i] < mark) { const end = i < 4 ? q[i + 1] : 0; y = 150 + 37.5 * i + (i < 4 ? 37.5 * Math.min(1, (mark - q[i]) / (end - q[i])) : 0); n = ['StarLog', 'Cosmic Journal', 'Risk', 'Telegram', 'Questions'][i]; }
v.mark.style.transform = `translateY(${y.toFixed(1)}px)`;
// names give way to the orange label; on phones the label shows only while you move
const now = performance.now(); if (Math.abs(y - (this.markY ?? y)) > 0.15 || n !== this.state.place) this.shown = now; this.markY = y;
[...v.mark.parentNode.querySelectorAll('.tick span')].forEach((e, i) => { const o = Math.abs([0, 150, 187.5, 225, 262.5, 300][i] - y) < 25 || e.textContent === n ? 'hidden' : 'visible'; if (e.style.visibility !== o) e.style.visibility = o; });
v.mark.firstElementChild.style.opacity = window.innerWidth > 760 || now - (this.shown || 0) < 1500 ? 1 : 0;
if (n !== this.state.place) { this.setState({ place: n }); }
}
aimLines() {
const v = this.views, W = v.stage.clientWidth, H = v.stage.clientHeight, pt = this.pt, fine = this.touch !== true && !this.away, inside = pt && Math.abs(pt[1]) < 1 && Math.abs(pt[0]) < W / H;
const o = this.crossO = (this.crossO || 0) + ((fine && inside && (this.p < 0.74 || this.p > 0.94) ? 1 : 0) - (this.crossO || 0)) * 0.14; v.cross.style.opacity = o.toFixed(3);
if (!pt) return; const x = pt[0] * H / 2 + W / 2, y = (1 - pt[1]) * H / 2, r = this.lagP = this.lagP || [x, y]; r[0] += (x - r[0]) * 0.22; r[1] += (y - r[1]) * 0.22;
this.grip = (this.grip || 0) + ((this.over ? 1 : 0) - (this.grip || 0)) * 0.2; v.ring.style.borderColor = this.over ? '#FF7A4D' : '#EEF3F2';
v.crossX.style.transform = `translateY(${y.toFixed(1)}px)`; v.crossY.style.transform = `translateX(${x.toFixed(1)}px)`; v.ring.style.transform = `translate(${r[0].toFixed(1)}px, ${r[1].toFixed(1)}px) scale(${(1 + Math.max(this.p < 0.05 && this.hit >= 0 ? (this.hov || 0) * 0.7 : 0, this.grip * 0.75)).toFixed(3)})`;
}
label() {
const { tag, stage } = this.views, c = this.coins[this.hit], on = this.hit >= 0;
if (on && this.state.tip !== this.hit) this.setState({ tip: this.hit });
const o = this.tagO = (this.tagO || 0) + ((on ? 1 : 0) - (this.tagO || 0)) * 0.16; tag.style.opacity = this.p > 0.015 ? 0 : o.toFixed(3);
if (c) { const W = stage.clientWidth, H = stage.clientHeight, w = tag.offsetWidth, x = c.X * H / 2 + W / 2 - w / 2, y = (1 - c.Y + c.R * 1.08) * H / 2 + 8; tag.style.transform = `translate(${Math.max(12, Math.min(W - w - 12, x)).toFixed(1)}px, ${Math.min(H - 48, y).toFixed(1)}px)`; }
}
fall(p) {
const { stage, copy, tape, cap0, cap1, cap2, cap3, cap4 } = this.views, W = stage.clientWidth, H = stage.clientHeight, s = this.shot(p, W, H);
const ss = (a, b) => { const k = Math.max(0, Math.min(1, (p - a) / (b - a))); return k * k * (3 - 2 * k); };
const hx = (s.sx + 1) / 2 * W, hy = (1 - s.sy) / 2 * H, words = this.words = this.words || [...copy.querySelectorAll('.w')];
if (this.wordW !== W + H) { this.wordW = W + H; const b = stage.getBoundingClientRect(); words.forEach((w) => { w.style.transform = 'none'; const q = w.getBoundingClientRect(); w.at = [q.left - b.left + q.width / 2, q.top - b.top + q.height / 2]; }); }
words.forEach((w, i) => {
const n = [2, 0, 3, 1, 4][i] * 0.013, e = ss(0.012 + n, 0.115 + n);
if (!e) { w.style.transform = w.style.filter = 'none'; w.style.opacity = 1; return; }
const dx = w.at[0] - hx, dy = w.at[1] - hy, a = e * e * 3.4, k = Math.pow(1 - e, 1.4) * (1 + Math.sin(e * 3.14) * 0.9), x = (dx * Math.cos(a) - dy * Math.sin(a)) * k, y = (dy * Math.cos(a) + dx * Math.sin(a)) * k, g = Math.atan2(y, x);
w.style.transform = `translate(${(x - dx).toFixed(1)}px, ${(y - dy).toFixed(1)}px) rotate(${g.toFixed(3)}rad) scale(${((1 - e) * (1 + e * 2.2) + 0.01).toFixed(3)}, ${(Math.pow(1 - e, 1.5) + 0.01).toFixed(3)}) rotate(${(-g + a * 0.3).toFixed(3)}rad)`;
w.style.filter = `blur(${(e * 5).toFixed(1)}px)`; w.style.opacity = (1 - ss(0.085 + n, 0.115 + n)).toFixed(3);
});
copy.style.visibility = p > 0.18 ? 'hidden' : 'visible';
tape.style.opacity = 1 - ss(0.02, 0.08);
tape.style.visibility = p > 0.08 ? 'hidden' : 'visible';
let top = 0;
[[cap0, 0.17, 0.32], [cap1, 0.332, 0.478], [cap3, 0.538, 0.612], [cap4, 0.613, 0.69], [cap2, 0.708, 0.812]].forEach(([el, a, b]) => {
const f = a > 0.5 && b < 0.7 ? 0.016 : a > 0.7 ? 0.02 : 0.045, o = ss(a, a + f) * (1 - ss(b - f, b));
el.style.opacity = o.toFixed(3); top = Math.max(top, o); el.style.filter = o > 0.99 || !o ? 'none' : `blur(${((1 - o) * 14).toFixed(1)}px)`;
});
this.cap = top;
}
renderVals() {
const s = this.state, still = () => { this.stale = true; if (this.mq && this.mq.matches) setTimeout(() => this.stills(), 40); }, go = (i) => (e) => { if (this.jump(0, i)) { e.preventDefault(); return; } this.setState({ pick: i, aim: i }); still(); }, tell = (i) => () => { if (this.state.story !== i) { this.setState({ story: i }); still(); } };
const cur = this.signals[s.pick];
return {
heroRef: this.heroRef, trackRef: this.trackRef, stageRef: this.stageRef, copyRef: this.copyRef, tagRef: this.tagRef, tapeRef: this.tapeRef, hudRef: this.hudRef, markRef: this.markRef, crossRef: this.crossRef, crossXRef: this.crossXRef, crossYRef: this.crossYRef, ringRef: this.ringRef, s1Ref: this.s1Ref, s2Ref: this.s2Ref, s3Ref: this.s3Ref, s4Ref: this.s4Ref,
place: s.place, menuOpen: s.menu, toggleMenu: () => this.setState({ menu: !s.menu }), closeMenu: () => this.setState({ menu: false }), cap0Ref: this.cap0Ref, cap1Ref: this.cap1Ref, cap2Ref: this.cap2Ref, cap3Ref: this.cap3Ref, cap4Ref: this.cap4Ref,
...Object.fromEntries(['bg1', 'bg2', 'bg3', 'bg4', 'bg5', 'bg6', 's5', 's6', 'phone', 'dock', 'ship', 'white', 'form', 'plot', 'tagT', 'tagE', 'tagS', 'pin', 'pin3', 'pin1', 'tagG', 'head', 'info', 'pager', 'mast', 'wheel', 'pics'].map((k) => [k + 'Ref', this[k + 'Ref']])),
noGl: !s.gl, story: (e) => { if (this.jump(1, s.pick)) e.preventDefault(); else tell(s.pick)(); }, tale: { ...this.ticks[s.story], title: this.news[s.story][0], meta: this.news[s.story][1], deck: this.news[s.story][2], p1: this.news[s.story][3], p2: this.news[s.story][4], link: `${this.ticks[s.story].coin} signal ↗`, go: go(s.story) },
reading: s.reading, wheelOn: s.reading ? 0 : 1, wheelHit: s.reading ? 'none' : 'auto', openStory: () => { this.setState({ reading: true }); setTimeout(() => this.views.shut && this.views.shut.focus({ preventScroll: true }), 60); }, closeStory: () => this.setState({ reading: false }), shutRef: this.shutRef, readKey: (e) => { if (e.key === 'Escape') this.setState({ reading: false }); },
art: this.shots[s.story][0], artAlt: this.shots[s.story][1],
tales: this.news.map(([title, when], i) => ({ title, when, src: this.shots[i][0], alt: this.shots[i][1], open: () => this.setState({ reading: true }), pick: (e) => { if (s.story === i) this.setState({ reading: true }); else if (this.jump(1, i)) e.preventDefault(); else tell(i)(); } })),
tip: this.ticks[this.coins[Math.max(0, s.tip || 0)].face],
pages: this.signals.map((q, i) => ({ n: i + 1, label: `Signal ${i + 1}, ${q.pair}, ${q.side}, ${q.status}`, cur: s.aim === i ? 'true' : 'false', ink: s.aim === i ? '#EEF3F2' : '#A3B0AD', line: s.aim === i ? 'rgba(238, 243, 242, 0.6)' : 'transparent', pick: () => this.page1(i) })),
first: s.aim === 0, last: s.aim === 4, prev: () => this.page1(s.aim - 1), next: () => this.page1(s.aim + 1),
swipeA: (e) => { const q = e.touches[0]; this.tap = [q.clientX, q.clientY]; }, swipeB: (e) => { const q = e.changedTouches[0], a = this.tap; if (!a) return; const x = q.clientX - a[0], y = q.clientY - a[1]; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.6) this.page1(this.state.aim + (x < 0 ? 1 : -1)); },
cur: { ...cur, ...this.charts[s.pick], base: cur.pair.split('/')[0], statusLow: cur.status.toLowerCase(), tone: cur.side === 'Long' ? '#BFF3EA' : '#FF9A78', gate: cur.end < 0 ? `Stopped out at ${cur.stop}` : cur.end === 1 ? `Hit target at ${cur.target}` : `Target ${cur.target}`, gateInk: cur.end < 0 ? '#FF9A78' : '#BFF3EA' },
price: '$29', demo: this.charts[2],
home: (e) => this.home(e), moon: this.moonNow(), menuWord: s.menu ? 'Close' : 'Menu', axisVis: s.menu ? 'hidden' : 'visible', ...Object.fromEntries(['StarLog', 'Cosmic Journal', 'Risk'].map((q, i) => ['at' + i, s.place === q ? 'true' : 'false'])), send: () => { this.wave0 = performance.now() / 1000; }
};
}
}
