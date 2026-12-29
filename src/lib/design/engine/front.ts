import type { Coin } from '../types.js';
import { Intro } from './intro.js';
import type { Navbar } from './navbar.js';
import { PageEngine } from './page.js';
import { copyStill, type Box, type Stage } from './stage.js';

export type Way = 'All' | 'Rising' | 'Falling';
/** does this move belong to the chosen group */
export const fits = (change: number, way: Way) =>
	way === 'All' || (way === 'Rising') === change >= 0;

const SECTIONS = ['latest', 'signals', 'markets', 'picks', 'guides', 'telegram'];
// where the six coins sit on the sheet: rising ones on the right, falling ones on the left
const PLACES = [
	[0.72, -0.2],
	[1.8, -1.1],
	[1.36, 0.8],
	[-1.95, -0.7],
	[-0.62, -0.95],
	[-0.95, 0.95]
];
const PLACES_SLIM = [
	[0.5, -0.2],
	[2, -1.05],
	[1.4, 0.72],
	[-1.95, -1.05],
	[-0.85, 0.02],
	[-1.15, 1.0]
];

type Parts = {
	root: HTMLElement;
	canvas: HTMLCanvasElement;
	body: HTMLElement;
	lead: HTMLElement;
	words: HTMLElement;
	port: HTMLElement;
	sky: HTMLElement;
	air: HTMLElement;
	chat: HTMLElement;
	/** still pictures for the three scenes, used when nothing moves */
	stills: { lead: HTMLCanvasElement; sky: HTMLCanvasElement; air: HTMLCanvasElement };
	pins: Record<string, HTMLElement>;
};
type Options = {
	navbar: Navbar;
	/** the pictures of the top stories */
	pictures: string[];
	sheet: Coin[];
	onlive: (live: boolean) => void;
	oncurrent: (section: string) => void;
	onhot: (symbol: string) => void;
	onintro: (running: boolean) => void;
};

export class FrontEngine extends PageEngine {
	/** the last section somebody asked for: Latest and Opinions share a row on wide screens */
	want = '';
	private intro: Intro | null = null;
	private from = 0;
	private to = 0;
	private k = 0;
	private way: Way = 'All';
	private hot = '';
	private lifts: number[];
	private spots: { symbol: string; x: number; y: number }[] = [];
	private current = '';
	private stuck = false;
	private held: boolean | undefined;
	/** falling into a picture: how far, where to, from where, and if it starts in the big circle */
	private depth = 0;
	private goal = 0;
	private origin: [number, number, number] = [0, 0, 4];
	private inside = '';
	private main = false;
	private hush: ReturnType<typeof setTimeout> | undefined;

	constructor(
		private parts: Parts,
		private options: Options
	) {
		super(
			parts.root,
			parts.canvas,
			options.navbar,
			['deep', 'mote', 'hole', 'sheet', 'bang', 'veil'],
			options.onlive
		);
		this.lifts = options.sheet.map(() => 0);
		for (const url of options.pictures) this.stage?.load(url);
		const { signal } = this.events;
		parts.sky.addEventListener('mousemove', (event) => this.aim(event), { signal });
		parts.sky.addEventListener('mouseleave', () => options.onhot(''), { signal });
	}

	/** plays the opening burst, when there is room for it */
	welcome() {
		if (!this.live || window.scrollY >= 10) return;
		this.options.onintro(true);
		this.intro = new Intro(this.parts, new Set(this.options.pictures).size, () => {
			this.intro = null;
			this.options.onintro(false);
		});
	}

	setLead(i: number) {
		if (this.k > 0.5) this.from = this.to;
		this.to = i;
		this.k = 0;
		this.later();
		if (this.live)
			this.parts.words.animate(
				[
					{ opacity: 0, filter: 'blur(12px)', transform: 'translateX(26px)' },
					{ opacity: 1, filter: 'blur(0)', transform: 'none' }
				],
				{ duration: 750, easing: 'cubic-bezier(.2,.8,.2,1)' }
			);
	}

	setMarket(way: Way, hot: string) {
		this.way = way;
		this.hot = hot;
		this.later();
	}

