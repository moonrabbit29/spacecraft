<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<aside class="pull told" aria-label="Did you know">
	<span
		style="display: block; margin-bottom: 8px; font-weight: 500; font-size: var(--t6); letter-spacing: 0; color: #FF9A78"
		>Did you know?</span
	>{@render children()}
</aside>
