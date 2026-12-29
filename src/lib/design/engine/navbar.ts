type Parts = {
	bar: HTMLElement;
	line: HTMLCanvasElement;
	brand: HTMLElement;
	menu: HTMLButtonElement;
};
type Line = {
	n: number;
	/** height and speed of every point */
	w: Float32Array;
	v: Float32Array;
	/** where the line wants to be */
	T: Float32Array | null;
	/** the star, and its speed */
	x: number | null;
	vx: number;
	/** the pointer: how strongly it pulls, and where */
	p: number;
	px: number;
};

const INK = [238, 243, 242];
const FIRE = [255, 122, 77];
// the logo has three shapes: resting, ready to fly when you point at it, and a folded dart that takes off when you press it
const SHAPES = [
	[
		24,
		1,
		27.9,
		7,
		29.8,
		13.8,
		29.8,
		21.5,
		29.8,
		35,
		24,
		39.5,
		18.2,
		35,
		18.2,
		21.5,
		18.2,
		13.8,
		20.1,
		7,
		24,
		1,
		33,
		20.5,
		33,
		36.5,
		43.5,
		42,
		43.5,
		36.5,
		43.5,
		32.5,
		42,
		29.5,
		39.2,
		26.7,
		12,
		20,
		43,
		47.5,
		18.8,
		3,
		0,
		...INK,
		5,
		7,
		7,
		...FIRE
	],
	[
		24,
		-3,
		27.2,
		4,
		28.8,
		11,
		28.8,
		19.5,
		28.8,
		34.5,
		24,
		41,
		19.2,
		34.5,
		19.2,
		19.5,
		19.2,
		11,
		20.8,
		4,
		24,
		-3,
		33.2,
		13.5,
		33.2,
		32,
		49.5,
		44.5,
		50,
		37.5,
		48.6,
		30.5,
		43.6,
		23.6,
		38.6,
		18.6,
		10,
		18,
		45,
		53.5,
		17.6,
		3.3,
		-1.5,
		...INK,
		...FIRE,
		...FIRE
	],
	[
		24,
		-5,
		26.6,
		3,
		27.9,
		11,
		27.9,
		20,
		27.9,
		35,
		24,
		41,
		20.1,
		35,
		20.1,
		20,
		20.1,
		11,
		21.4,
		3,
		24,
		-5,
		30.8,
		14.5,
		30.8,
		36,
		37.4,
		47,
		37.8,
		40,
		37.8,
		32.5,
		36,
		24.5,
		33.4,
		18.2,
		10,
		18,
		45,
		68,
		16.6,
		2.6,
		-74,
		...INK,
		...FIRE,
		...FIRE
	]
];
/** places of the values the drawing and the springs treat in a special way */
const LIFT = 42;

/** The moving parts of the navbar: the line that bends, the spaceship logo and the phone menu. */
export class Navbar {
	private links: HTMLAnchorElement[];
	private events = new AbortController();
	private sunk = new Map<HTMLElement, string>();
	private still = window.matchMedia('(prefers-reduced-motion: reduce)');
	private L: Line | null = null;
	private pointer: number | undefined;
	private open = false;
	private craft = 0;
	private pose = { x: SHAPES[0].slice(), v: SHAPES[0].map(() => 0) };
	private flying = false;
	private over = false;
	private lit = 0;
	private wing = 0;
	private back: ReturnType<typeof setTimeout> | undefined;

	constructor(private parts: Parts) {
		const { bar, brand } = parts;
		const { signal } = this.events;
		this.links = [...bar.querySelectorAll<HTMLAnchorElement>('.nav')];
		bar.addEventListener('mousemove', (event) => this.pointAt(event.clientX), { signal });
		bar.addEventListener('mouseleave', () => this.pointAt(undefined), { signal });
		bar.addEventListener(
			'focusin',
			(event) => {
				const r = (event.target as Element).getBoundingClientRect();
				this.pointAt(r.left + r.width / 2);
			},
			{ signal }
		);
		bar.addEventListener('focusout', () => this.pointAt(undefined), { signal });
		bar.addEventListener('keydown', (event) => event.key === 'Escape' && this.escape(), { signal });
		brand.addEventListener('mouseenter', () => this.hover(true), { signal });
		brand.addEventListener('mouseleave', () => this.hover(false), { signal });
		brand.addEventListener('focus', () => brand.matches(':focus-visible') && this.hover(true), {
			signal
		});
		brand.addEventListener('blur', () => this.hover(false), { signal });
	}

