<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount, tick } from 'svelte';
	import '#lib/design/design.css';
	import { candles } from '#lib/design/candles.js';
	import CoinTag from '#lib/design/CoinTag.svelte';
	import { fits, FrontEngine, type Way } from '#lib/design/engine/front.js';
	import type { Navbar } from '#lib/design/engine/navbar.js';
	import Footer from '#lib/design/Footer.svelte';
	import { DOWN, ink, meta, percent, UP } from '#lib/design/format.js';
	import Header from '#lib/design/Header.svelte';
	import TelegramIcon from '#lib/design/TelegramIcon.svelte';
	import type { StoryCard } from '#lib/design/types.js';

	let { data } = $props();

	let root: HTMLElement;
	let canvas: HTMLCanvasElement;
	let body: HTMLElement;
	let leadBox: HTMLElement;
	let words: HTMLElement;
	let port: HTMLElement;
	let sky: HTMLElement;
	let chat: HTMLElement;
	let leadStill: HTMLCanvasElement;
	let skyStill: HTMLCanvasElement;
	let air: HTMLElement | undefined = $state();
	let airStill: HTMLCanvasElement | undefined = $state();
	let reader: HTMLElement;
	let back: HTMLButtonElement | undefined = $state();
	let pins: Record<string, HTMLElement> = $state({});

	let navbar: Navbar | undefined = $state.raw();
	let engine: FrontEngine | undefined = $state.raw();
	let live = $state(false);
	/** no canvas to draw on, so show the pictures as they are */
	let flat = $state(true);
	let loading = $state(false);
	let current = $state('');

	// top stories
	let lead = $state(0);
	const main = $derived(data.top[lead]);
	let soon: ReturnType<typeof setTimeout> | undefined;

	function setLead(i: number) {
		if (i === lead) return;
		lead = i;
		engine?.setLead(i);
	}

	function aimLead(i: number) {
		clearTimeout(soon);
		soon = setTimeout(() => setLead(i), 90);
	}

	// latest
	let topic = $state('All');
	let older = $state(false);
	const news = $derived.by(() => {
		if (topic !== 'All') return data.stories.filter((story) => story.topic === topic);
		const top = data.top.map((story) => story.slug);
		return data.stories
			.filter((story) => !top.includes(story.slug))
			.sort((a, b) => b.date.localeCompare(a.date));
	});
	const hidden = $derived(news.length - 6);

	// the opinion with a chart
	const coinOf = (symbol: string) => data.coins.find((coin) => coin.symbol === symbol)!;
	const featured = $derived.by(() => {
		const opinion = data.opinions.find((q) => q.symbol === data.featured.symbol)!;
		const [price, target, wrong] = [opinion.price, opinion.target, opinion.wrongIf].map((text) =>
			parseFloat(text.replace(/[^0-9.]/g, ''))
		);
		const chart = candles(data.featured.chart, 44, {
			width: 600,
			top: 0,
			bottom: 320,
			gap: 2.4,
			include: [target, wrong]
		});
		const level = (value: number) =>
			`M${(20 * chart.width).toFixed(1)} ${chart.y(value).toFixed(1)}H606`;
		return {
			...opinion,
			up: chart.up,
			down: chart.down,
			price: opinion.price,
			lines: { price: level(price), target: level(target), wrong: level(wrong) },
			alt: `${coinOf(opinion.symbol).name}’s daily closes over 44 days, now ${opinion.price}, between the target at ${opinion.target} and the wrong if level at ${wrong}`
		};
	});
	const opinions = $derived(data.opinions.filter((q) => q.symbol !== data.featured.symbol));

	// markets
	const ways: Way[] = ['All', 'Rising', 'Falling'];
	let way: Way = $state('All');
	let hot = $state('');
	const sheet = $derived(data.sheet.map(coinOf));
	/** chart checks of markets that are not in the table */
	const others = $derived(data.checks.filter((check) => !data.board.includes(check.coin)));
	const board = $derived(
		data.board
			.map((symbol) => ({
				...coinOf(symbol),
				check: data.checks.find((check) => check.coin === symbol)
			}))
			.filter((coin) => fits(coin.change, way))
	);

	function setMarket(nextWay: Way, nextHot: string) {
		if (nextWay === way && nextHot === hot) return;
		way = nextWay;
		hot = nextHot;
		engine?.setMarket(way, hot);
	}

	// learn to read one candle
	let close = $state(112);
	const lesson = $derived.by(() => {
		const y = (price: number) => 320 - ((price - 72) / 56) * 320;
		const rose = close > 100;
		const top = y(Math.max(100, close));
		const height = Math.max(4, y(Math.min(100, close)) - top);
		let say = 'Nobody won. The price closed exactly where it opened, so there is almost no body.';
		if (rose)
			say = `Buyers won. The price closed ${close - 100} above where it opened, so the candle is blue.`;
		else if (close < 100)
			say = `Sellers won. The price closed ${100 - close} below where it opened, so the candle is orange.`;
		return {
			say,
			open: y(100),
			ink: close === 100 ? '#EEF3F2' : rose ? '#BFF3EA' : '#FF7A4D',
			wick: `M105 ${y(Math.max(100, close) + 5)}V${y(Math.min(100, close) - 6)}`,
			body: `M66 ${top}h78v${height}h-78z`,
			openText: y(100) + (rose ? 30 : -12),
			closeText: y(close) + (rose ? -12 : 30)
		};
	});

	// guides are short, so they open right here
	let guideAt = $state(-1);
	let reading = $state(false);
	const guide = $derived(data.guides[guideAt]);
	let opener: HTMLElement | null = null;

	async function openGuide(i: number, event: MouseEvent) {
		if (!engine) return;
		opener = event.currentTarget as HTMLElement;
		guideAt = i;
		engine.open(data.guides[i].image, event);
		reading = true;
		await tick();
		reader.scrollTop = 0;
		setTimeout(() => back?.focus({ preventScroll: true }), live ? 700 : 30);
	}

	function nextGuide() {
		guideAt = (guideAt + 1) % data.guides.length;
		engine?.turn(data.guides[guideAt].image);
		reader.scrollTop = 0;
	}

	async function closeGuide() {
		reading = false;
		await engine?.close();
		opener?.focus({ preventScroll: true });
	}

	// news has pages of its own: fall into the picture, then go there
	const address = (story: StoryCard) => resolve('/news/[slug]', { slug: story.slug });

	async function dive(story: StoryCard, event: MouseEvent) {
		if (!engine?.live || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		await engine.open(story.image, event, story === main);
		await goto(address(story));
	}

	function home(event: MouseEvent) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		navbar?.fold(false);
		navbar?.press();
		window.scrollTo({ top: 0, behavior: 'instant' });
	}

	onMount(() => {
		const made = new FrontEngine(
			{
				root,
				canvas,
				body,
				lead: leadBox,
				words,
				port,
				sky,
				air: air!,
				chat,
				stills: { lead: leadStill, sky: skyStill, air: airStill! },
				pins
			},
			{
				navbar: navbar!,
				pictures: data.top.map((story) => story.image),
				sheet,
				onlive: (now) => (live = now),
				oncurrent: (section) => (current = section),
				onhot: (symbol) => setMarket(way, symbol),
				onintro: (running) => (loading = running)
			}
		);
		engine = made;
		flat = !made.stage;
		made.start();
		return () => {
			clearTimeout(soon);
			made.destroy();
		};
	});

	// the opening burst belongs to a first visit, not to coming back from a story
	afterNavigate(({ type, to, shallow }) => {
		if (shallow && type === 'goto') return;
		if (type === 'enter' && !to?.url.hash) engine?.welcome();
		document.documentElement.classList.remove('sc-wait');
	});
