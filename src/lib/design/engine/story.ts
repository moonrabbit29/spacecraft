import type { Navbar } from './navbar.js';
import { PageEngine } from './page.js';
import { copyStill, type Stage } from './stage.js';

type Parts = {
	root: HTMLElement;
	canvas: HTMLCanvasElement;
	body: HTMLElement;
	words: HTMLElement;
	article: HTMLElement;
	/** the small circle beside the text, and the big one with the next story */
	port: HTMLElement;
	nextPort: HTMLElement;
	air: HTMLElement;
	still: HTMLCanvasElement;
};
type Options = {
	navbar: Navbar;
	/** ids of the headings in the story */
	headings: string[];
	onlive: (live: boolean) => void;
	onpart: (part: number) => void;
};

export class StoryEngine extends PageEngine {
	private picture = '';
	private nextPicture = '';
	private inside = '';
	private depth = 0;
	private goal = 0;
	private origin: [number, number, number] = [0, 0, 4];
	private big = false;
	private stuck = false;
	private part = 0;
	private hush: ReturnType<typeof setTimeout> | undefined;

	constructor(
		private parts: Parts,
		private options: Options
	) {
		super(
			parts.root,
			parts.canvas,
			options.navbar,
			['deep', 'mote', 'hole', 'veil'],
			options.onlive
		);
	}

	show(picture: string, nextPicture: string) {
		this.picture = picture;
		this.nextPicture = nextPicture;
		this.stage?.load(picture);
		this.stage?.load(nextPicture);
	}

	/** into another story: the circle opens over everything. Resolves when it fills the window. */
	open(url: string, from: HTMLElement, isNext: boolean) {
		const r = (isNext ? this.parts.nextPort : from).getBoundingClientRect();
		this.big = isNext;
		this.origin = [r.left + r.width / 2, r.top + r.height / 2, isNext ? r.width / 2 : 3];
		this.inside = url;
		this.goal = 1;
		this.parts.body.style.opacity = '0';
		clearTimeout(this.hush);
		return new Promise<void>((done) => {
			this.hush = setTimeout(done, 1150);
		});
	}

	get busy() {
		return this.goal > 0;
	}

	/** the new story is here: start again from the top */
	land() {
		const { body, words } = this.parts;
		this.goal = 0;
		this.depth = 0;
		body.style.opacity = '1';
		if (this.live)
			words.animate(
				[
					{ opacity: 0, filter: 'blur(12px)', transform: 'translateY(24px)' },
					{ opacity: 1, filter: 'blur(0)', transform: 'none' }
				],
				{ duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' }
			);
		words.querySelector('h1')?.focus({ preventScroll: true });
		this.scrolled();
	}

	protected switched() {
		this.parts.still.style.display = this.live || !this.stage ? 'none' : 'block';
	}

	protected scrolled() {
		const H = window.innerHeight;
		const stuck = window.scrollY > H * 0.5;
		if (stuck !== this.stuck) this.navbar.stick((this.stuck = stuck));
		let part = 0;
		this.options.headings.forEach((id, i) => {
			const heading = document.getElementById(id);
			if (heading && heading.getBoundingClientRect().top < H * 0.4) part = i;
		});
		if (part !== this.part) this.options.onpart((this.part = part));
		if (!this.live) this.line(0);
	}

	/** here the star moves along the line as you read, so it shows how much is left */
	protected line(dt: number) {
		const r = this.parts.article.getBoundingClientRect();
		const H = window.innerHeight;
		const y = window.scrollY;
		const read =
			!r.height || H > 2400 ? 0 : Math.min(1, Math.max(0, y / Math.max(1, r.bottom + y - H * 0.8)));
		this.navbar.draw(dt, 16 + (this.root.clientWidth - 32) * read, true);
	}

	protected frame(stage: Stage, t: number, dt: number) {
		const { gl } = stage;
		const { port, nextPort, air } = this.parts;
		const W = stage.canvas.clientWidth;
		const H = window.innerHeight;
		if (this.goal) this.depth = Math.min(1, this.depth + dt / 1.05);
		const size = stage.fit(W, H);
		if (this.depth < 0.5) this.line(dt);
		gl.disable(gl.SCISSOR_TEST);
		gl.viewport(0, 0, size.w, size.h);
		stage.sky(t, W / H, size.h);

		const ring = (e: number) => 1 - 0.65 * Math.min(1, e * 3);
		if (this.depth < 0.999) {
			// the story picture closes into its circle as you scroll
			const p = Math.min(1, Math.max(0, window.scrollY / (H * 0.62)));
			const o = port.getBoundingClientRect();
			if (!o.width) {
				if (p < 1)
					stage.fall(t, W, H, size.h, [W / 2, H / 2, 40], 1, this.picture, ring, 1 - p * p);
			} else if (p < 1 || (o.bottom + o.height > 0 && o.top - o.height < H))
				stage.fall(
					t,
					W,
					H,
					size.h,
					[o.left + o.width / 2, o.top + o.height / 2, o.width / 2],
					1 - p,
					this.picture,
					ring
				);
			// and the next story waits at the end
			const n = nextPort.getBoundingClientRect();
			const seen = n.top - n.height * 0.4 < H && n.bottom + n.height * 0.4 > 0;
			if (seen && !(this.goal && this.big))
				stage.fall(
					t,
					W,
					H,
					size.h,
					[n.left + n.width / 2, n.top + n.height / 2, n.width / 2],
					0,
					this.nextPicture,
					ring
				);
			const box = air.getBoundingClientRect();
			this.scissor(stage, size, box, () => stage.aurora(t, box));
		}
		if (this.depth > 0.001) stage.fall(t, W, H, size.h, this.origin, this.depth, this.inside, ring);
	}

	protected stills(stage: Stage) {
		const { air, still } = this.parts;
		const w = air.clientWidth;
		const h = air.clientHeight;
		if (!w || !h) return;
		const height = this.fitStill(stage, still, w, h);
		stage.sky(11, w / h, height, undefined, true);
		stage.aurora(11, air.getBoundingClientRect());
		copyStill(stage, still, false);
	}

	destroy() {
		clearTimeout(this.hush);
		super.destroy();
	}
}
