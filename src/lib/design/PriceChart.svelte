<script lang="ts">
	import { candles } from './candles.js';
	import { DOWN, ink, percent, shortDate, UP } from './format.js';
	import type { Chart } from './types.js';

	type Props = {
		chart: Chart;
		name: string;
		note: string;
		/** prices to mark: the level above, then the level below */
		levels?: [number, number];
	};
	let { chart, name, note, levels }: Props = $props();

	const periods = ['1 month', '2 months', '3 months'];
	const spoken = ['one month', 'two months', 'three months'];
	let period = $state(0);
	/** the day under the pointer, or -1 */
	let day = $state(-1);

	const plot = $derived(
		candles(chart, chart.spans[period], {
			width: 680,
			top: 40,
			bottom: 262,
			gap: 2.6,
			include: levels
		})
	);
	const at = $derived(day < 0 ? plot.n - 1 : day);
	const price = $derived(plot.closes[at + 1]);
	const change = $derived((price / plot.closes[0] - 1) * 100);
	const money = $derived(
		chart.unit +
			price.toLocaleString('en-US', {
				minimumFractionDigits: chart.dec,
				maximumFractionDigits: chart.dec
			})
	);

	function move(event: PointerEvent & { currentTarget: HTMLElement }) {
		const r = event.currentTarget.getBoundingClientRect();
		const i = Math.floor(((event.clientX - r.left) / r.width) * plot.n);
		day = Math.min(plot.n - 1, Math.max(0, i));
	}
</script>

<figure style="margin: 40px 0 0">
	<div
		style="display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 14px 24px; margin-bottom: 16px"
	>
		<div>
			<span style="font-size: var(--t6); color: #A3B0AD">{name}, {shortDate(plot.days[at])}</span>
			<div
				style="display: flex; align-items: baseline; gap: 12px; font-variant-numeric: tabular-nums"
			>
				<span
					style="font-weight: 300; font-size: var(--t2); line-height: 1.1; letter-spacing: -.045em"
					>{money}</span
				><span style:color={ink(change)}>{percent(change)}</span>
			</div>
		</div>
		<div role="group" aria-label="Chart period" style="display: flex; gap: 6px">
			{#each periods as label, i (label)}
				<button
					class="chip"
					aria-pressed={period === i}
					onclick={() => {
						period = i;
						day = -1;
					}}>{label}</button
				>
			{/each}
		</div>
	</div>
	<div
		role="presentation"
		style="position: relative"
		onpointermove={move}
		onpointerleave={() => (day = -1)}
	>
		<svg
			viewBox="0 0 680 270"
			width="100%"
			role="img"
			aria-label="{name} price, {percent(plot.change)} over {spoken[period]}"
			style="display: block; overflow: visible; touch-action: pan-y"
			>{#each levels ?? [] as level, i (i)}<path
					d="M0 {plot.y(level).toFixed(1)}H680"
					stroke={i ? DOWN : UP}
					stroke-width="1.5"
				/>{/each}<path d={plot.up} fill={UP} /><path d={plot.down} fill="#FF7A4D" /><path
				d="M0 {plot.y(plot.closes[plot.n]).toFixed(1)}H680"
				stroke="#EEF3F2"
				stroke-opacity=".45"
				stroke-dasharray="3 6"
			/>{#if day >= 0}<path
					d="M{((day + 0.5) * plot.width).toFixed(1)} 30V266"
					stroke="#EEF3F2"
					stroke-opacity=".7"
				/>{/if}</svg
		>
	</div>
	<figcaption
		style="display: flex; justify-content: space-between; gap: 16px; margin-top: 10px; font-size: var(--t6); color: #A3B0AD"
	>
		<span style="white-space: nowrap">{shortDate(plot.days[0])}</span><span>{note}</span><span
			style="white-space: nowrap">{shortDate(plot.days[plot.n - 1])}</span
		>
	</figcaption>
</figure>
