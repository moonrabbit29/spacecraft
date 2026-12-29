<script lang="ts">
	import { resolve } from '$app/paths';
	import { ink, percent, shortDate } from '$lib/design/format.js';
	import PriceChart from '$lib/design/PriceChart.svelte';
	import ReadingPage from '$lib/design/ReadingPage.svelte';
	import TelegramIcon from '$lib/design/TelegramIcon.svelte';
	import type { CheckCard } from '$lib/design/types.js';
	import YearRange from '$lib/design/YearRange.svelte';

	let { data } = $props();

	const check = $derived(data.check);
	const coin = $derived(data.coin);

	const money = $derived((price: number) => {
		const digits = { minimumFractionDigits: check.dec, maximumFractionDigits: check.dec };
		return check.unit + price.toLocaleString('en-US', digits);
	});

	const rows = $derived(
		[
			{ name: 'Level above', price: check.above },
			{ name: 'Level below', price: check.below },
			{ name: '50-day average', price: check.average50 },
			{ name: '200-day average', price: check.average200 },
			{ name: 'Highest in the past year', price: check.high },
			{ name: 'Lowest in the past year', price: check.low }
		].map((row) => ({ ...row, away: (row.price / check.close - 1) * 100 }))
	);

	const outcomes = $derived.by(() => {
		const under = check.close < check.average200;
		const say = check.outcomes ?? {
			above: 'It would get past a price where sellers stepped in before.',
			below: 'It would fall through a price where buyers stepped in before.',
			average: `Its long trend would look ${under ? 'better' : 'weaker'} than it does now.`
		};
		return [
			{ when: `It closes above ${money(check.above)}`, then: say.above },
			{ when: `It closes below ${money(check.below)}`, then: say.below },
			{
				when: `It closes ${under ? 'above' : 'below'} its 200-day average, ${money(check.average200)}`,
				then: say.average
			}
		];
	});

	const mood = $derived.by(() => {
		if (!check.mood) return '';
		const { score, headlines } = check.mood;
		const sign = score < 0 ? 'minus ' : '';
		return `News about ${coin.name} scored ${sign}${Math.abs(score).toFixed(2)} across ${headlines} headlines, on a scale from minus 1 to plus 1. That measures the tone of the news, not the price.`;
	});

	const headings = [
		{ id: 'where', name: 'Where the price is' },
		{ id: 'levels', name: 'Which levels matter' },
		{ id: 'strength', name: 'How strong the move is' },
		{ id: 'change', name: 'What would change the picture' }
	];

	const card = (other: CheckCard) => ({
		...other,
		href: resolve('/markets/[slug]', { slug: other.slug }),
		line: `${other.name}, ${shortDate(other.date)}`
	});
</script>

<ReadingPage
	title={check.title}
	summary={check.summary}
	image={check.image}
	date={check.date}
	minutes={1}
	byline={data.labels.byline}
	{coin}
	section={{ name: 'Markets', href: resolve('/#markets') }}
	inside="In this chart check"
	{headings}
	related={data.related.map(card)}
	next={{ ...card(data.next), label: 'Next chart check', go: 'Fall into the chart' }}
>
	<h2 id="where">Where the price is</h2>
	<p>{check.where}</p>
	<YearRange {check} {money} />
	{#if data.chart}
		{#key check.slug}<PriceChart
				chart={data.chart}
				name={coin.name}
				note={data.labels.chart}
				levels={[check.above, check.below]}
			/>{/key}
		<p style="margin: 14px 0 0; font-size: var(--t6); color: #A3B0AD">
			The two lines are the level above and the level below, explained next.
		</p>
	{/if}

	<h2 id="levels">Which levels matter</h2>
	<p>A level is a price where it has turned around before. It is a rough area, not a wall.</p>
	<p>{check.levels}</p>
	<table class="tb nums" style="margin-top: 26px">
		<thead
			><tr
				><th scope="col">{data.labels.figures}</th><th scope="col">Price</th><th scope="col"
					>From {money(check.close)}</th
				></tr
			></thead
		>
		<tbody
			>{#each rows as row (row.name)}<tr
					><th scope="row">{row.name}</th><td style="font-weight: 500">{money(row.price)}</td><td
						style:color={ink(row.away)}>{percent(row.away)}</td
					></tr
				>{/each}</tbody
		>
	</table>
	{#if check.note}<p style="margin-top: 14px; font-size: var(--t6); color: #A3B0AD">
			{check.note}
		</p>{/if}

	<h2 id="strength">How strong the move is</h2>
	<p>
		The trend strength score (ADX) is {Math.round(check.trend)}.
		{check.trend > 25
			? 'Above 25 counts as a strong trend, but it does not say which way.'
			: 'Below 25 counts as a weak trend.'}
	</p>
	<p>{check.strength}</p>
	{#if mood}<p>{mood}</p>{/if}

	<h2 id="change">What would change the picture</h2>
	<table class="tb scen">
		<thead
			><tr
				><th scope="col" style="width: 42%">If this happens</th><th scope="col">It could mean</th
				></tr
			></thead
		>
		<tbody
			>{#each outcomes as q (q.when)}<tr
					><th scope="row" style="font-weight: 500">{q.when}</th><td>{q.then}</td></tr
				>{/each}</tbody
		>
	</table>

	<p style="margin: 36px 0 0; font-size: var(--t6); line-height: 1.5; color: #A3B0AD">
		{data.labels.story}
	</p>

	{#snippet cards()}
		<div class="card">
			<p style="margin: 0; font-size: var(--t4); font-weight: 500; line-height: 1.3">
				Not a forecast
			</p>
			<p style="margin: 8px 0 18px; font-size: var(--t5); color: #A3B0AD">{data.labels.check}</p>
			<a class="go" href={resolve('/#telegram')}><TelegramIcon />Get the daily brief</a>
		</div>
	{/snippet}
</ReadingPage>
