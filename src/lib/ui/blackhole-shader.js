// @ts-nocheck
// Shared WebGL black-hole canvas code from the SpaceCraft design bundle
// (StarLog, Cosmic Journal and Article pages). Shaders are preserved verbatim.

export function mountHole(cv, mode) {
	const gl = cv && cv.getContext('webgl');
	if (!gl) return () => {};

	const pr = gl.createProgram();
	[
		[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],
		[
			gl.FRAGMENT_SHADER,
			`precision highp float;uniform vec2 R;uniform float T,M;
void main(){vec2 u=gl_FragCoord.xy/R;vec3 mint=vec3(.55,.9,.86),warm=vec3(1.,.66,.42),c=vec3(0.);
if(M>.5){float d=u.y-(.15+2.6*(u.x-.5)*(u.x-.5));c=mint*(exp(-abs(d)*45.)+.3*exp(-abs(d)*7.))*(.85+.15*sin(u.x*30.-T));}
else{vec2 p=(gl_FragCoord.xy-.5*R)/min(R.y,R.x*.75);float r=length(p),a=atan(p.y,p.x);
vec2 q=vec2(p.x,(p.y+.03)*4.2);float e=length(q),b=atan(q.y,q.x);
float disk=smoothstep(.25,.33,e)*smoothstep(.8,.36,e)*(.6+.25*sin(e*70.-T*2.+b*2.)+.15*sin(e*23.-b*5.+T));
float halo=exp(-abs(r-.27)*28.)*(.55+.45*sin(a))*(.8+.2*sin(a*7.-T));
c=mint*(halo+.25*exp(-abs(r-.34)*9.))+warm*exp(-abs(r-.228)*110.);
c*=smoothstep(.2,.23,r);
float front=step(p.y,-.03);
c+=mix(mint,warm,smoothstep(.65,.3,e))*disk*1.3*max(front,smoothstep(.2,.23,r));}
float al=clamp(max(c.r,max(c.g,c.b)),0.,1.);
if(M<.5)al=max(al,1.-smoothstep(.21,.23,length((gl_FragCoord.xy-.5*R)/min(R.y,R.x*.75))));
gl_FragColor=vec4(min(c,1.),al);}`
		]
	].forEach(([t, s]) => {
		const h = gl.createShader(t);
		gl.shaderSource(h, s);
		gl.compileShader(h);
		gl.attachShader(pr, h);
	});
	gl.linkProgram(pr);
	gl.useProgram(pr);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	const loc = (n) => gl.getUniformLocation(pr, n);
	const R = loc('R');
	const T = loc('T');
	const M = loc('M');
	const still = matchMedia('(prefers-reduced-motion: reduce)');
	let raf = 0;
	let disposed = false;

	const paint = (t) => {
		if (disposed) return;
		const w = cv.clientWidth;
		const h = cv.clientHeight;
		if (!w || !h) return;
		if (cv.width !== w || cv.height !== h) {
			cv.width = w;
			cv.height = h;
		}
		gl.viewport(0, 0, w, h);
		gl.uniform2f(R, w, h);
		gl.uniform1f(T, still.matches ? 0 : t / 1400);
		gl.uniform1f(M, mode);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};

	const tick = (t) => {
		paint(t);
		if (!disposed && !still.matches) raf = requestAnimationFrame(tick);
	};

	const kick = () => {
		cancelAnimationFrame(raf);
		if (disposed) return;
		if (still.matches) paint(0);
		else raf = requestAnimationFrame(tick);
	};

	if (still.matches) paint(0);
	else raf = requestAnimationFrame(tick);
	still.addEventListener('change', kick);
	window.addEventListener('resize', kick);

	return () => {
		disposed = true;
		cancelAnimationFrame(raf);
		still.removeEventListener('change', kick);
		window.removeEventListener('resize', kick);
		const lose = gl.getExtension('WEBGL_lose_context');
		if (lose) lose.loseContext();
	};
}
