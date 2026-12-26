<script lang="ts">
	import SiteMenu from '$lib/ui/SiteMenu.svelte';
	import StarSky from '$lib/ui/StarSky.svelte';
	import BlackHole from '$lib/ui/BlackHole.svelte';
</script>

<svelte:head>
	<title>Cosmic Journal — Spacecraft</title>
</svelte:head>

<div class="shell">
	<StarSky />
	<div class="wrap">
		<SiteMenu brand active="journal" />

		<div class="hero">
			<div class="journal-hole" aria-hidden="true">
				<BlackHole />
			</div>
			<h1 class="hero-title">Cosmic Journal</h1>
		</div>

		<div style="text-align:center;font-size:13px;color:#BFF3EA">● Mint glow: markets up today (sample)</div>

		<div class="filters">
			<button type="button" class="pill active">All</button>
			<button type="button" class="pill">Macro</button>
			<button type="button" class="pill">Equities</button>
			<button type="button" class="pill">Crypto</button>
			<button type="button" class="pill">Sources ▾</button>
		</div>

		<div class="feed">
			<div class="story lead">
				<div style="color:#FF7A4D;font-size:14px">High volatility · 14m ago</div>
				<h2>
					<a href="/article" style="color:#EEF3F2;text-decoration:none"
						>FOMC signals rate plateau as PCE slows to 2.4%</a
					>
				</h2>
				<div style="color:#BFF3EA">SPY +0.64%</div>
			</div>
			<div class="story">
				<div style="color:#A3B0AD;font-size:14px">42m ago</div>
				<h2>
					<a href="/article" style="color:#EEF3F2;text-decoration:none"
						>Hyperscaler AI capex run-rate passes $200B</a
					>
				</h2>
				<div style="color:#BFF3EA">NVDA +3.1%</div>
			</div>
			<div class="story">
				<div style="color:#A3B0AD;font-size:14px">2h ago</div>
				<h2>
					<a href="/article" style="color:#EEF3F2;text-decoration:none"
						>Bitcoin holds firm as rate-cut odds rise</a
					>
				</h2>
				<div style="color:#BFF3EA">BTC +2.2%</div>
			</div>
		</div>

		<div style="font-size:13px;color:#A3B0AD">Sample stories</div>
	</div>
</div>

<style>
	.shell {
		position: relative;
		overflow: hidden;
		min-height: 1200px;
		background: #050707;
		color: #eef3f2;
		font: 16px/1.45 Geist, Arial, sans-serif;
	}
	.wrap {
		position: relative;
		max-width: 1280px;
		margin: 0 auto;
		padding: 40px;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}
	.hero {
		position: relative;
		height: 460px;
		overflow: hidden;
	}
	.hero-title {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		margin: 0;
		text-align: center;
		font-weight: 300;
		font-size: 76px;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
		justify-content: center;
	}
	.pill {
		min-height: 44px;
		padding: 0 16px;
		border-radius: 22px;
		border: 1px solid rgba(238, 243, 242, 0.15);
		background: transparent;
		color: #eef3f2;
		font: inherit;
	}
	.pill.active {
		background: #eef3f2;
		color: #050707;
	}
	.feed {
		width: 100%;
		max-width: 760px;
		margin: 0 auto;
		box-sizing: border-box;
		padding: 8px 40px;
		background: #080c0d;
		border-radius: 20px;
	}
	.story {
		padding: 26px 0;
		border-bottom: 1px solid rgba(238, 243, 242, 0.15);
	}
	.story h2 {
		margin: 8px 0;
		font-weight: 300;
		font-size: 22px;
		line-height: 1.15;
	}
	.story.lead h2 {
		font-size: 42px;
	}
	@media (max-width: 760px) {
		.shell {
			min-height: 1300px;
		}
		.wrap {
			padding: 20px;
		}
		.hero {
			height: 300px;
		}
		.hero-title {
			font-size: 40px;
		}
		.feed {
			padding: 8px 16px;
		}
		.story.lead h2 {
			font-size: 30px;
		}
	}
</style>
