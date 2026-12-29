import { random } from './stage.js';

const SKIP = ['pointerdown', 'keydown', 'wheel', 'touchmove'];

type Parts = {
	root: HTMLElement;
	body: HTMLElement;
	words: HTMLElement;
	canvas: HTMLCanvasElement;
	port: HTMLElement;
};

/** The loading screen: one point of light holds everything until the pictures are here, then it bursts. */
export class Intro {
	/** time since the start, and since the burst (-1 before it) */
	time = 0;
	burst = -1;
	progress = 0;
	/** how far the last beat before the burst has come, in seconds */
	end = 0;
	x = 0;
	y = 0;
	private fonts = false;
	private moves: Animation[] = [];
	private last = 0;
	private from = 0;
	private limit: ReturnType<typeof setTimeout>;
	private events = new AbortController();
	private headline: { copy: HTMLElement; real: HTMLElement } | null = null;

	constructor(
		private parts: Parts,
		private pictures: number,
		private ondone: () => void
	) {
		parts.body.style.visibility = 'hidden';
		document.documentElement.style.overflow = 'hidden';
		document.fonts.ready.then(() => (this.fonts = true));
		// any press, key or scroll skips it, and it can never hold the page for long
		const skip = () => this.finish();
		for (const name of SKIP)
			window.addEventListener(name, skip, { passive: true, signal: this.events.signal });
		this.limit = setTimeout(skip, 14000);
	}

	step(dt: number, loaded: number) {
		const r = this.parts.port.getBoundingClientRect();
		this.x = r.left + r.width / 2;
		this.y = r.top + r.height / 2;
		// the light keeps the same clock as the flying pieces, so a slow machine cannot pull them apart
		if (this.burst >= 0) {
			this.from ||= performance.now() - 16;
			this.burst = (performance.now() - this.from) / 1000;
			if (this.burst > this.last) this.finish();
			return;
		}
		this.time += dt;
		const parts = this.pictures + 1;
		const real =
			this.time > 7 ? 1 : (Math.min(this.pictures, loaded) + (this.fonts ? 1 : 0)) / parts;
		const goal = Math.min(real, this.time / 1.25);
		this.progress = Math.min(
			1,
			this.progress + Math.max(0, goal - this.progress) * (1 - Math.exp(-dt * 9))
		);
		if (this.progress > 0.985) {
			this.end += dt;
			if (this.end > 0.66) this.explode();
		}
	}