	stick(on: boolean) {
		this.parts.bar.classList.toggle('stuck', on);
	}

	private pointAt(x: number | undefined) {
		this.pointer = x === undefined ? undefined : x - this.parts.bar.getBoundingClientRect().left;
	}

	link(section: string) {
		return this.links.find((link) => link.hash === '#' + section);
	}

	/** phones: every link sits in one menu under the bar */
	fold(open: boolean) {
		if (open === this.open) return;
		this.open = open;
		const { bar, menu } = this.parts;
		bar.classList.toggle('open', open);
		menu.setAttribute('aria-expanded', String(open));
		menu.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
		document.documentElement.style.overflow = open ? 'hidden' : '';
	}

	toggle() {
		this.fold(!this.open);
	}

	private escape() {
		if (!this.open) return;
		this.fold(false);
		this.parts.menu.focus();
	}

	private hover(on: boolean) {
		this.over = on;
		if (this.craft !== 2) this.ship(on ? 1 : 0);
	}

	get flown() {
		return this.craft === 2;
	}

	get join() {
		return this.parts.bar.querySelector('.go');
	}

	/** pressed: fold into a dart, shake the line, leave through the top and glide back in from below */
	press() {
		if (this.craft === 2 || this.still.matches) return false;
		this.lit = performance.now();
		this.ship(2);
		clearTimeout(this.back);
		this.back = setTimeout(() => {
			const mode = this.over ? 1 : 0;
			this.pose.x = SHAPES[mode].slice();
			this.pose.x[LIFT] = 34;
			this.pose.v.fill(0);
			this.ship(mode);
		}, 660);
		const r = this.parts.brand.firstElementChild!.getBoundingClientRect();
		const x = r.left + r.width / 2;
		if (this.L)
			for (let i = 0; i < this.L.n; i++) this.L.v[i] += 420 * Math.exp(-(((i * 8 - x) / 34) ** 2));
		return true;
	}

	private ship(mode: number) {
		this.craft = mode;
		if (this.flying) return;
		const S = this.pose;
		if (this.still.matches) {
			S.x = SHAPES[mode].slice();
			S.v.fill(0);
			this.drawShip(0);
			return;
		}
		let was = performance.now();
		this.flying = true;
		const step = (now: number) => {
			const dt = Math.min(0.04, (now - was) / 1000);
			const to = SHAPES[this.craft];
			const fast = this.craft === 2;
			const h = dt / 4;
			was = now;
			for (let n = 0; n < 4; n++)
				for (let i = 0; i < to.length; i++) {
					const up = i === LIFT && fast;
					const dip = up && now - this.lit < 230;
					const pull = up ? (dip ? 300 : 75) : fast ? 620 : 300;
					const drag = up ? (dip ? 24 : 7) : fast ? 34 : 21;
					S.v[i] += (((dip ? 5 : to[i]) - S.x[i]) * pull - S.v[i] * drag) * h;
					S.x[i] += S.v[i] * h;
				}
			let rest = 0;
			for (let i = 0; i < to.length; i++)
				rest = Math.max(rest, Math.abs(to[i] - S.x[i]) + Math.abs(S.v[i]) * 0.05);
			if (rest < 0.02 && this.craft !== 1) {
				S.x = to.slice();
				S.v.fill(0);
				this.drawShip(0);
				this.flying = false;
				return;
			}
			this.drawShip(now / 1000);
			this.wing = requestAnimationFrame(step);
		};
		this.wing = requestAnimationFrame(step);
	}

