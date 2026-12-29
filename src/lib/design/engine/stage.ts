import { shaders, type ShaderName } from './shaders.js';

export type Point = [number, number];
export type Box = { left: number; top: number; width: number; height: number };
type Texture = { t: WebGLTexture; u: number };
export type Uniforms = Record<string, number | number[] | Texture | { v4: number[] }>;
type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Shape = { b: WebGLBuffer; n: number };

/** repeatable random numbers, so the page looks the same on every visit */
export function random(seed: number) {
	let a = seed * 7919 + 13;
	return () => {
		a = (a * 16807) % 2147483647;
		return (a & 0xfffff) / 0xfffff;
	};
}

const TONES = [
	[0.3, 0.13, 0.06],
	[0.05, 0.2, 0.23],
	[0.26, 0.15, 0.05],
	[0.24, 0.13, 0.08],
	[0.06, 0.2, 0.22]
];

/** One WebGL canvas behind the whole page, with the pieces both pages draw. */
export class Stage {
	pointer: Point | null = null;
	/** how far the stars have moved with the scroll */
	trip: number | undefined;
	/** pictures that have finished loading, or failed */
	loaded = 0;
	/** lowered on slow computers, to keep the motion smooth */
	quality = 1;
	onpicture: () => void = () => {};

	private programs = {} as Record<ShaderName, Program>;
	private shapes: Record<string, Shape> = {};
	private pictures = new Map<string, WebGLTexture>();
	private asked = new Set<string>();
	private none: WebGLTexture;
	private gone = false;

	private constructor(
		readonly canvas: HTMLCanvasElement,
		readonly gl: WebGL2RenderingContext,
		names: ShaderName[]
	) {
		for (const name of names) this.programs[name] = this.compile(...shaders[name]);
		const r = random(63);
		const motes: number[] = [];
		for (let i = 0; i < 2200; i++) motes.push(r(), r(), r(), r());
		this.shapes.quad = this.buffer([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]);
		this.shapes.mote = this.buffer(motes);
		if (names.includes('sheet')) this.shapes.mesh = this.buffer(mesh());
		this.none = this.texture();
		const dark = new Uint8Array([10, 18, 20, 255]);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, dark);
	}

	/** null when the browser has no WebGL2: the page then shows plain pictures */
	static create(canvas: HTMLCanvasElement, names: ShaderName[]) {
		try {
			const gl = canvas.getContext('webgl2', {
				alpha: false,
				antialias: false,
				powerPreference: 'high-performance'
			});
			return gl && new Stage(canvas, gl, names);
		} catch (error) {
			console.error(error);
			return null;
		}
	}

	private compile(vertex: string, fragment: string): Program {
		const { gl } = this;
		const p = gl.createProgram();
		for (const [kind, source] of [
			[gl.VERTEX_SHADER, vertex],
			[gl.FRAGMENT_SHADER, fragment]
		] as const) {
			const shader = gl.createShader(kind)!;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
				throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
			gl.attachShader(p, shader);
		}
		gl.bindAttribLocation(p, 0, 'a');
		gl.linkProgram(p);
		return { p, u: {} };
	}

	private buffer(data: number[]): Shape {
		const { gl } = this;
		const b = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, b);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
		return { b, n: data.length / 4 };
	}

	private texture() {
		const { gl } = this;
		const t = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, t);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
		return t;
	}

	load(url: string) {
		if (this.asked.has(url)) return;
		this.asked.add(url);
		fetch(url)
			.then((reply) => reply.blob())
			.then((blob) => createImageBitmap(blob))
			.then((image) => {
				if (this.gone) return;
				const { gl } = this;
				const t = this.texture();
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
				gl.generateMipmap(gl.TEXTURE_2D);
				this.pictures.set(url, t);
				this.onpicture();
			})
			.catch(() => {})
			.then(() => this.loaded++);
	}

	picture(url: string, unit: number): Texture {
		this.load(url);
		return { t: this.pictures.get(url) ?? this.none, u: unit };
	}

	/** fits the canvas to the window and returns its size in real pixels */
	fit(width: number, height: number) {
		const d = Math.min(1.5, window.devicePixelRatio || 1) * this.quality;
		const w = Math.round(width * d);
		const h = Math.round(height * d);
		if (this.canvas.style.height !== height + 'px') this.canvas.style.height = height + 'px';
		if (this.canvas.width !== w || this.canvas.height !== h) {
			this.canvas.width = w;
			this.canvas.height = h;
		}
		return { d, w, h };
	}

	follow(dt: number) {
		const y = (window.scrollY || 0) * 0.0014;
		const from = this.trip ?? y;
		this.trip = from + (y - from) * (1 - Math.exp(-dt * 6));
	}

	/** the pointer, in the units the shaders use, inside a box */
	near(box: Box): Point {
		const p = this.pointer;
		if (!p) return [9, 9];
		return [
			(((p[0] - box.left) / box.width) * 2 - 1) * (box.width / box.height),
			1 - ((p[1] - box.top) / box.height) * 2
		];
	}

	/** the sky and its stars, tinted a little by the story on show */
	sky(t: number, aspect: number, h: number, tone = { from: 0, to: 0, k: 0 }, plain = false) {
		const { gl } = this;
		const a = TONES[tone.from] ?? TONES[0];
		const b = TONES[tone.to] ?? a;
		const y = Math.min(1, Math.max(0, (window.scrollY || 0) / 900));
		const k = 0.26 * (1 - 0.35 * y);
		const tint = a.map(
			(q, i) => (q + (b[i] - q) * tone.k) * (1 - y * 0.7) * k + 0.028 * y * [0.6, 1.2, 1.3][i]
		);
		const shared = { uAsp: aspect, uT: t, uTrip: this.trip || 0, uPx: h, uBig: 0 };
		gl.disable(gl.BLEND);
		this.draw('deep', 'quad', {
			...shared,
			uTint: plain ? [0, 0, 0] : tint,
			uTintB: plain ? [0, 0, 0] : [0.05 * k, 0.13 * k, 0.15 * k]
		});
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE);
		this.draw('mote', 'mote', shared, gl.POINTS);
	}

	aurora(t: number, box: Box) {
		const { gl } = this;
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE);
		this.draw('veil', 'quad', {
			uAsp: box.width / box.height,
			uT: t,
			uPt: this.near(box),
			uTall: 0
		});
	}

	/**
	 * A circle showing a story picture. At open 0 it sits at [x, y, radius], at 1 it fills the window.
	 */
	fall(
		t: number,
		W: number,
		H: number,
		h: number,
		at: [number, number, number],
		open: number,
		url: string,
		ring: (eased: number) => number,
		fade = 1
	) {
		const { gl } = this;
		const a = W / H;
		const e = open < 0.5 ? 4 * open ** 3 : 1 - Math.pow(-2 * open + 2, 3) / 2;
		const s = 2 / H;
		const R0 = Math.max(0.004, at[2] * s);
		const full = Math.hypot(a, 1) * 1.25;
		const R = Math.exp(Math.log(R0) * (1 - e) + Math.log(full) * e);
		const cover = Math.max(1, a / 1.2);
		const C = [(at[0] - W / 2) * s * (1 - e), (H / 2 - at[1]) * s * (1 - e)];
		const S = R0 * 1.06 * (1 - e) + cover * 1.04 * e;
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		this.draw('hole', 'quad', {
			uAsp: a,
			uT: t,
			uPx: h / 2,
			uC: [C[0], C[1], R],
			uP: [C[0], C[1], Math.max(S, Math.min(R * 1.06, cover * 1.04))],
			uK: 0,
			uPt: this.near({ left: 0, top: 0, width: W, height: H }),
			uA: this.picture(url, 0),
			uB: this.picture(url, 1),
			uDim: 1 - 0.3 * e,
			uRing: ring(e),
			uFade: fade
		});
	}

	draw(name: ShaderName, shape: string, values: Uniforms, mode: number = this.gl.TRIANGLES) {
		const { gl } = this;
		const program = this.programs[name];
		gl.useProgram(program.p);
		gl.bindBuffer(gl.ARRAY_BUFFER, this.shapes[shape].b);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
		for (const key in values) {
			if (!(key in program.u)) program.u[key] = gl.getUniformLocation(program.p, key);
			const place = program.u[key];
			const x = values[key];
			if (!place) continue;
			if (typeof x === 'number') gl.uniform1f(place, x);
			else if (Array.isArray(x)) {
				if (x.length === 2) gl.uniform2fv(place, x);
				else gl.uniform3fv(place, x);
			} else if ('v4' in x) gl.uniform4fv(place, x.v4);
			else {
				gl.activeTexture(gl.TEXTURE0 + x.u);
				gl.bindTexture(gl.TEXTURE_2D, x.t);
				gl.uniform1i(place, x.u);
			}
		}
		gl.drawArrays(mode, 0, this.shapes[shape].n);
	}

	destroy() {
		this.gone = true;
		this.gl.getExtension('WEBGL_lose_context')?.loseContext();
	}
}