	/** every piece of the first screen flies out of the burst, floats a moment, then locks into its place */
	private explode() {
		const { root, body, words, canvas } = this.parts;
		const W = window.innerWidth;
		const H = window.innerHeight;
		const rnd = random(29);
		const list: [Element, DOMRect][] = [];
		const add = (e: Element | null) => {
			const r = e?.getBoundingClientRect();
			if (e && r?.width && r.top < H && r.bottom > 0 && getComputedStyle(e).visibility !== 'hidden')
				list.push([e, r]);
		};
		body.style.visibility = '';
		this.burst = 0;

		// the headline breaks into words: a copy flies, the real one waits
		const real = words.querySelector('h1')!;
		const copy = real.cloneNode(false) as HTMLElement;
		copy.setAttribute('aria-hidden', 'true');
		for (const word of real.textContent!.trim().split(/\s+/)) {
			const piece = document.createElement('span');
			piece.textContent = word;
			piece.style.display = 'inline-block';
			copy.append(piece, ' ');
		}
		Object.assign(copy.style, {
			position: 'absolute',
			margin: '0',
			left: real.offsetLeft + 'px',
			top: real.offsetTop + 'px',
			width: real.offsetWidth + 1 + 'px'
		});
		words.append(copy);
		real.style.visibility = 'hidden';
		this.headline = { copy, real };

		root
			.querySelectorAll('.bar .logo > *, .bar .nav, .bar .date, .bar .go, .mn, .tick')
			.forEach(add);
		for (const e of words.children) {
			if (e === real) [...copy.children].forEach(add);
			else if (e !== copy) add(e);
		}
		const top = root.querySelector('.top')?.parentElement;
		if (top) {
			const all = [...top.children];
			all.filter((e) => !e.matches('.top')).forEach(add);
			all.filter((e) => e.matches('.top')).forEach(add);
		}

		const gap = Math.min(0.075, 1.6 / list.length);
		const line = (alpha: number) => `1px solid rgba(191, 243, 234, ${alpha})`;
		list.forEach(([e, r], i) => {
			const wide = r.width > W * 0.5;
			const at = 1 + i * gap;
			const D = at + 0.46;
			const cx = r.left + r.width / 2;
			const cy = r.top + r.height / 2;
			const spin = (rnd() - 0.5) * (wide ? 6 : 56);
			let sx = (rnd() - 0.5) * (wide ? 60 : Math.min(640, W * 0.6));
			let sy = (rnd() - 0.35) * Math.min(440, H * 0.46);
			sx = Math.max(r.width / 2 + 12, Math.min(W - r.width / 2 - 12, cx + sx)) - cx;
			if (wide) sx = 0;
			const low = H - 60 - rnd() * H * 0.34;
			sy = (cy + sy > H - 60 ? low : Math.max(40 + rnd() * 60, cy + sy)) - cy;
			const far = (x: number, y: number, z: number, a: number) =>
				`translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a.toFixed(1)}deg) scale(${z})`;
			const drift = [(rnd() - 0.5) * 34, (rnd() - 0.5) * 26];
			const near = wide ? 1.12 : 1.25 + rnd() * 0.95;
			const out = wide ? 0 : 0.18 + rnd() * 0.3;
			this.moves.push(
				e.animate(
					[
						{
							transform: far(this.x - cx, this.y - cy, 0.04, spin * 4),
							opacity: 0,
							easing: 'cubic-bezier(.08,.7,.2,1)'
						},
						{ offset: 0.05 / D, opacity: 0 },
						{ offset: 0.16 / D, opacity: 1 },
						{
							offset: 0.4 / D,
							transform: far(
								sx + (cx + sx - this.x) * out,
								sy + (cy + sy - this.y) * out,
								near,
								-spin * 1.6
							),
							opacity: 1,
							easing: 'cubic-bezier(.4,0,.3,1)'
						},
						{ offset: 0.86 / D, transform: far(sx, sy, 0.94, spin), opacity: 1, easing: 'linear' },
						{
							offset: at / D,
							transform: far(sx + drift[0], sy + drift[1], 0.94, spin * 0.8),
							opacity: 1,
							easing: 'cubic-bezier(.45,0,.15,1.12)'
						},
						{ transform: 'none', opacity: 1 }
					],
					{ duration: D * 1000, fill: 'backwards' }
				)
			);
			// the outline of the piece, which flashes as it locks
			const T = D + 0.5;
			const soft = wide || e.matches('.go, .top') ? {} : { borderRadius: '10px' };
			if (!wide)
				this.moves.push(
					e.animate(
						[
							{ ...soft, outline: line(0), outlineOffset: '9px' },
							{ offset: 0.5 / T, outline: line(0.17), outlineOffset: '9px' },
							{ offset: at / T, outline: line(0.17), outlineOffset: '9px' },
							{ offset: D / T, outline: line(0.85), outlineOffset: '5px' },
							{ ...soft, outline: line(0), outlineOffset: '3px' }
						],
						{ duration: T * 1000 }
					)
				);
			this.last = Math.max(this.last, T);
		});

		// the whole view shakes, hard at first and then less
		const kick: { translate: string; rotate: string; scale: string }[] = [];
		for (let i = 0; i <= 16; i++) {
			const e = i === 16 ? 0 : Math.pow(1 - i / 16, 2.2);
			const g = Math.min(20, W * 0.022) * e;
			const x = (i % 2 ? 1 : -1) * g * (0.6 + rnd() * 0.4);
			const y = (rnd() - 0.5) * 2 * g;
			kick.push({
				translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`,
				rotate: `${((rnd() - 0.5) * 1.5 * e).toFixed(2)}deg`,
				scale: (1 + 0.07 * e).toFixed(3)
			});
		}
		const shift = kick.map(({ translate }) => ({ translate }));
		this.moves.push(canvas.animate(kick, { duration: 780 }));
		for (const [e] of list) this.moves.push(e.animate(shift, { duration: 780 }));
		for (const [name, offset] of [
			['.glass', 0.7],
			['.line', 0.45]
		] as const) {
			const e = root.querySelector(name);
			if (e)
				this.moves.push(
					e.animate([{ opacity: 0 }, { offset, opacity: 0 }, { opacity: 1 }], {
						duration: 2400,
						fill: 'backwards'
					})
				);
		}
	}

	finish() {
		if (this.events.signal.aborted) return;
		this.events.abort();
		clearTimeout(this.limit);
		document.documentElement.style.overflow = '';
		for (const move of this.moves) move.cancel();
		if (this.headline) {
			this.headline.copy.remove();
			this.headline.real.style.visibility = '';
		}
		this.parts.body.style.visibility = '';
		this.ondone();
	}
}