	/** falls into a picture, starting at the thing that was pressed. Resolves when you are inside. */
	open(url: string, event: MouseEvent, isLead = false) {
		const from = event.currentTarget as HTMLElement;
		const { port, lead, body } = this.parts;
		const r = port.getBoundingClientRect();
		const q = from.getBoundingClientRect();
		const seen = r.top < window.innerHeight && r.bottom > 0;
		this.main = from === port || (isLead && seen && lead.contains(from));
		this.origin = this.main
			? [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]
			: [event.clientX || q.left + q.width / 2, event.clientY || q.top + q.height / 2, 3];
		this.inside = url;
		this.goal = 1;
		document.documentElement.style.overflow = 'hidden';
		body.style.opacity = '0';
		body.inert = true;
		clearTimeout(this.hush);
		return new Promise<void>((done) => {
			this.hush = setTimeout(done, this.live ? 1150 : 0);
		});
	}

	/** another picture while inside */
	turn(url: string) {
		this.inside = url;
	}

	close() {
		const { body } = this.parts;
		this.goal = 0;
		document.documentElement.style.overflow = '';
		body.inert = false;
		clearTimeout(this.hush);
		return new Promise<void>((done) => {
			this.hush = setTimeout(
				() => {
					body.style.opacity = '1';
					done();
				},
				this.live ? 330 : 0
			);
		});
	}

	protected switched() {
		const { stills, chat } = this.parts;
		for (const still of Object.values(stills))
			still.style.display = this.live || !this.stage ? 'none' : 'block';
		if (this.live) return;
		this.intro?.finish();
		chat.classList.remove('wait');
		this.held = undefined;
	}

	private get tone() {
		return { from: this.from, to: this.to, k: this.k };
	}

	protected scrolled() {
		if (this.live) return;
		this.marks();
		this.line(0);
	}

	/** which section you are in */
	private marks() {
		const H = window.innerHeight;
		const stuck = window.scrollY > 30;
		if (stuck !== this.stuck) this.navbar.stick((this.stuck = stuck));
		const top = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? 1e6;
		let at =
			['telegram', 'guides', 'picks', 'markets', 'latest'].find((id) => top(id) < H * 0.45) ?? '';
		// where Latest and Opinions share a row, the last one pressed counts
		if (at === 'latest') {
			const apart = top('signals') - top('latest') > 200;
			if (apart ? top('signals') < H * 0.45 : this.want === 'signals') at = 'signals';
		}
		if (at !== this.current) this.options.oncurrent((this.current = at));
	}

	protected line(dt: number) {
		const { navbar, current } = this;
		const W = window.innerWidth;
		const stop = SECTIONS.indexOf(current);
		const logo = navbar.centre(navbar.logo);
		let goal = logo;
		if (stop >= 0) {
			// phones have no words in the bar, so there the star walks from the logo to the menu button
			if (W <= 760) goal = logo + ((W - 43 - logo) * (stop + 1)) / 6;
			else {
				const link = current === 'telegram' ? navbar.join : navbar.link(current);
				if (link) goal = navbar.centre(link);
			}
		}
		navbar.draw(dt, goal);
	}

	protected frame(stage: Stage, t: number, dt: number) {
		const { gl } = stage;
		const { parts } = this;
		const W = stage.canvas.clientWidth;
		const H = window.innerHeight;

		this.k = this.from === this.to ? 0 : Math.min(1, this.k + dt / 1.5);
		if (this.k >= 1) {
			this.from = this.to;
			this.k = 0;
		}
		this.depth += Math.max(-dt / 0.75, Math.min(dt / 1.15, this.goal - this.depth));
		this.intro?.step(dt, stage.loaded);

		const size = stage.fit(W, H);
		this.marks();
		if (this.depth < 0.999) this.line(dt);
		const hold = parts.chat.getBoundingClientRect().top > H * 0.7;
		if (hold !== this.held) parts.chat.classList.toggle('wait', (this.held = hold));

		gl.disable(gl.SCISSOR_TEST);
		gl.viewport(0, 0, size.w, size.h);
		if (this.intro && this.intro.burst < 0) {
			gl.clearColor(0, 0, 0, 1);
			gl.clear(gl.COLOR_BUFFER_BIT);
			this.blast(stage, this.intro, W, H);
			return;
		}
		if (this.depth < 0.999) {
			stage.sky(t, W / H, size.h, this.tone);
			const o = parts.port.getBoundingClientRect();
			if (o.bottom + o.height * 1.1 > 0)
				this.portal(stage, t, { left: 0, top: 0, width: W, height: H }, size.h);
			const sky = parts.sky.getBoundingClientRect();
			this.scissor(stage, size, sky, (h) => this.fabric(stage, t, sky, h, dt));
			const air = parts.air.getBoundingClientRect();
			this.scissor(stage, size, air, () => stage.aurora(t, air));
		}
		if (this.depth > 0.001)
			stage.fall(t, W, H, size.h, this.origin, this.depth, this.inside, () => 1);
		if (this.intro && this.intro.burst < 3) this.blast(stage, this.intro, W, H);
	}

