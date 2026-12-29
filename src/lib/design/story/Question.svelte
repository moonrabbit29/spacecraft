<script lang="ts">
	import type { Snippet } from 'svelte';

	let { ask, children }: { ask: string; children: Snippet } = $props();
</script>

<details>
	<summary>{ask}<i aria-hidden="true"></i></summary>
	<div
		class="told"
		style="margin: 0 0 22px; max-width: 40em; font-size: var(--t5); line-height: 1.5; color: #A3B0AD"
	>
		{@render children()}
	</div>
</details>
