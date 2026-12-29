<script lang="ts">
	// where the price sits between the lowest and highest of the past year
	import type { Check } from './types.js';

	let { check, money }: { check: Check; money: (price: number) => string } = $props();

	const at = (price: number) => ((price - check.low) / (check.high - check.low)) * 100;
</script>

<figure style="margin: 30px 0 0">
	<div
		role="img"
		aria-label="The price is {Math.round(
			at(check.close)
		)}% of the way from the lowest to the highest price of the past year"
		style="position: relative; height: 24px"
	>
		<span
			style="position: absolute; inset: 11px 0; border-radius: 1px; background: rgba(238, 243, 242, .26)"
		></span><span
			style="position: absolute; top: 3px; width: 2px; height: 18px; margin-left: -1px; background: #A3B0AD"
			style:left="{at(check.average200)}%"
		></span><span
			style="position: absolute; top: 6px; width: 12px; height: 12px; margin-left: -6px; border-radius: 50%; background: #FF7A4D; box-shadow: 0 0 0 5px rgba(255, 122, 77, .2)"
			style:left="{at(check.close)}%"
		></span>
	</div>
	<figcaption
		style="display: flex; justify-content: space-between; gap: 16px; margin-top: 8px; font-size: var(--t6); color: #A3B0AD; font-variant-numeric: tabular-nums"
	>
		<span>Low {money(check.low)}</span><span style="text-align: center"
			>Past year. Dot: price. Line: 200-day average.</span
		><span style="text-align: right">High {money(check.high)}</span>
	</figcaption>
</figure>
