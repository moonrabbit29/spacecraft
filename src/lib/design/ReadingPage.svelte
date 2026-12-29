<script lang="ts">
	// The page for reading one thing: a story or a chart check. The picture falls into a circle as you
	// scroll, and the next page waits in a circle at the end.
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import '#lib/design/design.css';
	import CoinTag from '#lib/design/CoinTag.svelte';
	import type { Navbar } from '#lib/design/engine/navbar.js';
	import { StoryEngine } from '#lib/design/engine/story.js';
	import Footer from '#lib/design/Footer.svelte';
	import { ink, longDate, percent } from '#lib/design/format.js';
	import Header from '#lib/design/Header.svelte';
	import Share from '#lib/design/Share.svelte';
	import type { Coin } from '#lib/design/types.js';
	import type { ResolvedPathname } from '$app/types';
	import type { Snippet } from 'svelte';

	/** a page this one leads to */
	type Card = {
		href: ResolvedPathname;
		image: string;
		title: string;
		coin: string;
		change: number;
	};
	type Props = {
		title: string;
		summary: string;
		image: string;
		date: string;
		minutes: number;
		byline: string;
		coin: Coin;
		/** the section of the front page it belongs to */
		section: { name: string; href: ResolvedPathname };
		/** names the list of headings beside the text */
		inside: string;
		headings: { id: string; name: string }[];
		related: (Card & { line: string })[];
		next: Card & { summary: string; label: string; go: string };
		/** the text */
		children: Snippet;
		/** a link under the price */
		priceLink?: Snippet;
		/** the cards below the price */
		cards: Snippet;
	};

	let {
		title,
		summary,
		image,
		date,
		minutes,
		byline,
		coin,
		section,
		inside,
		headings,
		related,
		next,
		children,
		priceLink,
		cards
	}: Props = $props();

	const link = $derived(page.url.origin + page.url.pathname);

	let root: HTMLElement;
	let canvas: HTMLCanvasElement;
	let body: HTMLElement;
	let words: HTMLElement;
	let article: HTMLElement;
	let port: HTMLElement;
	let nextPort: HTMLElement;
	let air: HTMLElement | undefined = $state();
	let still: HTMLCanvasElement | undefined = $state();

	let navbar: Navbar | undefined = $state.raw();
	let engine: StoryEngine | undefined = $state.raw();
	let live = $state(false);
	let part = $state(0);

	const plain = (event: MouseEvent) =>
		!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

	// into another page: the circle opens over everything, then the new one starts from the top
	async function dive(card: Card, event: MouseEvent & { currentTarget: HTMLElement }) {
		if (!engine?.live || !plain(event)) return;
		event.preventDefault();
		if (engine.busy) return;
		await engine.open(card.image, event.currentTarget, card === next);
		await goto(card.href);
	}

	// the logo finishes its change before the front page opens
	function home(event: MouseEvent) {
		if (!live || !plain(event)) return;
		event.preventDefault();
		if (!navbar?.press()) return;
		leaving = setTimeout(() => goto(resolve('/')), 520);
	}
	let leaving: ReturnType<typeof setTimeout> | undefined;

	function jump(id: string, event: MouseEvent) {
		event.preventDefault();
		document
			.getElementById(id)
			?.scrollIntoView({ behavior: live ? 'smooth' : 'instant', block: 'start' });
	}

	onMount(() => {
		const made = new StoryEngine(
			{ root, canvas, body, words, article, port, nextPort, air: air!, still: still! },
			{
				navbar: navbar!,
				headings: headings.map(({ id }) => id),
				onlive: (now) => (live = now),
				onpart: (now) => (part = now)
			}
		);
		engine = made;
		made.show(image, next.image);
		made.start();
		return () => {
			clearTimeout(leaving);
			made.destroy();
		};
	});

	$effect(() => engine?.show(image, next.image));

	// the first call is for the page it opened with; later ones came from another one like it
	let arrived = false;
	afterNavigate(({ shallow, type }) => {
		if (shallow && type === 'goto') return;
		if (arrived) engine?.land();
		arrived = true;
	});
</script>

