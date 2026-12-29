<script lang="ts">
	import { resolve } from '$app/paths';
	import { meta } from '$lib/design/format.js';
	import ReadingPage from '$lib/design/ReadingPage.svelte';
	import { setStoryContext } from '$lib/design/story/context.js';
	import TelegramIcon from '$lib/design/TelegramIcon.svelte';
	import type { StoryCard } from '$lib/design/types.js';

	let { data } = $props();

	// the text of the story reads its chart and figures from here
	setStoryContext(() => data);

	const story = $derived(data.story);
	const coin = $derived(data.coin);

	const opinion = $derived.by(() => {
		const q = data.opinion;
		if (!q) return { title: `No opinion on ${coin.symbol}`, text: data.labels.noOpinion };
		return {
			title: `Opinion: ${q.verdict.toLowerCase()}`,
			text: `Target ${q.target}, wrong if it closes ${q.wrongIf}. ${data.labels.opinion}`
		};
	});

	const headings = [
		{ id: 'happened', name: 'What happened' },
		{ id: 'numbers', name: 'By the numbers' },
		{ id: 'matters', name: 'Why it matters' },
		{ id: 'next', name: 'What could happen next' },
		{ id: 'questions', name: 'Questions' }
	];

	const card = (other: StoryCard) => ({
		...other,
		href: resolve('/news/[slug]', { slug: other.slug }),
		line: meta(other)
	});
</script>

<ReadingPage
	title={story.title}
	summary={story.summary}
	image={story.image}
	date={story.date}
	minutes={data.minutes}
	byline={data.labels.byline}
	{coin}
	section={{ name: story.topic, href: resolve('/#latest') }}
	inside="In this story"
	{headings}
	related={data.related.map(card)}
	next={{ ...card(data.next), label: 'Next story', go: 'Fall into the story' }}
>
	<section class="brief" aria-labelledby="ib">
		<h2
			id="ib"
			style="margin: 0; font-size: var(--t5); font-weight: 500; letter-spacing: 0; line-height: 1.3"
		>
			In brief
		</h2>
		<ul>
			{#each story.brief as line (line)}<li>{line}</li>{/each}
		</ul>
	</section>

	{#key story.slug}<data.Body />{/key}

	{#if story.sources?.length}
		<h2 id="sources">Sources</h2>
		<ul class="src">
			{#each story.sources as source (source.url)}<li>
					<a href={source.url} target="_blank" rel="noopener">{source.about}</a><span
						>{source.name}</span
					>
				</li>{/each}
		</ul>
		<p style="margin: 18px 0 0; font-size: var(--t6); line-height: 1.5; color: #A3B0AD">
			{data.labels.sources}
		</p>
	{/if}

	<p style="margin: 36px 0 0; font-size: var(--t6); line-height: 1.5; color: #A3B0AD">
		{data.labels.story}
	</p>

	{#snippet priceLink()}
		{#if data.check}<a class="more" href={resolve('/markets/[slug]', { slug: data.check })}
				>See the chart check</a
			>{/if}
	{/snippet}

	{#snippet cards()}
		<div class="card">
			<p style="margin: 0; font-size: var(--t4); font-weight: 500; line-height: 1.3">
				{opinion.title}
			</p>
			<p style="margin: 8px 0 18px; font-size: var(--t5); color: #A3B0AD">{opinion.text}</p>
			<a class="go" href={resolve('/#telegram')}><TelegramIcon />Get the daily brief</a>
		</div>
	{/snippet}
</ReadingPage>