</script>

<svelte:head>
	<title>Spacecraft: market news in plain words</title>
	<meta
		name="description"
		content="Market news in plain words, for Bitcoin, Ethereum, Solana and stocks, with guides for beginners."
	/>
	<!-- hides the page until the opening burst, but only where the burst will play -->
	<script>
		if (
			!location.hash &&
			innerHeight < 2400 &&
			!matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			document.documentElement.classList.add('sc-wait');
			setTimeout(function () {
				document.documentElement.classList.remove('sc-wait');
			}, 5000);
		}
	</script>
</svelte:head>

<div bind:this={root} id="top" class="sc">
	<div aria-hidden="true" style="position: sticky; top: 0; height: 0; z-index: 0">
		<canvas bind:this={canvas} style="display: none; width: 100%"></canvas>
	</div>

	{#if loading}
		<div
			role="status"
			style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)"
		>
			Loading Spacecraft
		</div>
	{/if}
	<div
		bind:this={body}
		class="sc-body"
		style="position: relative; z-index: 1; transition: opacity .45s"
	>
		<Header
			bind:navbar
			{current}
			onhome={home}
			onsection={(section) => engine && (engine.want = section)}
		/>

		<div
			class="tick"
			style="position: relative; display: flex; align-items: center; height: 44px; overflow: hidden; border-bottom: 1px solid rgba(238, 243, 242, .16); font-size: var(--t6); font-variant-numeric: tabular-nums"
		>
			<span
				style="position: relative; z-index: 2; flex: none; padding: 0 10px 0 var(--p); color: #A3B0AD; line-height: 44px"
				>{data.labels.prices}</span
			>
			<div
				style="flex: 1; min-width: 0; overflow: hidden; -webkit-mask-image: linear-gradient(90deg, transparent, #000 34px); mask-image: linear-gradient(90deg, transparent, #000 34px)"
			>
				<div class="run">
					<!-- twice, so the row can run without a gap -->
					{#each [false, true] as twin (twin)}
						{#each data.coins as coin (coin.symbol)}
							<span aria-hidden={twin} style="padding: 0 22px; white-space: nowrap"
								><b style="font-weight: 600">{coin.symbol}</b>
								<span style="color: #A3B0AD">{coin.price}</span>
								<span style:color={ink(coin.change)}>{percent(coin.change)}</span></span
							>
						{/each}
					{/each}
				</div>
			</div>
		</div>

		<main>
			<section
				bind:this={leadBox}
				aria-label="Top stories"
				style="position: relative; min-height: calc(var(--h, 900px) - 117px); box-sizing: border-box; padding: 22px var(--p) 30px; display: flex; align-items: center"
			>
				<canvas
					bind:this={leadStill}
					aria-hidden="true"
					style="position: absolute; left: 0; top: -117px; width: 100%; height: calc(100% + 417px); display: none; pointer-events: none; mix-blend-mode: screen"
				></canvas>
				<div class="g1" style="position: relative; width: 100%; align-items: center; gap: 28px">
					<div
						bind:this={words}
						class="over"
						style="position: relative; z-index: 2; margin-right: -22%; display: flex; flex-direction: column; align-items: flex-start; gap: 20px; text-shadow: 0 0 22px rgba(3, 5, 6, .9), 0 0 60px rgba(3, 5, 6, .7); pointer-events: none"
					>
						<p style="margin: 0; color: #FF9A78">
							{meta(main)}<CoinTag coin={main.coin} change={main.change} inline />
						</p>
						<h1
							style="margin: 0; font-weight: 300; font-size: var(--t1); line-height: 1; letter-spacing: -.045em; text-wrap: balance"
						>
							{main.title}
						</h1>
						<p
							style="margin: 0; max-width: 27em; font-size: var(--t4); color: #A3B0AD; text-wrap: pretty"
						>
							{main.summary}
						</p>
						<a
							class="go"
							href={address(main)}
							onclick={(event) => dive(main, event)}
							style="height: 44px; border-radius: 22px; padding: 0 22px; font-size: var(--t5); text-shadow: none; pointer-events: auto"
							>Fall into the story</a
						>
					</div>
					<div
						class="slot"
						style="position: relative; aspect-ratio: 1; min-width: 0; justify-self: center; width: min(100%, calc(var(--h, 900px) - 226px))"
					>
						<a
							bind:this={port}
							href={address(main)}
							onclick={(event) => dive(main, event)}
							aria-label="Read: {main.title}"
							style="position: absolute; inset: 11%; border-radius: 50%; overflow: hidden"
							>{#if flat}<img
									src={main.image}
									alt=""
									style="width: 100%; height: 100%; object-fit: cover; box-shadow: 0 0 0 2px #BFF3EA"
								/>{/if}</a
						>
					</div>
					<div style="position: relative; z-index: 2; text-shadow: 0 0 14px rgba(3, 5, 6, .9)">
						<h2 style="margin: 0 0 4px; font-weight: 500; font-size: var(--t4)">Top stories</h2>
						{#each data.top as story, i (story.slug)}
							<a
								class="top"
								href={address(story)}
								aria-current={lead === i}
								onclick={(event) => {
									// the first tap brings a story to the front, the second one opens it
									if (lead === i || !live) return dive(story, event);
									event.preventDefault();
									setLead(i);
								}}
								onmouseenter={() => aimLead(i)}
								onfocus={() => aimLead(i)}
								><i></i><span
									><b style="display: block; font-size: var(--t5); line-height: 1.3"
										>{story.title}</b
									><span
										style="display: block; margin-top: 4px; font-size: var(--t6); color: #A3B0AD"
										>{meta(story)}</span
									></span
								><CoinTag coin={story.coin} change={story.change} /></a
							>
						{/each}
					</div>
				</div>
			</section>

			<div
				class="g2"
				style="gap: 80px clamp(40px, 6vw, 96px); padding: 84px var(--p) 40px; align-items: start"
			>
				<section id="latest" style="position: relative; scroll-margin-top: 100px">
					<div
						style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px 32px; margin-bottom: 26px"
					>
						<h2 class="h2">Latest</h2>
						<div
							role="group"
							aria-label="Filter by topic"
							style="display: flex; flex-wrap: wrap; gap: 8px"
						>
							{#each ['All', ...data.topics] as name (name)}
								<button
									class="chip"
									aria-pressed={topic === name}
									onclick={() => {
										topic = name;
										older = false;
									}}>{name}</button
								>
							{/each}
						</div>
					</div>
					<div>
						{#each older ? news : news.slice(0, 6) as story (story.slug)}
							<a class="item" href={address(story)} onclick={(event) => dive(story, event)}
								><span class="ph"><img src={story.image} alt="" loading="lazy" /></span><span
									><b>{story.title}</b><small>{meta(story)}</small></span
								><CoinTag coin={story.coin} change={story.change} /></a
							>
						{/each}
					</div>
					{#if hidden > 0}
						<button class="chip" onclick={() => (older = !older)} style="margin-top: 20px">
							{older ? 'Show fewer' : `Show ${hidden} older ${hidden === 1 ? 'story' : 'stories'}`}
						</button>
					{/if}
				</section>

				<section id="signals" style="scroll-margin-top: 100px">
					<h2 class="h2" style="margin-bottom: 30px">Opinions</h2>
					<div
						style="border-radius: 22px; overflow: hidden; border: 1px solid rgba(238, 243, 242, .16); background: rgba(9, 15, 16, .78)"
					>
						<svg
							viewBox="0 0 606 320"
							width="100%"
							height="200"
							preserveAspectRatio="none"
							role="img"
							aria-label={featured.alt}
							style="display: block"
							><path
								d={featured.lines.wrong}
								stroke="#FF7A4D"
								stroke-width="1.5"
								fill="none"
							/><path
								d={featured.lines.price}
								stroke="#EEF3F2"
								stroke-width="1.5"
								stroke-dasharray="6 6"
								fill="none"
							/><path
								d={featured.lines.target}
								stroke="#BFF3EA"
								stroke-width="1.5"
								fill="none"
							/><path d={featured.up} fill="#BFF3EA" /><path
								d={featured.down}
								fill="#FF7A4D"
							/></svg
						>
						<div style="padding: 20px 24px 22px; border-top: 1px solid rgba(238, 243, 242, .14)">
							<div
								style="display: flex; justify-content: space-between; align-items: baseline; font-size: var(--t4); letter-spacing: 0"
							>
								<span style="font-weight: 600"
									>{featured.symbol} <span class="dim">{featured.verdict}</span></span
								><span
									style="font-size: var(--t5); font-weight: 500; letter-spacing: 0; color: #FF9A78"
									>{data.featured.confidence}</span
								>
							</div>
							<dl
								style="display: flex; justify-content: space-between; margin: 14px 0 12px; font-variant-numeric: tabular-nums"
							>
								{#each [['Price', featured.price, ''], ['Target', featured.target, UP], ['Wrong if', featured.wrongIf, DOWN]] as [name, value, color] (name)}
									<div>
										<dt style="font-size: var(--t6); color: #A3B0AD">{name}</dt>
										<dd style="margin: 0; font-size: var(--t4)" style:color={color || null}>
											{value}
										</dd>
									</div>
								{/each}
							</dl>
							<p style="margin: 0; font-size: var(--t5); color: #A3B0AD">{data.featured.note}</p>
						</div>
					</div>
					{#each opinions as q (q.symbol)}
						<div class="sg">
							<span>{q.symbol} <span class="dim">{q.verdict}</span></span><span
								class="op"
								style:color={q.status === 'Target reached' ? UP : '#A3B0AD'}>{q.status}</span
							><span class="lv">Price <b>{q.price}</b></span><span
								class="lv"
								style="text-align: center">Target <b>{q.target}</b></span
							><span class="lv" style="text-align: right">Wrong if <b>{q.wrongIf}</b></span>
						</div>
					{/each}
					<p style="margin: 14px 4px 0; font-size: var(--t6); color: #A3B0AD">
						{data.labels.opinions}
					</p>
				</section>
			</div>

			<section
				id="markets"
				bind:this={sky}
				class="stage"
				style="position: relative; min-height: 740px; box-sizing: border-box; padding: 76px var(--p) 64px; scroll-margin-top: 66px"
			>
				<canvas
					bind:this={skyStill}
					aria-hidden="true"
					style="position: absolute; inset: 0; width: 100%; height: 100%; display: none"
				></canvas>
				<!-- the labels follow the drawing, so they have no place without it -->
				<div style="position: absolute; inset: 0; pointer-events: none" hidden={flat}>
					{#each sheet as coin (coin.symbol)}
						<span bind:this={pins[coin.symbol]} class="lab" data-hot={hot === coin.symbol}
							><b style="display: block; font-size: var(--t4); font-weight: 600; letter-spacing: 0"
								>{coin.symbol}</b
							><span style:color={ink(coin.change)}>{percent(coin.change)}</span></span
						>
					{/each}
				</div>
				<div
					style="position: relative; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 40px"
				>
					<div class="mk" style="flex: 1 1 320px; max-width: 460px; pointer-events: none">
						<h2 class="h2" style="font-size: var(--t1); line-height: 1">
							Every price bends the market.
						</h2>
						<p style="margin: 18px 0 0; max-width: 26em; font-size: var(--t4); color: #A3B0AD">
							Rising prices lift it. Falling prices pull it down.{data.checks.length
								? ' Open a name to see its chart check.'
								: ''}
						</p>
						<div
							role="group"
							aria-label="Show prices"
							style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px; pointer-events: auto"
						>
							{#each ways as name (name)}
								<button class="chip" aria-pressed={way === name} onclick={() => setMarket(name, '')}
									>{name}</button
								>
							{/each}
						</div>
					</div>
					<div class="pxw">
						<table class="px">
							<thead
								><tr
									><th scope="col" style="width: 42%; text-align: left">Name</th><th
										scope="col"
										style="width: 32%; text-align: right">Price</th
									><th scope="col" style="width: 26%; text-align: right">Last day</th></tr
								></thead
							>
							<tbody
								>{#each board as coin (coin.symbol)}<tr
										data-hot={hot === coin.symbol}
										onmouseenter={() => setMarket(way, coin.symbol)}
										onfocusin={() => setMarket(way, coin.symbol)}
										><th scope="row" style="text-align: left"
											>{#if coin.check}<a
													href={resolve('/markets/[slug]', { slug: coin.check.slug })}
													><u>{coin.symbol}</u> <span class="lg">{coin.name}</span></a
												>{:else}{coin.symbol}
												<span class="lg" style="color: #A3B0AD">{coin.name}</span>{/if}</th
										><td style="text-align: right">{coin.price}</td><td
											style="text-align: right"
											style:color={ink(coin.change)}>{percent(coin.change)}</td
										></tr
									>{/each}</tbody
							>
						</table>
						{#if others.length}
							<p class="oth">
								<span>More:</span>{#each others as check (check.slug)}<a
										href={resolve('/markets/[slug]', { slug: check.slug })}>{check.name}</a
									>{/each}
							</p>
						{/if}
					</div>
				</div>
			</section>

			<div
				class="g2"
				style="gap: 72px clamp(40px, 6vw, 96px); padding: 100px var(--p); align-items: start"
			>
				<section id="picks" style="scroll-margin-top: 100px">
					<h2 class="h2" style="margin-bottom: 28px">Editor's pick</h2>
					<a
						class="pk"
						href={address(data.pick)}
						onclick={(event) => dive(data.pick, event)}
						style="display: block; width: 100%"
						><span
							style="display: block; aspect-ratio: 16 / 8.4; overflow: hidden; border-radius: 22px"
							><img src={data.pick.image} alt={data.pick.alt} loading="lazy" /></span
						><span class="pt" style="margin-top: 20px"
							><span
								><b
									style="display: block; font-size: var(--t3); font-weight: 300; line-height: 1.1; letter-spacing: -.03em; text-wrap: balance"
									>{data.pick.title}</b
								><span style="display: block; margin-top: 10px; max-width: 34em; color: #A3B0AD"
									>{data.pick.summary}</span
								></span
							><CoinTag coin={data.pick.coin} change={data.pick.change} /></span
						></a
					>
				</section>
				<section aria-labelledby="mr">
					<h2 id="mr" class="h2" style="margin-bottom: 14px">More to read</h2>
					{#each data.more as story, i (story.slug)}
						<a class="mr" href={address(story)} onclick={(event) => dive(story, event)}
							><span
								style="font-size: var(--t2); font-weight: 300; line-height: 1; letter-spacing: -.045em; color: #FF9A78"
								>{i + 1}</span
							><span
								>{story.title}<span
									style="display: block; margin-top: 5px; font-weight: 400; font-size: var(--t6); color: #A3B0AD"
									>{meta(story)}</span
								></span
							><CoinTag coin={story.coin} change={story.change} /></a
						>
					{/each}
				</section>
			</div>

			<section
				id="guides"
				style="padding: 40px var(--p) 110px; scroll-margin-top: 50px"
				aria-labelledby="gt"
			>
				<h2 id="gt" class="h2" style="margin-bottom: 8px">Beginner guides</h2>
				<p style="margin: 0 0 28px; font-size: var(--t4); color: #A3B0AD">
					New to markets? Start with these four. Each takes about a minute.
				</p>
				<div class="gd">
					<div class="gc play">
						<svg
							viewBox="-34 6 278 308"
							height="212"
							role="img"
							aria-label="A candle that opened at 100 and closed at {close}"
							style="display: block; align-self: center; overflow: visible"
							><path
								d="M-34 {lesson.open}H244"
								stroke="#EEF3F2"
								stroke-opacity=".4"
								stroke-width="1.5"
								stroke-dasharray="4 7"
							/><path
								d={lesson.wick}
								stroke={lesson.ink}
								stroke-width="5"
								stroke-linecap="round"
							/><path d={lesson.body} fill={lesson.ink} /><g
								fill="#DCE3E1"
								font-size="17.4"
								font-family="Geist, sans-serif"
								><text x="-34" y={lesson.openText}>Open 100</text><text
									x="244"
									y={lesson.closeText}
									text-anchor="end">Close {close}</text
								></g
							></svg
						>
						<div>
							<small>Try it</small>
							<h3>Learn to read one candle</h3>
							<p aria-live="polite" style="min-height: 4.5em">{lesson.say}</p>
							<label
								for="close"
								style="display: block; margin: 10px 0 2px; font-size: var(--t6); color: #A3B0AD"
								>Drag the closing price</label
							><input
								id="close"
								type="range"
								min="80"
								max="120"
								step="1"
								bind:value={close}
								style="display: block; width: 100%"
							/>
						</div>
					</div>
					{#each data.guides as item, i (item.title)}
						<button class="gc" onclick={(event) => openGuide(i, event)}
							><img src={item.image} alt="" loading="lazy" /><span class="gx"
								><small>{item.time}</small><b>{item.title}</b><span>{item.summary}</span></span
							></button
						>
					{/each}
				</div>
			</section>

			<section
				id="telegram"
				style="position: relative; box-sizing: border-box; padding: 70px var(--p) 40px; display: flex; align-items: center; scroll-margin-top: 40px"
			>
				<div class="g3" style="position: relative; width: 100%; gap: 56px; align-items: end">
					<div
						style="display: flex; flex-direction: column; align-items: flex-start; gap: 22px; padding-bottom: 20px; text-shadow: 0 0 24px rgba(3, 5, 6, .85)"
					>
						<h2 class="h2" style="max-width: 8em; font-size: var(--t1); line-height: 1">
							The daily brief, in your Telegram.
						</h2>
						<p style="margin: 0; max-width: 31em; font-size: var(--t4); color: #A3B0AD">
							Get the day’s prices, what changed and the news behind it in one private channel.
							Opinions come with their date and how sure we are.
						</p>
						<p style="margin: 0; display: flex; align-items: baseline; gap: 10px">
							<span
								style="font-weight: 300; font-size: var(--t2); line-height: 1; letter-spacing: -.045em"
								>$29</span
							><span style="color: #A3B0AD">a month</span>
						</p>
						<!-- the price and this address are placeholders until the channel exists -->
						<a
							class="go"
							href="https://t.me/"
							target="_blank"
							rel="noopener"
							style="height: 48px; border-radius: 24px; padding: 0 24px 0 19px; font-size: var(--t5); text-shadow: none"
							><TelegramIcon size={22} />Subscribe on Telegram</a
						>
					</div>
					<div
						bind:this={chat}
						role="img"
						aria-label="Example messages from the Spacecraft channel"
						style="justify-self: center; width: 100%; max-width: 390px; display: flex; flex-direction: column; gap: 10px; font-size: var(--t5); line-height: 1.5"
					>
						{#snippet time(color: string)}
							<span style="display: block; text-align: right; font-size: var(--t6)" style:color
								>{data.labels.messageTime}</span
							>
						{/snippet}
						<div
							class="msg"
							style="padding: 16px 18px 12px; border-radius: 20px 20px 20px 6px; background: rgba(20, 30, 31, .94); border: 1px solid rgba(238, 243, 242, .14)"
						>
							<div style="display: flex; justify-content: space-between; font-size: var(--t4)">
								<span style="font-weight: 600">{featured.symbol}</span><span
									style="font-weight: 500; color: #FF9A78"
									>Opinion: {featured.verdict.toLowerCase()}</span
								>
							</div>
							<div style="display: flex; justify-content: space-between; margin: 10px 0">
								<span>Price<br /><b style="font-weight: 500">{featured.price}</b></span><span
									>Target<br /><b style="font-weight: 500; color: #BFF3EA">{featured.target}</b
									></span
								><span
									>Wrong if<br /><b style="font-weight: 500; color: #FF9A78">{featured.wrongIf}</b
									></span
								>
							</div>
							<span style="color: #CFD8D6">{data.labels.message}</span>
							{@render time('#A3B0AD')}
						</div>
						<div
							class="msg"
							style="padding: 14px 18px 10px; border-radius: 20px 20px 20px 6px; background: rgba(20, 30, 31, .94); border: 1px solid rgba(238, 243, 242, .14)"
						>
							<span style="color: #FF9A78">New story</span><br />{data.top[0].title}
							{@render time('#A3B0AD')}
						</div>
						<div
							class="msg"
							style="padding: 14px 18px 10px; border-radius: 20px 20px 20px 6px; background: #BFF3EA; color: #0A1413"
						>
							<b style="font-weight: 500">A quiet night</b><br />Nothing new passed our checks since
							the last brief.
							{@render time('#35504C')}
						</div>
					</div>
				</div>
			</section>
		</main>

		<Footer bind:air bind:still={airStill} />
	</div>

	<div style="position: sticky; bottom: 0; height: 0; z-index: 40">
		<div
			bind:this={reader}
			class={['read', { on: reading }]}
			role="dialog"
			aria-modal="true"
			aria-label={guide?.title}
			tabindex="-1"
			onkeydown={(event) => event.key === 'Escape' && closeGuide()}
			style="position: absolute; left: 0; right: 0; bottom: 0; height: var(--h, 900px); overflow-y: auto; overscroll-behavior: contain"
		>
			{#if guide}
				{#if !live}<img
						src={guide.image}
						alt=""
						style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .5; background: #050707"
					/>{/if}
				<div
					style="position: relative; min-height: 100%; box-sizing: border-box; padding: 26px var(--p) 80px; background: linear-gradient(90deg, rgba(4, 6, 7, .86), rgba(4, 6, 7, .5) 60%, rgba(4, 6, 7, .1)), linear-gradient(transparent 40%, rgba(4, 6, 7, .8))"
				>
					<button
						bind:this={back}
						onclick={closeGuide}
						class="chip"
						style="position: sticky; top: 26px; background: rgba(5, 8, 8, .8); height: 46px; border-radius: 23px"
						>← Back to the front page</button
					>
					<article style="max-width: 720px; margin-top: clamp(60px, 16vh, 170px)">
						<p style="margin: 0 0 18px; color: #FF9A78">Guide, {guide.time}</p>
						<h2
							style="margin: 0; font-weight: 300; font-size: var(--t1); line-height: 1; letter-spacing: -.045em; text-wrap: balance"
						>
							{guide.title}
						</h2>
						<p style="margin: 26px 0 0; font-size: var(--t4); line-height: 1.5; text-wrap: pretty">
							{guide.summary}
						</p>
						<h3 style="margin: 36px 0 6px; font-size: var(--t4); font-weight: 500; color: #BFF3EA">
							Why it matters
						</h3>
						<p style="margin: 0; max-width: 40em; font-size: var(--t5); line-height: 1.5">
							{guide.why}
						</p>
						<h3 style="margin: 28px 0 6px; font-size: var(--t4); font-weight: 500; color: #BFF3EA">
							Try it
						</h3>
						<p style="margin: 0; max-width: 40em; font-size: var(--t5); line-height: 1.5">
							{guide.next}
						</p>
						<button
							class="go"
							onclick={nextGuide}
							style="margin-top: 40px; height: 44px; border-radius: 22px; padding: 0 22px; font-size: var(--t5)"
							>Next guide</button
						>
						<p style="margin: 26px 0 0; font-size: var(--t6); color: #A3B0AD">
							This is information, not financial advice.
						</p>
					</article>
				</div>
			{/if}
		</div>
	</div>
</div>