<svelte:head>
	<title>{title} | Spacecraft</title>
	<meta name="description" content={summary} />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="Spacecraft" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={summary} />
	<meta property="og:url" content={link} />
	<meta property="og:image" content={page.url.origin + image} />
	<meta property="article:published_time" content={date} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div bind:this={root} id="top" class="sc story">
	<div aria-hidden="true" style="position: sticky; top: 0; height: 0; z-index: 0">
		<canvas bind:this={canvas} style="display: none; width: 100%"></canvas>
	</div>
	{#if !live}<img
			src={image}
			alt=""
			style="position: absolute; left: 0; top: 0; width: 100%; height: calc(var(--h, 900px) - 40px); object-fit: cover; opacity: .72; -webkit-mask-image: linear-gradient(#000 60%, transparent); mask-image: linear-gradient(#000 60%, transparent)"
		/>{/if}

	<div bind:this={body} style="position: relative; z-index: 1; transition: opacity .45s">
		<Header bind:navbar onhome={home} />

		<main>
			<div class="hero">
				<div class="shade" aria-hidden="true"></div>
				<div
					bind:this={words}
					style="position: relative; max-width: 860px; text-shadow: 0 0 26px rgba(3, 5, 6, .7)"
				>
					<nav
						aria-label="You are here"
						style="display: flex; gap: 10px; font-size: var(--t6); color: rgba(238,243,242,.82)"
					>
						<a href={resolve('#top')} style="text-decoration: none">Front page</a><span
							aria-hidden="true">/</span
						><a href={section.href} style="color: #FF9A78; text-decoration: none">{section.name}</a
						><span style="margin-left: -10px"
							><CoinTag coin={coin.symbol} change={coin.change} inline /></span
						>
					</nav>
					<h1
						tabindex="-1"
						style="margin: 20px 0 0; font-weight: 300; font-size: var(--t1); line-height: 1; letter-spacing: -.045em; text-wrap: balance"
					>
						{title}
					</h1>
					<p
						style="margin: 24px 0 0; max-width: 36em; font-size: var(--t4); line-height: 1.5; text-wrap: pretty; color: rgba(238,243,242,.82)"
					>
						{summary}
					</p>
					<div class="by">
						<p style="margin: 0; font-size: var(--t6); color: rgba(238,243,242,.82)">
							{byline}<br /><time datetime={date}>{longDate(date)}</time>, {minutes}
							min read
						</p>
						<Share url={link} {title} />
					</div>
				</div>
			</div>

			<div class="cols">
				<nav class="toc" aria-label={inside}>
					{#each headings as { id, name }, i (id)}
						<a href="#{id}" aria-current={part === i} onclick={(event) => jump(id, event)}>{name}</a
						>
					{/each}
				</nav>

				<article bind:this={article} class="txt" style="min-width: 0">
					{@render children()}
				</article>

				<aside class="rail" aria-label="About this price" style="align-self: stretch; min-width: 0">
					<div class="orb" style="display: flex; justify-content: center; padding: 34px 0 60px">
						<div
							bind:this={port}
							style="width: 196px; height: 196px; border-radius: 50%; overflow: hidden"
						>
							{#if !live}<img
									src={image}
									alt=""
									style="display: block; width: 100%; height: 100%; object-fit: cover; box-sizing: border-box; border-radius: 50%; border: 1.5px solid #BFF3EA"
								/>{/if}
						</div>
					</div>
					<div
						class="stick"
						style="position: sticky; top: 100px; display: flex; flex-direction: column; gap: 14px"
					>
						<div class="card" style="font-variant-numeric: tabular-nums">
							<div style="display: flex; justify-content: space-between; gap: 12px">
								<span style="font-weight: 600">{coin.name}</span><span style="color: #A3B0AD"
									>{coin.symbol}</span
								>
							</div>
							<div
								style="display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-top: 8px"
							>
								<span
									style="font-weight: 300; font-size: var(--t3); line-height: 1.1; letter-spacing: -.045em"
									>{coin.price}</span
								><span style:color={ink(coin.change)}>{percent(coin.change)}</span>
							</div>
							<p style="margin: 8px 0 0; font-size: var(--t6); color: #A3B0AD">{coin.note}</p>
							{@render priceLink?.()}
						</div>
						{@render cards()}
					</div>
				</aside>
			</div>

			<section aria-labelledby="ml" style="padding: 110px var(--p) 40px">
				<h2 id="ml" class="h2" style="margin-bottom: 26px">More like this</h2>
				<div
					style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 34px 28px; align-items: start"
				>
					{#each related as card (card.href)}
						<a class="pk" href={card.href} onclick={(event) => dive(card, event)}
							><span
								style="display: block; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 18px"
								><img src={card.image} alt="" loading="lazy" /></span
							><span class="pt" style="margin-top: 16px"
								><span
									><b
										style="display: block; font-size: var(--t4); line-height: 1.3; letter-spacing: 0; text-wrap: balance"
										>{card.title}</b
									><span
										style="display: block; margin-top: 5px; font-size: var(--t6); color: #A3B0AD"
										>{card.line}</span
									></span
								><CoinTag coin={card.coin} change={card.change} /></span
							></a
						>
					{/each}
				</div>
			</section>

			<section class="next" aria-label={next.label}>
				<div
					style="position: relative; z-index: 2; display: flex; flex-direction: column; align-items: flex-start; gap: 20px; text-shadow: 0 0 22px rgba(3, 5, 6, .9)"
				>
					<p style="margin: 0; color: #FF9A78">
						{next.label}<CoinTag coin={next.coin} change={next.change} inline />
					</p>
					<h2
						style="margin: 0; font-weight: 300; font-size: var(--t1); line-height: 1; letter-spacing: -.045em; text-wrap: balance"
					>
						{next.title}
					</h2>
					<p
						style="margin: 0; max-width: 30em; font-size: var(--t4); color: #A3B0AD; text-wrap: pretty"
					>
						{next.summary}
					</p>
					<a
						class="go"
						href={next.href}
						onclick={(event) => dive(next, event)}
						style="height: 44px; border-radius: 22px; padding: 0 22px; font-size: var(--t5); text-shadow: none"
						>{next.go}</a
					>
				</div>
				<div
					class="slot"
					style="position: relative; aspect-ratio: 1; justify-self: center; width: min(100%, calc(var(--h, 900px) - 226px))"
				>
					<a
						bind:this={nextPort}
						href={next.href}
						onclick={(event) => dive(next, event)}
						aria-label="Read: {next.title}"
						style="position: absolute; inset: 13%; border-radius: 50%; overflow: hidden"
						>{#if !live}<img
								src={next.image}
								alt=""
								style="display: block; width: 100%; height: 100%; object-fit: cover; box-sizing: border-box; border-radius: 50%; border: 2px solid #BFF3EA"
							/>{/if}</a
					>
				</div>
			</section>
		</main>

		<Footer bind:air bind:still />
	</div>
</div>