	protected stills(stage: Stage) {
		const { stills, sky, air } = this.parts;
		this.from = this.to;
		this.k = 0;
		const scenes: [HTMLCanvasElement, HTMLElement, (box: DOMRect, h: number) => void][] = [
			[stills.lead, stills.lead, (box, h) => this.portal(stage, 11, box, h)],
			[stills.sky, sky, (box, h) => this.fabric(stage, 11, box, h, 0)],
			[stills.air, air, (box) => stage.aurora(11, box)]
		];
		for (const [to, place, draw] of scenes) {
			const w = place.clientWidth;
			const h = place.clientHeight;
			if (!w || !h) continue;
			const height = this.fitStill(stage, to, w, h);
			stage.sky(11, w / h, height, this.tone, to !== stills.lead);
			draw(place.getBoundingClientRect(), height);
			copyStill(stage, to, true);
		}
	}

	private blast(stage: Stage, intro: Intro, W: number, H: number) {
		const { gl } = stage;
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		stage.draw('bang', 'quad', {
			uAsp: W / H,
			uT: intro.time + Math.max(0, intro.burst),
			uB: intro.burst,
			uLoad: intro.progress,
			uEnd: Math.min(1, intro.end / 0.66),
			uO: [((intro.x - W / 2) * 2) / H, ((H / 2 - intro.y) * 2) / H]
		});
	}

	/** the round picture of the top story, with its ring of candles */
	private portal(stage: Stage, t: number, box: Box, h: number) {
		if (this.depth > 0.02 && this.main) return;
		const { gl } = stage;
		const { pictures } = this.options;
		const p = this.parts.port.getBoundingClientRect();
		const s = 2 / box.height;
		const x = (p.left + p.width / 2 - box.left - box.width / 2) * s;
		const y = (box.height / 2 - (p.top + p.height / 2 - box.top)) * s;
		const R = (p.width / 2) * s;
		const burst = this.intro?.burst ?? 9;
		const born = Math.max(0, Math.min(1, (burst - 0.34) / 1.1));
		const grow = 1 + 2.3 * Math.pow(born - 1, 3) + 1.3 * Math.pow(born - 1, 2);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		stage.draw('hole', 'quad', {
			uAsp: box.width / box.height,
			uT: t,
			uPx: h / 2,
			uC: [x, y, R * Math.max(0.002, grow)],
			uP: [x, y, R * 1.06],
			uK: this.k * this.k * (3 - 2 * this.k),
			uPt: stage.near(box),
			uA: stage.picture(pictures[this.from], 0),
			uB: stage.picture(pictures[this.to], 1),
			uDim: 1,
			uRing: Math.max(0, Math.min(1, (burst - 0.8) / 1.1)),
			uFade: 1
		});
	}

