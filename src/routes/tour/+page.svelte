<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { HomeController } from '#lib/home/home-controller.js';
	import BlackHole from '#lib/ui/BlackHole.svelte';

	const state = $state({
		pick: 0,
		aim: 0,
		tip: 0,
		place: 'Orbit',
		menu: false,
		story: 0,
		reading: false,
		gl: true
	});

	const ctrl: any = new HomeController(state);
	const vals: any = $derived(ctrl.renderVals());

	function view(node: Element, name: string) {
		ctrl.registerView(name, node);
		return {
			destroy() {
				if (ctrl.views[name] === node) ctrl.views[name] = null;
			}
		};
	}

	onMount(() => {
		ctrl.componentDidMount();
	});

	onDestroy(() => {
		ctrl.componentWillUnmount();
	});
</script>

<svelte:head>
	<title>Spacecraft crypto news and signals</title>
</svelte:head>

<div style="background: #050707; color: #EEF3F2; font-family: Geist, 'Helvetica Neue', Arial, sans-serif; font-size: 17px; line-height: 1.45; letter-spacing: -0.01em; overflow-x: clip; display: flow-root">

<div use:view={'hud'} class="hud" id="top" style="position: sticky; top: 0; height: 0; z-index: 5; font-size: 14px; color: var(--ink, #EEF3F2)">
<div aria-hidden="true" style="position: absolute; top: 0; left: 0; right: 0; height: 128px; opacity: var(--veil, 0); pointer-events: none; background: linear-gradient(color-mix(in srgb, var(--paper, #050707) 62%, transparent) 30%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); -webkit-mask-image: linear-gradient(#000 45%, transparent); mask-image: linear-gradient(#000 45%, transparent)"></div>
<nav aria-label="Main" class="bar" style="position: absolute; top: 0; left: 0; right: 0; padding: 18px clamp(20px, 2.8vw, 40px); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 20px">
<a href="#top" onclick={vals.home} class="brand" aria-label="Spacecraft, back to the top" style="justify-self: start; display: flex; align-items: center; gap: 13px; color: inherit; text-decoration: none; font-size: 21px; font-weight: 500; letter-spacing: -0.05em"><svg viewBox="0 0 48 48" width="36" height="36" fill="none" aria-hidden="true" class="mark" style="display: block; flex: none; overflow: visible"><defs><mask id="mkn" maskUnits="userSpaceOnUse" x="-8" y="-24" width="64" height="96"><path d="M-8 -24h64v96h-64z" fill="#fff"></path><path d="M43.32 14.58A21.5 7.6 -26 0 1 4.68 33.42" stroke="#000" stroke-width="6.8"></path></mask></defs><path d="M4.68 33.42A21.5 7.6 -26 0 1 43.32 14.58" stroke="currentColor" stroke-width="2" opacity=".45"></path><g mask="url(#mkn)"><g class="ship"><path d="M24 3C28.800 5.600 31.200 12 31.200 19.500V37.500C31.200 38.900 30.400 39.700 29 39.700H19C17.600 39.700 16.800 38.900 16.800 37.500V19.500C16.800 12 19.200 5.600 24 3Z" fill="currentColor"></path><path d="M24 -3.500V8" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path><path class="flame" d="M24 43.800V51" stroke="#FF7A4D" stroke-width="3" stroke-linecap="round"></path></g></g><path d="M43.32 14.58A21.5 7.6 -26 0 1 4.68 33.42" stroke="currentColor" stroke-width="2.300"></path><circle class="sat" cx="43.32" cy="14.58" r="3.300" fill="#FF7A4D"></circle></svg><span>Spacecraft</span></a>
<div use:view={'dock'} class="links dock" style="position: relative; display: flex; align-items: center; height: 48px; padding: 0 10px; border-radius: 24px; background-color: color-mix(in srgb, var(--paper, #050707) 42%, transparent); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px)">
<span aria-hidden="true" class="edge"><i></i><i></i></span>
<a class="lk" href="#starlog" aria-current="{vals.at0}"><svg class="ic icc" viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="i1"><path d="M5.200 3.200v2.800M5.200 13.600v3"></path><rect x="3" y="6" width="4.400" height="7.600" rx="1"></rect></g><g class="i2"><path d="M12.200 7.400v2.200M12.200 14.600v2"></path><rect x="10" y="9.600" width="4.400" height="5" rx="1" fill="currentColor"></rect></g><path class="i3" d="M16.200 1.600c.4 2 .9 2.500 2.800 2.900-1.900.4-2.400.9-2.800 2.900-.4-2-.9-2.500-2.800-2.900 1.900-.4 2.400-.9 2.800-2.900z" fill="currentColor" stroke="none"></path></svg>StarLog</a>
<a class="lk" href="#journal" aria-current="{vals.at1}"><svg class="ic icj" viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="4.700"></circle><path class="i1" d="M16.46 5.33A9.2 3.1 -24 0 1 11.26 12.83A9.2 3.1 -24 0 1 2.20 11.67"></path></svg>Cosmic Journal</a>
<a class="lk" href="#risk" aria-current="{vals.at2}"><svg class="ic icr" viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.800" cy="13.200" r="3.900"></circle><circle cx="5.900" cy="12.600" r=".9" fill="currentColor" stroke="none"></circle><g class="i1"><path d="M10.900 9.100L17.200 2.800"></path><path d="M7.600 6.800L11.200 3.200"></path><path d="M13.200 12.400L16.800 8.800"></path></g></svg>Risk</a>
</div>
<div style="justify-self: end; display: flex; align-items: center; gap: 16px"><a class="fl" href="/">Skip tour</a>
<a class="links go" href="#telegram" style="display: flex; align-items: center; gap: 10px; height: 48px; padding: 0 20px 0 16px; border-radius: 24px; background-color: var(--ink, #EEF3F2); color: var(--paper, #0A0E0E); font-size: 15px; font-weight: 500; text-decoration: none"><svg class="pln" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M17.600 2.800L2.400 9l5 2.200L10 17.200z"></path><path d="M17.600 2.800L7.400 11.200"></path></svg>Join on Telegram</a>
<button class="menu" type="button" aria-expanded="{vals.menuOpen}" onclick={vals.toggleMenu} style="height: 46px; padding: 0 16px 0 12px; border-radius: 23px; border: 1px solid color-mix(in srgb, var(--ink, #EEF3F2) 28%, transparent); background-color: color-mix(in srgb, var(--paper, #050707) 42%, transparent); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); color: inherit; font: inherit; font-size: 15px; font-weight: 500; display: flex; align-items: center; gap: 9px"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.600" aria-hidden="true"><circle cx="12" cy="12" r="3.600" fill="currentColor" stroke="none"></circle><ellipse class="orb1" cx="12" cy="12" rx="10.500" ry="3.800"></ellipse></svg>{vals.menuWord}</button>
</div>
</nav>
<nav class="axis" aria-label="Sections" style="position: absolute; right: 0; top: calc(var(--h, 1000px) * 0.5 - 150px); width: 190px; height: 300px; visibility: {vals.axisVis}; color: var(--axis, #EEF3F2)">
<span aria-hidden="true" style="position: absolute; right: var(--ar, 40px); top: 0; bottom: 0; width: 1px; background: currentColor; opacity: 0.28"></span>
<a class="tick" href="#top" onclick={vals.home} aria-label="Orbit" style="position: absolute; right: var(--ar, 40px); top: -14px; height: 28px; display: flex; align-items: center; gap: 10px; text-decoration: none; font-size: 13px"><span>Orbit</span><i style="width: 9px; height: 1px; background: currentColor; opacity: 0.6"></i></a>
<a class="tick" href="#starlog" aria-label="StarLog" style="position: absolute; right: var(--ar, 40px); top: 136px; height: 28px; display: flex; align-items: center; gap: 10px; text-decoration: none; font-size: 13px"><span>StarLog</span><i style="width: 9px; height: 1px; background: currentColor; opacity: 0.6"></i></a>
<a class="tick" href="#journal" aria-label="Cosmic Journal" style="position: absolute; right: var(--ar, 40px); top: 173.5px; height: 28px; display: flex; align-items: center; gap: 10px; text-decoration: none; font-size: 13px"><span>Cosmic Journal</span><i style="width: 9px; height: 1px; background: currentColor; opacity: 0.6"></i></a>
<a class="tick" href="#risk" aria-label="Risk" style="position: absolute; right: var(--ar, 40px); top: 211px; height: 28px; display: flex; align-items: center; gap: 10px; text-decoration: none; font-size: 13px"><span>Risk</span><i style="width: 9px; height: 1px; background: currentColor; opacity: 0.6"></i></a>
<a class="tick" href="#telegram" aria-label="Telegram" style="position: absolute; right: var(--ar, 40px); top: 248.5px; height: 28px; display: flex; align-items: center; gap: 10px; text-decoration: none; font-size: 13px"><span>Telegram</span><i style="width: 9px; height: 1px; background: currentColor; opacity: 0.6"></i></a>
<a class="tick" href="#join" aria-label="Questions" style="position: absolute; right: var(--ar, 40px); top: 286px; height: 28px; display: flex; align-items: center; gap: 10px; text-decoration: none; font-size: 13px"><span>Questions</span><i style="width: 9px; height: 1px; background: currentColor; opacity: 0.6"></i></a>
<div use:view={'mark'} aria-hidden="true" style="position: absolute; right: calc(var(--ar, 40px) - 6px); top: 0; display: flex; align-items: center; pointer-events: none; will-change: transform"><b style="margin-top: -12px; height: 24px; padding: 0 9px; display: flex; align-items: center; border-radius: 5px; background-color: #FF7A4D; color: #0A0E0E; font-size: 13px; font-weight: 500; white-space: nowrap">{vals.place}</b><i style="margin-top: -12px; width: 13px; height: 1px; background: #FF7A4D"></i></div>
</nav>
{#if vals.menuOpen}
<div class="sky" style="position: absolute; top: 0; left: 0; right: 0; height: var(--h, 844px); z-index: -1; box-sizing: border-box; padding: 0 20px 44px; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; background: rgba(5, 8, 9, 0.88); -webkit-backdrop-filter: blur(22px); backdrop-filter: blur(22px); color: #EEF3F2; font-weight: 300; font-size: 42px; line-height: 1.1; letter-spacing: -0.045em">
<svg viewBox="0 0 390 844" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" fill="none" stroke="#EEF3F2" style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none"><g opacity=".22"><circle cx="390" cy="250" r="90"></circle><circle cx="390" cy="250" r="170"></circle><circle cx="390" cy="250" r="260"></circle><circle cx="390" cy="250" r="360"></circle></g><circle cx="390" cy="250" r="34" fill="#FF7A4D" stroke="none"></circle><g stroke="none" class="spin"><circle cx="300" cy="250" r="7" fill="#BFF3EA"></circle><circle cx="270" cy="370" r="11" fill="#EEF3F2"></circle><circle cx="206" cy="66" r="6" fill="#A3B0AD"></circle></g></svg>
<a href="#starlog" onclick={vals.closeMenu} class="ml"><svg class="ic icc" viewBox="0 0 20 20" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="i1"><path d="M5.200 3.200v2.800M5.200 13.600v3"></path><rect x="3" y="6" width="4.400" height="7.600" rx="1"></rect></g><g class="i2"><path d="M12.200 7.400v2.200M12.200 14.600v2"></path><rect x="10" y="9.600" width="4.400" height="5" rx="1" fill="currentColor"></rect></g><path class="i3" d="M16.200 1.600c.4 2 .9 2.500 2.800 2.900-1.900.4-2.400.9-2.800 2.900-.4-2-.9-2.500-2.800-2.900 1.900-.4 2.400-.9 2.800-2.900z" fill="currentColor" stroke="none"></path></svg>StarLog</a>
<a href="#journal" onclick={vals.closeMenu} class="ml"><svg class="ic icj" viewBox="0 0 20 20" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="4.700"></circle><path class="i1" d="M16.46 5.33A9.2 3.1 -24 0 1 11.26 12.83A9.2 3.1 -24 0 1 2.20 11.67"></path></svg>Cosmic Journal</a>
<a href="#risk" onclick={vals.closeMenu} class="ml"><svg class="ic icr" viewBox="0 0 20 20" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.800" cy="13.200" r="3.900"></circle><circle cx="5.900" cy="12.600" r=".9" fill="currentColor" stroke="none"></circle><g class="i1"><path d="M10.900 9.100L17.200 2.800"></path><path d="M7.600 6.800L11.200 3.200"></path><path d="M13.200 12.400L16.800 8.800"></path></g></svg>Risk</a>
<a href="#telegram" onclick={vals.closeMenu} class="ml"><svg class="pln" viewBox="0 0 20 20" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M17.600 2.800L2.400 9l5 2.200L10 17.200z"></path><path d="M17.600 2.800L7.400 11.200"></path></svg>Subscribe</a>
</div>
{/if}
</div>

<div style="position: sticky; top: 0; height: 0; z-index: 6; pointer-events: none">
<div use:view={'cross'} aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 0; height: 100vh; overflow: hidden; opacity: 0; pointer-events: none">
<i use:view={'crossX'} style="position: absolute; left: 0; right: 0; top: 0; height: 1px; background: rgba(238, 243, 242, 0.2)"></i>
<i use:view={'crossY'} style="position: absolute; top: 0; bottom: 0; left: 0; width: 1px; background: rgba(238, 243, 242, 0.2)"></i>
<i use:view={'ring'} style="position: absolute; left: -15px; top: -15px; width: 28px; height: 28px; border: 1px solid #EEF3F2; border-radius: 50%"></i>
</div>
</div>

<div style="position: sticky; top: 0; height: 0; z-index: 0">
<BlackHole controller={ctrl} role="img" ariaLabel="One continuous flight through space: past a black hole, through its core, along a field of price candles and down to a planet built from them." style="position: absolute; left: 0; top: 0; width: 100%; height: min(100vh, 1000px); min-height: 560px" />
</div>

<header use:view={'track'} style="position: relative">
<div use:view={'stage'} class="stage" style="position: sticky; top: 0; height: min(100vh, 1000px); min-height: 560px; overflow: hidden">
<div use:view={'copy'} style="position: absolute; left: 0; right: 0; top: 50%; pointer-events: none; text-align: center">
<h1 class="title" style="margin: 0; padding: 0 16px; font-weight: 300; font-size: clamp(42px, 6.1vw, 96px); line-height: 1; letter-spacing: -0.045em; transform: translateY(-50%)"><span class="w">Read</span> <span class="w">the</span> <span class="w">market</span><br><span class="w">from</span> <span class="w">orbit.</span></h1>
</div>
<div use:view={'tape'} style="position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 12px; font-size: 14px; color: #C9D4D1; pointer-events: none">Scroll<span class="drip" style="width: 1px; height: 52px; background: #C9D4D1"></span></div>
<div use:view={'tag'} aria-hidden="true" style="position: absolute; left: 0; top: 0; opacity: 0; pointer-events: none; display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 11px; border-radius: 8px; border: 1px solid rgba(238, 243, 242, 0.18); background: rgba(8, 12, 13, 0.62); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); font-size: 14px; white-space: nowrap"><span style="font-weight: 500">{vals.tip.coin}</span><span class="num">{vals.tip.price}</span><span class="num" style="color: {vals.tip.color}">{vals.tip.move}</span><span style="color: #A3B0AD">sample</span></div>
<div use:view={'cap0'} class="cap" style="opacity: 0"><p class="big">Thousands of prices move at once.</p><p class="why">You can’t watch them all. We follow the news behind them for you.</p></div>
<div use:view={'cap1'} class="cap" style="opacity: 0"><p class="big">Most news is noise.</p><p class="why">We only cover stories that can move a coin, so there is less to read.</p></div>
<div use:view={'cap3'} class="cap" style="opacity: 0"><p class="big">Know why it’s falling.</p><p class="why">Each story names the coin, the reason and what to watch next, in plain words.</p></div>
<div use:view={'cap4'} class="cap" style="opacity: 0"><p class="big">See why it’s rising.</p><p class="why">Good news or bad, you learn what moved the price, not only that it moved.</p></div>
<div use:view={'cap2'} class="cap" style="opacity: 0"><p class="big">Past the horizon, one clear signal.</p><p class="why">Every story links to its signal, with an entry, a target and a stop.</p></div>
</div>
</header>

<section id="starlog" use:view={'s1'} style="position: relative; z-index: 1">
<canvas use:view={'bg1'} aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; display: none; -webkit-mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent); mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent)"></canvas>
<div use:view={'pin1'} ontouchstart={vals.swipeA} ontouchend={vals.swipeB} style="position: sticky; top: 0; height: 1000px; overflow: hidden">
{#if vals.noGl}
<div use:view={'plot'} style="position: absolute; left: 46%; right: 170px; top: 26%; height: 40%">
<svg viewBox="0 0 600 320" preserveAspectRatio="none" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible" fill="none">
<path d="{vals.cur.wickUp}" stroke="#BFF3EA" vector-effect="non-scaling-stroke"></path>
<path d="{vals.cur.wickDown}" stroke="#FF7A4D" vector-effect="non-scaling-stroke"></path>
<path d="{vals.cur.up}" fill="#BFF3EA"></path>
<path d="{vals.cur.down}" fill="#FF7A4D"></path>
<path d="{vals.cur.lineT}" stroke="#BFF3EA" vector-effect="non-scaling-stroke"></path>
<path d="{vals.cur.lineE}" stroke="#EEF3F2" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"></path>
<path d="{vals.cur.lineS}" stroke="#FF7A4D" vector-effect="non-scaling-stroke"></path>
</svg>
</div>
{/if}
<div use:view={'tagT'} class="lv" style="color: #BFF3EA">Target<br><span class="num">{vals.cur.target}</span></div>
<div use:view={'tagE'} class="lv">Entry<br><span class="num">{vals.cur.entry}</span></div>
<div use:view={'tagS'} class="lv" style="color: #FF9A78">Stop<br><span class="num">{vals.cur.stop}</span></div>
<div use:view={'tagG'} style="position: absolute; left: 0; top: 0; opacity: 0; font-weight: 300; font-size: clamp(26px, 2.8vw, 42px); line-height: 1.1; letter-spacing: -0.04em; white-space: nowrap; color: {vals.cur.gateInk}; pointer-events: none; text-shadow: 0 0 24px rgba(3, 5, 6, 0.9)">{vals.cur.gate}</div>
<div use:view={'head'} class="head1" style="position: absolute; left: clamp(20px, 2.8vw, 40px); right: 20px; top: clamp(112px, 17vh, 170px); transform-origin: 30% 60%; pointer-events: none">
<h2 style="margin: 0; max-width: 12em; font-weight: 300; font-size: clamp(38px, 5vw, 76px); line-height: 1; letter-spacing: -0.04em; text-wrap: balance">Every signal shows <span class="dim">its exit and its reason.</span></h2>
</div>
<div use:view={'info'} aria-live="polite" class="info1" style="position: absolute; left: clamp(20px, 2.8vw, 40px); bottom: 28px; width: min(400px, calc(100% - 40px)); display: flex; flex-direction: column; text-shadow: 0 0 20px rgba(3, 5, 6, 0.9)">
<h3 style="margin: 0; font-weight: 300; font-size: clamp(56px, 7.4vw, 116px); line-height: 0.95; letter-spacing: -0.055em">{vals.cur.base}</h3>
<span style="margin-top: 14px; color: {vals.cur.tone}">{vals.cur.side}, {vals.cur.statusLow}</span>
<p style="margin: 4px 0 0; font-size: 19px; line-height: 1.4; color: #DCE3E1; text-wrap: pretty">{vals.cur.why}</p>
<a class="q" href="#journal" onclick={vals.story} style="align-self: flex-start; padding: 12px 0; font-size: 14px">Read the story behind it ↗</a>
</div>
<div use:view={'pager'} class="pager" role="group" aria-label="Signals" style="position: absolute; right: clamp(20px, 2.8vw, 40px); bottom: 32px; display: flex; align-items: center; gap: 4px; font-size: 16px">
<span class="smp" style="margin-right: 20px; font-size: 14px; color: #A3B0AD">Sample data</span>
<button type="button" aria-label="Previous signal" disabled={vals.first} onclick={vals.prev} class="arw">←</button>
{#each vals.pages as r (r.n)}
<button type="button" aria-label="{r.label}" aria-current="{r.cur}" onclick={r.pick} class="pg" style="color: {r.ink}; border-color: {r.line}">{r.n}</button>
{/each}
<button type="button" aria-label="Next signal" disabled={vals.last} onclick={vals.next} class="arw">→</button>
</div>
</div>
</section>

<section id="journal" use:view={'s2'} style="position: relative; z-index: 1">
<canvas use:view={'bg2'} aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; display: none; -webkit-mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent); mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent)"></canvas>
<div use:view={'pin'} style="position: sticky; top: 0; height: 1000px; overflow: hidden">
<div use:view={'pics'} class="pics" style="position: absolute; right: clamp(20px, 9.6vw, 170px); top: 53%; width: min(39vw, 680px, 80vh); aspect-ratio: 6 / 5; transform: translateY(-50%); perspective: 1400px">
{#each vals.tales as n (n.title)}
<img class="pic" src="{n.src}" alt="{n.alt}" onclick={n.open} draggable="false" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: 12px; opacity: 0; cursor: pointer; will-change: transform">
{/each}
</div>
<div use:view={'mast'} style="position: absolute; left: clamp(20px, 2.8vw, 40px); top: clamp(84px, 12.5vh, 116px); transform-origin: 0 0; white-space: nowrap; pointer-events: none">
<h2 style="margin: 0; font-weight: 300; font-size: clamp(42px, 5.4vw, 84px); line-height: 1; letter-spacing: -0.05em">Cosmic Journal</h2>
</div>
<div use:view={'wheel'} aria-label="Latest stories" role="group" class="wheel" style="position: absolute; left: clamp(20px, 2.8vw, 40px); top: 56%; width: min(54%, 820px); height: 0; perspective: 1100px; opacity: {vals.wheelOn}; pointer-events: {vals.wheelHit}; transition: opacity .3s">
{#each vals.tales as n (n.title)}
<div class="hl" style="position: absolute; left: 0; right: 0; top: 0; opacity: 0; transform-origin: 0 50%">
<button type="button" aria-label="{n.title}" onclick={n.pick} style="display: block; padding: 0; border: 0; background: none; color: #EEF3F2; text-align: left; font: inherit; font-weight: 300; font-size: clamp(34px, 4.5vw, 70px); line-height: 1.03; letter-spacing: -0.05em; text-wrap: balance; cursor: pointer; text-shadow: 0 0 24px rgba(3, 5, 6, 0.8)">{n.title}</button>
<div class="act" style="position: absolute; left: 0; top: calc(100% + 24px); display: flex; align-items: center; gap: 18px; white-space: nowrap; font-size: 15px"><button class="cta" type="button" onclick={vals.openStory} style="height: 44px; padding: 0 18px; border: 0; border-radius: 10px; background-color: #EEF3F2; color: #0A0E0E; font: inherit; font-weight: 500; cursor: pointer">Read story</button><span style="color: #B4C0BD">{n.when}</span></div>
</div>
{/each}
</div>
<span style="position: absolute; right: clamp(20px, 2.8vw, 40px); bottom: 28px; font-size: 14px; color: #A3B0AD; pointer-events: none">Sample stories</span>
{#if vals.reading}
<div role="dialog" onkeydown={vals.readKey} aria-label="{vals.tale.title}" class="reader" style="position: absolute; left: 0; top: 0; bottom: 0; width: min(52%, 700px); box-sizing: border-box; padding: 104px clamp(24px, 3.6vw, 56px) 56px clamp(20px, 2.8vw, 40px); overflow-y: auto; overscroll-behavior: contain; background: #070B10; border-right: 1px solid rgba(238, 243, 242, 0.14); display: flex; flex-direction: column; align-items: flex-start">
<div style="width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 16px; font-size: 15px; color: #B4C0BD"><span>{vals.tale.meta}</span><button use:view={'shut'} type="button" onclick={vals.closeStory} style="height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid rgba(238, 243, 242, 0.3); background: none; color: #EEF3F2; font: inherit; font-weight: 500; cursor: pointer">Close</button></div>
<img class="only" src="{vals.art}" alt="{vals.artAlt}" style="display: none; flex-shrink: 0; width: 100%; height: 200px; margin-top: 18px; object-fit: cover; border-radius: 10px">
<h3 style="margin: 24px 0 0; font-weight: 300; font-size: clamp(32px, 3.3vw, 50px); line-height: 1.05; letter-spacing: -0.045em; text-wrap: balance">{vals.tale.title}</h3>
<p style="margin: 22px 0 0; font-size: 20px; line-height: 1.4; text-wrap: pretty">{vals.tale.deck}</p>
<p style="margin: 20px 0 0; line-height: 1.6; color: #CFD8D6; text-wrap: pretty">{vals.tale.p1}</p>
<p style="margin: 14px 0 0; line-height: 1.6; color: #CFD8D6; text-wrap: pretty">{vals.tale.p2}</p>
<a href="#starlog" onclick={vals.tale.go} style="margin-top: 26px; display: flex; align-items: center; flex-shrink: 0; height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid rgba(238, 243, 242, 0.3); color: #EEF3F2; font-size: 15px; font-weight: 500; text-decoration: none">{vals.tale.link}</a>
<span style="margin-top: 22px; font-size: 14px; color: #A3B0AD">Sample story</span>
</div>
{/if}
</div>
</section>

<section id="risk" use:view={'s3'} style="position: relative; z-index: 1">
<canvas use:view={'bg3'} aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; display: none; -webkit-mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent); mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent)"></canvas>
<div use:view={'pin3'} class="pin3" style="position: sticky; top: 0; height: 1000px; box-sizing: border-box; padding: 0 clamp(20px, 2.8vw, 40px) 124px; display: flex; align-items: flex-end; overflow: hidden">
<div class="rise" style="display: flex; flex-direction: column; gap: 24px; text-shadow: 0 0 24px rgba(3, 5, 6, 0.85)">
<h2 style="margin: 0; max-width: 8em; font-weight: 300; font-size: clamp(38px, 5vw, 76px); line-height: 1; letter-spacing: -0.04em">Not every launch <span style="display: block; color: #D0B3A8">is worth taking.</span></h2>
<p style="margin: 0; max-width: 25em; font-size: 19px; line-height: 1.4; color: #DCE3E1; text-wrap: pretty">Signals can be wrong. Every one comes with a stop, and the ones that lose stay in StarLog next to the ones that win.</p>
</div>
</div>
</section>

<section id="telegram" use:view={'s6'} class="tg" style="position: relative; z-index: 1; min-height: var(--h, 900px); box-sizing: border-box; padding: 110px clamp(20px, 2.8vw, 40px) 70px; display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 48px"><canvas use:view={'bg6'} aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; display: none; -webkit-mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent); mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent)"></canvas><div class="rise" style="display: flex; flex-direction: column; align-items: flex-start; gap: 24px"><h2 style="margin: 0; max-width: 9em; font-weight: 300; font-size: clamp(38px, 5vw, 76px); line-height: 1; letter-spacing: -0.04em">Get every signal from StarLog.</h2><a class="go" href="/starlog" style="display: flex; align-items: center; height: 54px; padding: 0 26px; border-radius: 27px; background-color: #EEF3F2; color: #0A0E0E; font-weight: 500; text-decoration: none">See StarLog</a></div></section>