function mesh() {
	const net: number[] = [];
	for (let j = 0; j < 96; j++)
		for (let i = 0; i < 176; i++) {
			const x = -6.78 + i * 0.077;
			const z = -4.7 + j * 0.076;
			const X = x + 0.077;
			const Z = z + 0.076;
			net.push(x, z, 0, 0, X, z, 0, 0, x, Z, 0, 0, X, z, 0, 0, X, Z, 0, 0, x, Z, 0, 0);
		}
	return net;
}

/** calls draw on every frame, and lowers the picture quality when frames come late */
export function animate(stage: Stage, draw: (t: number, dt: number) => void) {
	let id = 0;
	let was = performance.now() / 1000;
	let slow = 0;
	let seen = 0;
	const step = (now: number) => {
		id = requestAnimationFrame(step);
		const t = now / 1000;
		const raw = t - was;
		was = t;
		if (raw < 1) {
			slow = slow * 0.94 + raw * 0.06;
			if (++seen > 45 && slow > 0.027) {
				stage.quality = Math.max(0.5, stage.quality * 0.8);
				seen = 0;
			}
		}
		draw(t, Math.min(0.1, Math.max(0, raw)));
	};
	id = requestAnimationFrame(step);
	return () => cancelAnimationFrame(id);
}

/** copies the stage into a normal canvas and fades its edges, for people who turned motion off */
export function copyStill(stage: Stage, to: HTMLCanvasElement, fadeEnd: boolean) {
	const x = to.getContext('2d')!;
	x.globalCompositeOperation = 'source-over';
	x.drawImage(stage.canvas, 0, 0);
	x.globalCompositeOperation = 'destination-in';
	const fade = x.createLinearGradient(0, 0, 0, to.height);
	fade.addColorStop(0, 'rgba(0,0,0,0)');
	fade.addColorStop(0.12, '#000');
	if (fadeEnd) fade.addColorStop(0.86, '#000');
	fade.addColorStop(1, fadeEnd ? 'rgba(0,0,0,0)' : '#000');
	x.fillStyle = fade;
	x.fillRect(0, 0, to.width, to.height);
}
