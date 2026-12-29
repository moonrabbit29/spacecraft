<script lang="ts">
	import PriceChart from '../PriceChart.svelte';
	import { storyContext } from './context.js';

	const page = $derived(storyContext()());
</script>

{#if page.chart}
	<PriceChart chart={page.chart} name={page.coin.name} note={page.labels.chart} />
{/if}
