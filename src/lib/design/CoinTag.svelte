<script lang="ts">
	import { ink, percent } from './format.js';

	let {
		coin,
		change,
		inline = false
	}: { coin: string; change: number; inline?: boolean } = $props();
</script>

{#if inline}
	<span class="tk"><b>{coin}</b> <span style:color={ink(change)}>{percent(change)}</span></span>
{:else}
	<span class="co"><span>{coin}</span><span style:color={ink(change)}>{percent(change)}</span></span
	>
{/if}
