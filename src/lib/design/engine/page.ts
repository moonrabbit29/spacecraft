import type { Navbar } from './navbar.js';
import type { ShaderName } from './shaders.js';
import { animate, Stage } from './stage.js';

/** What both pages share: when to move, when to stand still, and how to clean up afterwards. */
export abstract class PageEngine {
	/** true while the canvas is moving: false with reduced motion, without WebGL, or in a very tall window */
	live = false;
	readonly stage: Stage | null;
	protected events = new AbortController();
	private still = window.matchMedia('(prefers-reduced-motion: reduce)');
	private halt = () => {};
	private wait: ReturnType<typeof setTimeout> | undefined;
	private observer = new ResizeObserver(() => this.later());

	constructor(
		protected root: HTMLElement,
		private canvas: HTMLCanvasElement,
		protected navbar: Navbar,
		shaders: ShaderName[],
		private onlive: (live: boolean) => void
	) {
		this.stage = Stage.create(canvas, shaders);
	}

	start() {
		const { signal } = this.events;
		const resize = () => this.size();
		window.addEventListener('resize', resize, { signal });
		this.still.addEventListener('change', resize, { signal });
		window.addEventListener('scroll', () => this.scrolled(), { signal, passive: true });
		window.addEventListener(
			'pointermove',
			(event) => {
				if (this.stage && event.pointerType !== 'touch')
					this.stage.pointer = [event.clientX, event.clientY];
			},
			{ signal, passive: true }
		);
		if (this.stage) this.stage.onpicture = () => this.later();
		this.observer.observe(this.root);
		document.fonts.ready.then(() => this.later());
		this.size();
	}

	private size() {
		if (window.innerWidth > 760) this.navbar.fold(false);
		const { stage } = this;
		const h = window.innerHeight;
		const page = h < 2400;
		this.live = page && !this.still.matches && !!stage;
		this.root.style.setProperty('--h', (page ? Math.max(560, h) : 900) + 'px');
		this.halt();
		this.halt = () => {};
		this.canvas.style.display = this.live ? 'block' : 'none';
		this.onlive(this.live);
		this.switched();
		if (this.live && stage)
			this.halt = animate(stage, (t, dt) => {
				stage.follow(dt);
				this.frame(stage, t, dt);
			});
		else {
			this.canvas.style.height = '';
			this.later();
		}
	}

	/** draws the still pictures again, once things have settled */
	protected later() {
		clearTimeout(this.wait);
		if (this.live) return;
		this.wait = setTimeout(() => {
			if (this.live || this.events.signal.aborted) return;
			this.line(0);
			if (!this.stage) return;
			this.stage.trip = 2;
			this.stage.pointer = null;
			this.stills(this.stage);
		}, 60);
	}

	/** the footer aurora, drawn only inside the footer */
	protected scissor(
		stage: Stage,
		size: { d: number; w: number; h: number },
		box: DOMRect,
		draw: (height: number) => void
	) {
		if (box.bottom <= 0 || box.top >= window.innerHeight || !box.height) return;
		const { gl } = stage;
		const { d, w, h } = size;
		const x = Math.round(box.left * d);
		const y = Math.round((window.innerHeight - box.bottom) * d);
		const width = Math.round(box.width * d);
		const height = Math.round(box.height * d);
		gl.enable(gl.SCISSOR_TEST);
		gl.viewport(x, y, width, height);
		gl.scissor(
			Math.max(0, x),
			Math.max(0, y),
			Math.min(w, width),
			Math.max(0, Math.min(h, y + height) - Math.max(0, y))
		);
		draw(height);
		gl.disable(gl.SCISSOR_TEST);
		gl.viewport(0, 0, w, h);
	}

	/** makes the hidden stage as large as a still picture needs, and returns its height */
	protected fitStill(stage: Stage, to: HTMLCanvasElement, w: number, h: number) {
		const { gl, canvas } = stage;
		const q = Math.min(1.5, 2000 / w);
		canvas.width = to.width = Math.round(w * q);
		canvas.height = to.height = Math.round(h * q);
		gl.disable(gl.SCISSOR_TEST);
		gl.viewport(0, 0, canvas.width, canvas.height);
		return canvas.height;
	}

	protected abstract frame(stage: Stage, t: number, dt: number): void;
	protected abstract stills(stage: Stage): void;
	protected abstract line(dt: number): void;
	protected abstract scrolled(): void;
	/** called when the page starts or stops moving */
	protected abstract switched(): void;

	destroy() {
		this.events.abort();
		this.halt();
		clearTimeout(this.wait);
		this.observer.disconnect();
		this.stage?.destroy();
	}
}