	/** the market as a sheet of space: each coin lifts it or pulls it down by today's move */
	private fabric(stage: Stage, t: number, box: DOMRect, h: number, dt: number) {
		const { gl } = stage;
		const { sheet } = this.options;
		const aspect = box.width / box.height;
		const tall = box.width < 1000;
		const slim = box.width < 760;
		const s = 2 / box.height;
		const kx = slim ? 0.62 : 1;
		const kz = slim ? 1.5 : 1;
		const F = tall
			? Math.min((aspect * (slim ? 1.6 : 2)) / kx, 640 * s)
			: Math.min(2.2, aspect * 1.13);
		const O = tall ? [0, 1 - (slim ? 262 : 250) * s] : [-aspect * 0.29, -0.32];
		const ey = 1.9;
		const ez = 3.9;
		const cs = Math.cos(0.46);
		const sn = Math.sin(0.46);
		const seen = !this.live || box.top < window.innerHeight * 0.62;
		const places = slim ? PLACES_SLIM : PLACES;
		const coins = sheet.map(({ change, size }, i) => {
			const goal =
				seen && fits(change, this.way)
					? Math.sign(change) * (0.12 + 0.32 * Math.sqrt(Math.abs(change)))
					: 0;
			this.lifts[i] = this.live
				? this.lifts[i] + (goal - this.lifts[i]) * (1 - Math.exp(-dt * 2.2))
				: goal;
			return [
				places[i][0] * kx,
				places[i][1] * kz,
				this.lifts[i] * (1 + 0.05 * Math.sin(t * 0.9 + i * 2)),
				(0.18 + 0.043 * Math.cbrt(size)) * (slim ? 0.8 : 1)
			];
		});
		const see = (x: number, y: number, z: number) => {
			const dy = y - ey;
			const dz = ez - z;
			const w = dz * cs - dy * sn;
			return [(x * F) / w + O[0], ((dy * cs + dz * sn) * F) / w + O[1]];
		};
		let pointer = [9, 9];
		if (stage.pointer && this.live) {
			const p = stage.near(box);
			const a = (p[0] - O[0]) / F;
			const b = (p[1] - O[1]) / F;
			const vy = b * cs - sn;
			const vz = cs + b * sn;
			if (vy < -0.05) pointer = [(a * -ey) / vy, ez - (vz * -ey) / vy];
		}
		const hot = sheet.findIndex(({ symbol }) => symbol === this.hot);
		const [hx, hz, , hs] = coins[hot] ?? [0, 0, 0, 0];
		const values = {
			uAsp: aspect,
			uT: t,
			uPx: h / 2,
			uO: [O[0], O[1], F],
			uC: { v4: coins.flat() },
			uM: pointer,
			uHot: { v4: [hx, hz, hs, hot >= 0 ? 1 : 0] }
		};
		// first only the depth, so near folds hide far ones; then only the light, so the sky stays one background
		gl.enable(gl.BLEND);
		gl.enable(gl.DEPTH_TEST);
		gl.depthFunc(gl.LEQUAL);
		gl.clear(gl.DEPTH_BUFFER_BIT);
		gl.colorMask(false, false, false, false);
		stage.draw('sheet', 'mesh', values);
		gl.colorMask(true, true, true, true);
		gl.blendFunc(gl.ONE, gl.ONE);
		stage.draw('sheet', 'mesh', values);
		gl.disable(gl.DEPTH_TEST);

		this.spots = coins.map(([x, z, lift], i) => {
			const { symbol } = sheet[i];
			const b = see(x, Math.max(0, lift) + 0.08, z);
			const left = ((b[0] / aspect + 1) / 2) * box.width;
			const top = ((1 - b[1]) / 2) * box.height;
			const pin = this.parts.pins[symbol];
			const on = Math.min(1, Math.abs(lift) / 0.15);
			if (pin) {
				pin.style.transform = `translate(${left.toFixed(1)}px, ${(top - 54).toFixed(1)}px) translateX(-50%)`;
				pin.style.opacity = String(on * on);
			}
			return { symbol, x: left, y: top + ((lift > 0 ? 0.08 : 0.16) * box.height) / 2 };
		});
	}

	/** finds the coin under the pointer on the sheet */
	private aim(event: MouseEvent) {
		if ((event.target as Element).closest('table')) return;
		const box = this.parts.sky.getBoundingClientRect();
		const x = event.clientX - box.left;
		const y = event.clientY - box.top;
		let best = '';
		let distance = 46;
		this.spots.forEach((spot, i) => {
			if (!fits(this.options.sheet[i].change, this.way)) return;
			const d = Math.hypot(x - spot.x, Math.max(0, Math.abs(y - spot.y) - box.height * 0.05));
			if (d < distance) {
				distance = d;
				best = spot.symbol;
			}
		});
		this.options.onhot(best);
	}

	destroy() {
		this.intro?.finish();
		clearTimeout(this.hush);
		document.documentElement.style.overflow = '';
		super.destroy();
	}
}
