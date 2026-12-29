<script lang="ts">
	import { onMount } from 'svelte';
	import { BlackHoleEngine } from './blackhole-engine.js';

	let {
		controller = null,
		class: klass = '',
		style = 'display:block;width:100%;height:100%',
		ariaHidden,
		role,
		ariaLabel
	}: {
		/** Pass the Tour controller to drive the full scroll flight. Omit for the opening frame. */
		controller?: any;
		class?: string;
		style?: string;
		ariaHidden?: boolean | 'true' | 'false';
		role?: string;
		ariaLabel?: string;
	} = $props();

	let canvas: HTMLCanvasElement | undefined = $state();
	let cleanup: (() => void) | undefined;
	let engine: any;

	onMount(() => {
		if (!canvas) return;
		if (controller) {
			controller.registerView('hero', canvas);
			return () => {
				if (controller.views.hero === canvas) controller.views.hero = null;
			};
		}
		engine = new BlackHoleEngine();
		cleanup = engine.startOpening(canvas);
		return () => {
			cleanup?.();
			cleanup = undefined;
			engine = null;
		};
	});
</script>

<canvas
	bind:this={canvas}
	aria-hidden={ariaHidden}
	role={role}
	aria-label={ariaLabel}
	class={klass}
	style={style}
></canvas>