<section id="join" use:view={'s4'} style="position: relative; z-index: 1; min-height: var(--h, 900px); box-sizing: border-box; padding: 200px clamp(20px, 2.8vw, 40px) 0; display: flex; flex-direction: column; justify-content: flex-end">
<canvas use:view={'bg4'} aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; display: none; -webkit-mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent); mask-image: linear-gradient(transparent, #000 140px, #000 calc(100% - 140px), transparent)"></canvas>
<div aria-hidden="true" style="position: absolute; left: 0; right: 0; bottom: 0; height: 74%; pointer-events: none; background: linear-gradient(transparent, rgba(5, 7, 7, 0.62) 45%, rgba(5, 7, 7, 0.86))"></div>
<div class="join" style="position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 480px); align-items: start; gap: 40px 64px; padding-bottom: clamp(48px, 9vh, 90px)" use:view={'form'}>
<h2 class="rise" style="margin: 0; max-width: 8em; font-weight: 300; font-size: clamp(38px, 5vw, 76px); line-height: 1; letter-spacing: -0.04em">Questions <span class="dim" style="white-space: nowrap">before lift-off.</span></h2>
<div style="border-top: 1px solid rgba(238, 243, 242, 0.22)">
<details name="faq" class="qa"><summary>How do I join?<i aria-hidden="true"></i></summary><p>Press the button, pay for the month with Telegram Stars, and Telegram adds you to the private channel.</p></details>
<details name="faq" class="qa"><summary>How many signals will I get?<i aria-hidden="true"></i></summary><p>It depends on the market. We post when a setup is worth taking, so some weeks are quieter than others.</p></details>
<details name="faq" class="qa"><summary>Can a signal lose?<i aria-hidden="true"></i></summary><p>Yes. Every signal has a stop, and the ones that lose stay in StarLog where anyone can check them.</p></details>
<details name="faq" class="qa"><summary>How do I cancel?<i aria-hidden="true"></i></summary><p>Cancel in Telegram at any time. You keep the channel until the month you paid for ends.</p></details>
<details name="faq" class="qa"><summary>How do I know it is really you?<i aria-hidden="true"></i></summary><p>We only post in the channel. We never message you first and never ask for your wallet keys.</p></details>
</div>
<div style="grid-column: 1 / -1; display: flex; justify-content: center; padding-top: 32px"><a class="go" href="/" style="display: flex; align-items: center; height: 64px; padding: 0 48px; border-radius: 32px; background-color: #FF7A4D; color: #0A0E0E; font-size: 20px; font-weight: 500; text-decoration: none">Lift off</a></div>
</div>
</section>

<footer id="base" class="foot" style="position: relative; z-index: 1; box-sizing: border-box; padding: 34px clamp(20px, 2.8vw, 40px) 34px; display: flex; flex-direction: column; gap: 26px; background: linear-gradient(rgba(5, 7, 7, 0.86), rgba(5, 7, 7, 0.97))">
<div class="frow" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 40px; font-size: 17px">
<nav aria-label="Footer" class="fnav" style="display: flex; flex-wrap: wrap; gap: 0 32px">
<a class="fl" href="#starlog">StarLog</a>
<a class="fl" href="#journal">Cosmic Journal</a>
<a class="fl" href="#telegram">Telegram</a>
<a class="fl" href="#join">Questions</a>
<a class="fl" href="https://www.instagram.com/arfianaarya" target="_blank" rel="noopener">Instagram ↗</a>
</nav>
<a class="fl" href="#top" onclick={vals.home} style="align-self: flex-start">Back to orbit ↑</a>
</div>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 40px; font-size: 14px; color: #A3B0AD">
<p style="margin: 0; flex: 0 1 48em">Spacecraft shares information, not financial advice. Crypto is volatile. Only trade what you can afford to lose.</p>
<span style="display: flex; align-items: center; gap: 10px"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#25302F"></circle><path d="{vals.moon.d}" fill="#EEF3F2"></path></svg>{vals.moon.text}</span>
</div>
</footer>
</div>

<style>
body{margin:0;background:#050707}
a{color:inherit}a:hover{color:#FF7A4D}
.cta{transition:background-color .25s,color .25s}.cta:hover{background:#FF7A4D!important;color:#0A0E0E!important}
.hud,.hud *{transition:color .45s,background-color .45s,border-color .45s,filter .45s,opacity .45s}
.lk{position:relative;display:flex;align-items:center;gap:9px;height:48px;padding:0 16px;color:inherit;font-size:15px;text-decoration:none;opacity:.74}.lk:hover,.lk[aria-current=true]{opacity:1;color:inherit}.lk:hover .ic,.lk[aria-current=true] .ic{color:#FF7A4D}.ic{flex:none;overflow:visible}.ic *{transition:transform .5s cubic-bezier(.3,1.5,.5,1)!important;transform-box:fill-box;transform-origin:50% 50%}.lk:hover .icc .i1{transform:translateY(1.5px)}.lk:hover .icc .i2{transform:translateY(-2px)}.lk:hover .icc .i3{transform:rotate(90deg) scale(1.25)}.lk:hover .icj .i1{transform:rotate(26deg)}.lk:hover .icr{animation:fall .55s ease-out}@keyframes fall{0%{transform:translate(5px,-5px);opacity:.2}}.dock{box-shadow:inset 0 1px 0 color-mix(in srgb,var(--ink,#EEF3F2) 14%,transparent)}.edge{position:absolute;inset:0;border-radius:inherit;padding:1.4px;overflow:hidden;pointer-events:none;background:linear-gradient(color-mix(in srgb,var(--ink,#EEF3F2) 30%,transparent),color-mix(in srgb,var(--ink,#EEF3F2) 10%,transparent) 55%,color-mix(in srgb,var(--ink,#EEF3F2) 18%,transparent));-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}.edge i{position:absolute;left:0;top:0;width:170px;height:170px;offset-anchor:50% 50%;offset-rotate:0deg;background:radial-gradient(closest-side,var(--ink,#fff) 20%,color-mix(in srgb,var(--ink,#EEF3F2) 55%,transparent) 50%,transparent);transition:none!important;animation:shine 9s linear infinite}.edge i+i{animation-delay:-4.5s;opacity:.75}@keyframes shine{to{offset-distance:100%}}.go:hover{background-color:#FF7A4D!important;color:#0A0E0E!important}@keyframes wv{0%,100%{opacity:1}40%{opacity:.15}}.go:hover .wv{animation:wv .9s infinite}.go:hover .w2{animation-delay:.18s}.sat{offset-path:path('M43.32 14.58A21.5 7.6 -26 0 1 4.68 33.42A21.5 7.6 -26 0 1 43.32 14.58');offset-rotate:0deg;animation:orbit 9s linear infinite}@supports (offset-path:path('M0 0L1 1')){.sat{cx:0;cy:0}}@keyframes orbit{to{offset-distance:100%}}.ship{transition:transform .5s cubic-bezier(.3,1.5,.5,1)!important}.brand:hover .ship,.launch:hover .ship{transform:translateY(-4px)}@keyframes burn{50%{transform:scaleY(1.7)}}.flame{transform-box:fill-box;transform-origin:50% 0}.brand:hover .flame,.launch:hover .flame{animation:burn .16s linear infinite}.fl{color:#EEF3F2;text-decoration:none;padding:8px 0;background:linear-gradient(#FF7A4D,#FF7A4D) 0 88%/0 1px no-repeat;transition:background-size .45s cubic-bezier(.2,.7,.2,1)}.fl:hover{color:#EEF3F2;background-size:100% 1px}@keyframes ping{from{transform:scale(1);opacity:.6}to{transform:scale(1.7);opacity:0}}.pad{transition:background-color .3s,border-color .3s}.pad:before{content:'';position:absolute;inset:-1px;border-radius:50%;border:1px solid #FF7A4D;opacity:0}.launch:hover{color:#EEF3F2}.launch:hover .pad{border-color:#FF7A4D!important;background:rgba(255,122,77,.12)}.launch:hover .pad:before{animation:ping 1.3s ease-out infinite}.ml{position:relative;display:flex;align-items:center;gap:16px;color:inherit;text-decoration:none;padding:11px 0}@keyframes turn{to{transform:rotate(360deg)}}.spin{transform-origin:390px 250px;animation:turn 60s linear infinite}@media (max-width:760px){.bar{grid-template-columns:1fr auto!important}.frow{flex-direction:column;align-items:stretch!important;gap:18px!important}.fnav{display:grid!important;grid-template-columns:1fr 1fr;gap:2px 16px!important}.fnav a{white-space:nowrap;justify-self:start}.launch{justify-content:space-between}.pad{width:72px!important;height:72px!important}.fend{margin-top:16px!important}}@media (prefers-reduced-motion:reduce){.sat,.spin,.go .wv,.flame,.pad:before,.edge i,.icr{animation:none!important}}.go,.lk,.menu,.brand,.fl{white-space:nowrap}.go{flex:none}@media (max-width:960px) and (min-width:761px){.bar{gap:12px!important}.lk{padding:0 10px!important;gap:7px!important}.brand{gap:9px!important}}.pln{flex:none;transition:transform .45s cubic-bezier(.3,1.5,.5,1)}.go:hover .pln{transform:translate(3px,-3px)}.msg{transition:opacity .5s,transform .6s cubic-bezier(.2,1.2,.4,1)}.msg:nth-child(1){transition-delay:.25s}.msg:nth-child(2){transition-delay:1.25s}.msg:nth-child(3){transition-delay:2.3s}.wait .msg{opacity:0;transform:translateY(26px) scale(.94);transition-delay:0s}.qa{border-bottom:1px solid rgba(238,243,242,.22)}.qa summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:54px;font-size:18px;cursor:pointer;transition:color .25s}.qa summary::-webkit-details-marker{display:none}.qa summary:hover{color:#FF9A78}.qa i{position:relative;flex:none;width:14px;height:14px;transition:transform .3s}.qa i:before,.qa i:after{content:'';position:absolute;left:0;right:0;top:6px;height:1.6px;background:currentColor}.qa i:after{transform:rotate(90deg);transition:transform .3s}.qa[open] i:after{transform:rotate(0)}.qa p{margin:0;padding:0 34px 18px 0;color:#CFD8D6;text-wrap:pretty}summary:focus-visible{outline:2px solid #FF7A4D;outline-offset:4px}.join{padding-right:112px}@media (max-width:860px){.join{padding-right:20px}.tg{grid-template-columns:1fr!important;padding-top:120px!important;padding-bottom:110px!important}.join{grid-template-columns:1fr!important}}@media (max-width:760px){.end{top:104px!important}.fnav{display:flex!important;gap:0 22px!important}.tg p{padding-right:18px}}@media (prefers-reduced-motion:reduce){.msg,.pln{transition:none}}.q{opacity:.72;text-decoration:none}.q:hover{opacity:1}
.tick span{opacity:0}.axis:hover .tick span,.tick:focus-visible span{opacity:.72}
.dim{color:#9AA9A6}.lv{position:absolute;left:0;top:0;width:100px;font-size:14px;line-height:1.3;will-change:transform}
.pg,.arw{min-width:44px;height:44px;padding:0;border:1px solid transparent;border-radius:10px;background:none;font:inherit;color:#EEF3F2;cursor:pointer;transition:color .3s,border-color .3s,background-color .25s,opacity .3s}.arw{border-color:rgba(238,243,242,.3);font-size:18px}.arw:hover:not(:disabled){background:#EEF3F2;color:#0A0E0E}.arw:disabled{opacity:.35;cursor:default}.pg:hover{color:#FF9A78!important}
@media (max-width:1180px){.axis{--ar:14px}}
.num{font-family:'Geist Mono',ui-monospace,Menlo,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.log{border-collapse:separate;border-spacing:0}
.log td,.log th{padding:0 12px 0 0;height:60px;border-bottom:1px solid rgba(238,243,242,.15);text-align:left;font-weight:400;white-space:nowrap}
.log thead th{height:40px;color:#A3B0AD;font-size:14px}
.cap p{margin:0}.big{max-width:11em;font-weight:300;font-size:clamp(38px,5vw,76px);line-height:.98;letter-spacing:-.04em;text-wrap:balance}.cap .why{margin-top:18px;max-width:25em;font-size:clamp(17px,1.4vw,20px);line-height:1.45;color:#DCE3E1;text-wrap:pretty}.cap{position:absolute;right:56px;left:clamp(20px,2.8vw,40px);bottom:clamp(40px,7vh,72px);margin:0;pointer-events:none;text-shadow:0 0 26px rgba(3,5,5,.8)}
a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid #FF7A4D;outline-offset:4px}
input::placeholder{color:#A3B0AD}
@keyframes focus{from{filter:blur(26px);opacity:0;letter-spacing:.02em}}
@keyframes near{from{filter:blur(14px);opacity:.1}}
@keyframes drip{from{transform:scaleY(0)}}
.w{display:inline-block;will-change:transform}
.title{animation:focus 1.8s cubic-bezier(.2,.7,.2,1)}.drip{transform-origin:top;animation:drip 2.2s cubic-bezier(.6,0,.2,1) infinite}
@supports (animation-timeline:view()){.rise{animation:near linear both;animation-timeline:view();animation-range:entry 0% entry 95%}}
@media (hover:hover) and (pointer:fine){.fly,.fly *{cursor:none!important}.fly input{cursor:text!important}}
@media (prefers-reduced-motion:reduce){.title,.rise,.drip{animation:none}.hud *{transition:none}}
@media (min-width:761px){.menu{display:none!important}}
@media (max-width:760px){.links{display:none!important}.axis{--ar:9px;width:44px!important}.axis .tick{justify-content:flex-end;width:44px;right:0!important;padding-right:9px;box-sizing:border-box;height:48px!important;margin-top:-10px}.axis .tick span{display:none}.axis b{height:22px!important;margin-top:-11px!important;padding:0 8px!important;font-size:12px!important}}
@media (max-width:640px){.opt,.log .num{display:none}.log{min-width:0!important}.plot{margin-right:88px!important}.info1{bottom:114px!important}.only{display:block!important}.pics{left:20px!important;right:20px!important;width:auto!important;top:148px!important;height:27vh!important;max-height:236px;aspect-ratio:auto!important;transform:none!important}.wheel{top:65%!important;width:calc(100% - 40px)!important}.reader{width:100%!important;padding-top:88px!important}.head1{top:96px!important}.pager{left:20px;bottom:18px!important;justify-content:space-between}.pager .smp{position:absolute;right:0;bottom:100%;margin:0 0 10px!important}.pin3{padding-bottom:56px!important}}
</style>
