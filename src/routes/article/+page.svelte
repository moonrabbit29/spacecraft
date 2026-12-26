<script lang="ts">
	import StarSky from '$lib/ui/StarSky.svelte';
	import ShaderCanvas from '$lib/ui/ShaderCanvas.svelte';
</script>

<svelte:head>
	<title>FOMC signals rate plateau as PCE slows to 2.4% — Spacecraft</title>
</svelte:head>

<div class="page-root">
	<StarSky />
	<div style="height:3px;width:35%;background:#FF7A4D"></div>
	<ShaderCanvas mode={1} ariaHidden="true" class="article-hole" />
	<div class="wrap">
		<nav style="display:flex;justify-content:space-between">
			<a href="/journal" style="color:#EEF3F2;padding:12px 0">← Cosmic Journal</a>
			<button
				type="button"
				style="min-height:44px;padding:0 18px;border-radius:22px;border:1px solid rgba(238,243,242,.15);background:none;color:#EEF3F2;font:inherit"
				>Save</button
			>
		</nav>

		<header style="text-align:center;max-width:900px;margin:0 auto">
			<div style="color:#FF7A4D">High volatility · Macro</div>
			<h1 class="article-title">
				FOMC signals rate plateau as PCE slows to 2.4%
			</h1>
			<div style="color:#A3B0AD">SpaceCraft Research Desk · 4 min read</div>
		</header>

		<div class="content">
			<article class="article-body">
				<div style="padding:20px 22px;border-radius:14px;background:#10191A;margin-bottom:30px">
					<strong style="font-weight:500;color:#BFF3EA">In short</strong>
					<ul style="margin:10px 0 0;padding-left:20px">
						<li>PCE inflation slows to a 2.4% annual run-rate.</li>
						<li>The Fed signals rates may stay on a plateau.</li>
						<li>Swap markets price rate-cut odds at 68%.</li>
					</ul>
				</div>
				<p style="margin:0 0 22px;color:#D5DEDC">
					Core disinflation is broadening across service sectors, the Chair noted, while the pace of
					balance sheet run-off stays on its current path through next quarter.
				</p>
				<h2>Why it matters</h2>
				<p style="margin:0 0 22px;color:#D5DEDC">
					When rate expectations soften, the dollar tends to weaken and risk assets often find support.
					That link can break, so treat it as a tendency and not a rule.
				</p>
				<blockquote>
					The question has moved from how high rates go to how long they stay there.
				</blockquote>
				<h2>What to watch next</h2>
				<p style="margin:0 0 22px;color:#D5DEDC">
					The next inflation print, labor data and any change in the run-off pace are the three things
					most likely to shift this view.
				</p>
				<div
					style="color:#A3B0AD;font-size:14px;border-top:1px solid rgba(238,243,242,.15);padding-top:16px"
				>
					Sample story. Not financial advice.
				</div>
			</article>

			<aside
				class="impact"
				aria-label="Market impact"
				style="padding:20px;border:1px solid rgba(238,243,242,.15);border-radius:16px;line-height:2.2"
			>
				Market impact<br />
				<span style="color:#BFF3EA">SPY +0.64%</span><br />
				<span style="color:#FF7A4D">DXY −0.38%</span><br />
				US10Y 4.24%<br />
				<a href="/starlog" style="color:#EEF3F2">Get signals on StarLog</a>
			</aside>
		</div>

		<div style="display:flex;flex-wrap:wrap;gap:16px">
			<a
				href="/article"
				style="flex:1;min-width:240px;padding:20px;border:1px solid rgba(238,243,242,.15);border-radius:16px;text-decoration:none;color:#EEF3F2"
				><span style="color:#A3B0AD;font-size:14px">Next story</span><br />Hyperscaler AI capex
				run-rate passes $200B</a
			>
			<a
				href="/article"
				style="flex:1;min-width:240px;padding:20px;border:1px solid rgba(238,243,242,.15);border-radius:16px;text-decoration:none;color:#EEF3F2"
				><span style="color:#A3B0AD;font-size:14px">Related</span><br />Bitcoin holds firm as rate-cut odds
				rise</a
			>
		</div>
	</div>
</div>

<style>
	.page-root {
		position: relative;
		overflow: hidden;
		min-height: 1700px;
		background: #050707;
		color: #eef3f2;
		font: 16px/1.5 Geist, Arial, sans-serif;
	}
	.wrap {
		position: relative;
		max-width: 1100px;
		margin: 0 auto;
		padding: 40px;
		display: flex;
		flex-direction: column;
		gap: 36px;
	}
	.article-title {
		font-weight: 300;
		font-size: 60px;
		line-height: 1.08;
		letter-spacing: -0.03em;
		margin: 16px 0;
	}
	.content {
		display: flex;
		flex-direction: row;
		justify-content: center;
		gap: 48px;
	}
	.article-body {
		padding: 20px;
		border-radius: 20px;
		background: rgba(5, 7, 7, 0.88);
		flex: 1;
		min-width: 0;
		max-width: 700px;
		font-size: 19px;
		line-height: 1.7;
	}
	.article-body h2 {
		font-weight: 400;
		font-size: 28px;
		margin: 36px 0 14px;
	}
	.article-body blockquote {
		margin: 32px 0;
		font-size: 32px;
		line-height: 1.3;
		font-weight: 300;
		color: #bff3ea;
	}
	.impact {
		width: 240px;
		position: sticky;
		top: 24px;
		align-self: flex-start;
	}
	@media (max-width: 760px) {
		.page-root {
			min-height: 2100px;
		}
		.wrap {
			padding: 20px;
		}
		.article-title {
			font-size: 34px;
		}
		.content {
			flex-direction: column;
		}
		.article-body {
			font-size: 17px;
		}
		.article-body h2 {
			font-size: 22px;
		}
		.article-body blockquote {
			font-size: 24px;
		}
		.impact {
			width: auto;
			position: static;
			align-self: auto;
		}
	}
</style>
