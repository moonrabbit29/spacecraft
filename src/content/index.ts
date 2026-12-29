import type { DocumentText } from 'mdsvex';
import type { Check, CheckCard, Story, StoryCard } from '../lib/design/types.js';
import type { Content } from './types.js';
import sampleChecks from './checks.sample.js';
import sample from './sample.js';

type Front = Omit<Story, 'slug'>;

// report.local.ts, checks.local.ts and stories.local/ hold the real report and stay out of git.
// Without them the site shows the sample content.
const local = Object.values(
	import.meta.glob<Content>('./report.local.ts', { eager: true, import: 'default' })
)[0];
const content: Content = local ?? sample;

const localChecks = Object.values(
	import.meta.glob<Check[]>('./checks.local.ts', { eager: true, import: 'default' })
)[0];
const checks = local ? (localChecks ?? []) : sampleChecks;

const sampleFronts = import.meta.glob<Front>('./stories/*.mdx', {
	eager: true,
	query: '?metadata',
	import: 'default'
});
const localFronts = import.meta.glob<Front>('./stories.local/*.mdx', {
	eager: true,
	query: '?metadata',
	import: 'default'
});
const texts = import.meta.glob<DocumentText>(['./stories/*.mdx', './stories.local/*.mdx'], {
	eager: true,
	query: '?text',
	import: 'default'
});

const place = (slug: string) => content.order.indexOf(slug);
const stories = Object.entries(local ? localFronts : sampleFronts)
	.map(([file, front]) => ({ ...front, file, slug: file.replace(/^.*\/|\.mdx$/g, '') }))
	.sort((a, b) => place(a.slug) - place(b.slug) || b.date.localeCompare(a.date));

/** reading time in minutes */
function minutes(story: (typeof stories)[number]) {
	const words = [
		story.summary,
		...story.brief,
		...story.outcomes.flatMap((q) => [q.when, q.then]),
		texts[story.file].text
	].join(' ');
	return Math.max(2, Math.round(words.split(/\s+/).length / 170));
}

const coinOf = (symbol: string) => content.coins.find((coin) => coin.symbol === symbol);

function card(story: Story): StoryCard {
	const { slug, topic, coin, date, image, title, summary } = story;
	return { slug, topic, coin, date, image, title, summary, change: coinOf(coin)?.change ?? 0 };
}

const bySlug = (slug: string) => stories.find((story) => story.slug === slug);
const cards = (slugs: string[]) =>
	slugs.flatMap((slug) => {
		const story = bySlug(slug);
		return story ? [card(story)] : [];
	});

function checkCard(check: Check): CheckCard {
	const { slug, coin, date, image, title, summary } = check;
	const { name = coin, change = 0 } = coinOf(coin) ?? {};
	return { slug, coin, date, image, title, summary, name, change };
}

export function frontPage() {
	const { labels, coins, sheet, board, topics, opinions, featured, guides, charts } = content;
	return {
		labels,
		coins,
		sheet,
		board,
		topics,
		opinions,
		featured: { ...featured, chart: charts[featured.symbol] },
		guides,
		checks: checks.map(checkCard),
		stories: stories.map(card),
		top: cards(content.top),
		more: cards(content.more),
		pick: { ...cards([content.pick.slug])[0], alt: content.pick.alt }
	};
}

export function storyPage(slug: string) {
	const at = stories.findIndex((story) => story.slug === slug);
	const story = stories[at];
	const coin = story && coinOf(story.coin);
	if (!story || !coin) return null;

	const next = stories[(at + 1) % stories.length];
	const related = stories
		.filter((other) => other !== story && other !== next && other.image !== story.image)
		.sort(
			(a, b) =>
				Number(b.topic === story.topic) - Number(a.topic === story.topic) ||
				Number(b.coin === story.coin) - Number(a.coin === story.coin)
		)
		.slice(0, 3);

	return {
		labels: content.labels,
		story,
		file: story.file,
		minutes: minutes(story),
		coin,
		opinion: content.opinions.find((opinion) => opinion.symbol === story.coin) ?? null,
		chart: content.charts[story.coin] ?? null,
		check: checks.find((check) => check.coin === story.coin)?.slug ?? null,
		related: related.map(card),
		next: card(next)
	};
}

export function checkPage(slug: string) {
	const at = checks.findIndex((check) => check.slug === slug);
	const check = checks[at];
	const coin = check && coinOf(check.coin);
	if (!check || !coin) return null;

	// the other checks in order, starting after this one
	const [next, ...others] = [...checks.slice(at + 1), ...checks.slice(0, at)].map(checkCard);
	return {
		labels: content.labels,
		check,
		coin,
		chart: content.charts[check.coin] ?? null,
		related: others.slice(0, 3),
		next
	};
}