	private drawShip(t: number) {
		const group = this.parts.brand.querySelector('g');
		if (!group) return;
		const [hull, right, left, wick, eye, flame] = group.children;
		const a = this.pose.x;
		const f = (q: number) => q.toFixed(2);
		const p = (i: number) => f(a[i]) + ' ' + f(a[i + 1]);
		const color = (i: number) =>
			`rgb(${[0, 1, 2].map((k) => Math.round(Math.max(0, Math.min(255, a[i + k])))).join()})`;
		const fin = (mirrored: boolean) => {
			const q = (i: number) => f(mirrored ? 48 - a[22 + i] : a[22 + i]) + ' ' + f(a[23 + i]);
			return `M${q(0)}L${q(2)}L${q(4)}L${q(6)}C${q(8)} ${q(10)} ${q(12)}Z`;
		};
		const flicker = this.craft ? Math.sin(t * 34) * 1.3 + Math.sin(t * 21) * 0.9 : 0;
		hull.setAttribute(
			'd',
			`M${p(0)}C${p(2)} ${p(4)} ${p(6)}L${p(8)}L${p(10)}L${p(12)}L${p(14)}C${p(16)} ${p(18)} ${p(20)}Z`
		);
		right.setAttribute('d', fin(false));
		left.setAttribute('d', fin(true));
		wick.setAttribute('d', `M24 ${f(a[36])}L24 ${f(a[37])}`);
		eye.setAttribute('cy', f(a[40]));
		eye.setAttribute('r', f(Math.max(0, a[41])));
		flame.setAttribute('d', `M24 ${f(a[38])}L24 ${f(a[39] + flicker)}`);
		group.setAttribute('transform', `translate(0 ${f(a[LIFT])})`);
		group.setAttribute('opacity', f(Math.max(0, Math.min(1, 1 - (a[LIFT] - 8) / 24))));
		for (const part of [hull, right, left]) part.setAttribute('fill', color(43));
		wick.setAttribute('stroke', color(43));
		eye.setAttribute('fill', color(46));
		flame.setAttribute('stroke', color(49));
	}

	/** where the star rests, as a distance from the left end of the line */
	centre(element: Element) {
		const r = element.getBoundingClientRect();
		return r.left + r.width / 2 - this.parts.line.getBoundingClientRect().left;
	}

	get logo() {
		return this.parts.brand.firstElementChild!;
	}

