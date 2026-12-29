<script lang="ts">
	import { onMount } from 'svelte';
	import { mountHole } from './blackhole-shader.js';

	let {
		mode = 0,
		class: klass = '',
		style = '',
		ariaHidden,
		role,
		ariaLabel
	}: {
		mode?: number;
		class?: string;
		style?: string;
		ariaHidden?: boolean | 'true' | 'false';
		role?: string;
		ariaLabel?: string;
	} = $props();

	let canvas: HTMLCanvasElement | undefined = $state();
	let cleanup: (() => void) | undefined;

	onMount(() => {
		if (!canvas) return;
		cleanup = mountHole(canvas, mode);
		return () => cleanup?.();
	});
</script>

<canvas
	bind:this={canvas}
	data-mode={mode}
	aria-hidden={ariaHidden}
	role={role}
	aria-label={ariaLabel}
	class={klass}
	style={style}
></canvas>