	/**
	 * The line under the navbar: a small star rests at goal, and the line bends under it and under
	 * the pointer. With trail, the part behind the star glows, to show how much you have read.
	 */
	draw(dt: number, goal: number, trail = false) {
		const c = this.parts.line;
		if (!c.clientWidth) return;
		const W = c.clientWidth;
		const H = 52;
		const mid = 25.5;
		const d = Math.min(2, window.devicePixelRatio || 1);
		const n = Math.ceil(W / 8) + 1;
		if (this.L?.n !== n)
			this.L = {
				n,
				w: new Float32Array(n),
				v: new Float32Array(n),
				T: null,
				x: null,
				vx: 0,
				p: 0,
				px: 0
			};
		const L = this.L!;
		if (c.width !== Math.round(W * d)) {
			c.width = Math.round(W * d);
			c.height = H * d;
		}
		let star = L.x === null || !dt ? goal : L.x;
		if (L.x === null || !dt) L.vx = 0;
		for (let k = 0; k < 4 && dt; k++) {
			const h = dt / 4;
			L.vx += ((goal - star) * 34 - L.vx * 10.5) * h;
			star += L.vx * h;
		}
		L.x = star;
		if (this.pointer !== undefined && dt)
			L.px = L.p < 0.03 ? this.pointer : L.px + (this.pointer - L.px) * (1 - Math.exp(-dt * 14));
		const pull = this.pointer !== undefined ? 1 : 0;
		L.p = dt ? L.p + (pull - L.p) * (1 - Math.exp(-dt * 9)) : 0;

		const T = new Float32Array(n);
		const bell = (x: number, m: number, s: number) => 1 / Math.pow(1 + ((x - m) / s) ** 2, 1.5);
		for (let i = 0; i < n; i++) {
			const x = i * 8;
			T[i] = 11 * bell(x, star, 42) + 8 * L.p * bell(x, L.px, 46);
			if (L.T && dt) L.w[i] = Math.max(-8, Math.min(8, L.w[i] - (T[i] - L.T[i]) * 0.55));
		}
		L.T = T;
		if (dt) {
			const m = Math.max(1, Math.ceil(dt * 120));
			const h = dt / m;
			for (let k = 0; k < m; k++) {
				for (let i = 1; i < n - 1; i++)
					L.v[i] +=
						(6500 * (L.w[i - 1] + L.w[i + 1] - 2 * L.w[i]) - 40 * L.w[i] - 3.2 * L.v[i]) * h;
				for (let i = 1; i < n - 1; i++) L.w[i] += L.v[i] * h;
			}
		} else {
			L.w.fill(0);
			L.v.fill(0);
		}

		const at = (x: number) => {
			const q = Math.max(0, Math.min(n - 1.001, x / 8));
			const i = Math.floor(q);
			const f = q - i;
			return (T[i] + L.w[i]) * (1 - f) + (T[i + 1] + L.w[i + 1]) * f;
		};
		const g = c.getContext('2d')!;
		g.setTransform(d, 0, 0, d, 0, 0);
		g.clearRect(0, 0, W, H);
		const path = (a: number, z: number) => {
			g.beginPath();
			for (let x = a; x < z; x += 4) g.lineTo(x, mid + at(x));
			g.lineTo(z, mid + at(z));
		};
		const glow = (x: number, s: number, color: string, alpha: number) => {
			const q = g.createLinearGradient(x - s, 0, x + s, 0);
			q.addColorStop(0, `rgba(${color},0)`);
			q.addColorStop(0.5, `rgba(${color},${alpha})`);
			q.addColorStop(1, `rgba(${color},0)`);
			g.strokeStyle = q;
			path(Math.max(0, x - s), Math.min(W, x + s));
			g.stroke();
		};
		g.lineCap = 'round';
		g.lineWidth = 1;
		g.strokeStyle = 'rgba(238,243,242,.2)';
		path(0, W);
		g.stroke();
		g.lineWidth = 1.5;
		if (trail) {
			const q = g.createLinearGradient(0, 0, Math.max(1, star), 0);
			q.addColorStop(0, 'rgba(255,150,110,.18)');
			q.addColorStop(1, 'rgba(255,150,110,.7)');
			g.strokeStyle = q;
			path(0, star);
			g.stroke();
		}
		if (L.p > 0.02) glow(L.px, 130, '150,240,228', 0.9 * L.p);
		glow(star, 150, '255,150,110', 1);
		const tail = Math.max(-260, Math.min(260, L.vx * 0.2));
		if (Math.abs(tail) > 6) {
			const q = g.createLinearGradient(star, 0, star - tail, 0);
			q.addColorStop(0, 'rgba(255,238,228,1)');
			q.addColorStop(1, 'rgba(255,140,95,0)');
			g.strokeStyle = q;
			g.lineWidth = 2.5;
			path(Math.max(0, Math.min(star, star - tail)), Math.min(W, Math.max(star, star - tail)));
			g.stroke();
		}
		const y = mid + at(star) - 3.5;
		const q = g.createRadialGradient(star, y, 0, star, y, 18);
		q.addColorStop(0, 'rgba(255,170,130,.75)');
		q.addColorStop(0.3, 'rgba(255,122,77,.28)');
		q.addColorStop(1, 'rgba(255,122,77,0)');
		g.fillStyle = q;
		g.fillRect(star - 18, y - 18, 36, 36);
		g.fillStyle = '#FFF6F0';
		g.beginPath();
		g.arc(star, y, 2.8, 0, 7);
		g.fill();

		// the words sink a little with the line
		for (const link of this.links) {
			const sink =
				W > 760
					? `translateY(${(at(link.offsetLeft + link.offsetWidth / 2) * 0.34).toFixed(1)}px)`
					: '';
			if (this.sunk.get(link) === sink) continue;
			this.sunk.set(link, sink);
			link.style.transform = sink;
		}
	}

	destroy() {
		this.events.abort();
		this.fold(false);
		cancelAnimationFrame(this.wing);
		clearTimeout(this.back);
	}
}
