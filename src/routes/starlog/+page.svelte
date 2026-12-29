<script lang="ts">
	import SiteMenu from '$lib/ui/SiteMenu.svelte';
	import StarSky from '$lib/ui/StarSky.svelte';
	import BlackHole from '$lib/ui/BlackHole.svelte';
</script>

<svelte:head>
	<title>StarLog — Spacecraft</title>
</svelte:head>

<div class="shell">
	<StarSky>
		<div class="starlog-hole" aria-hidden="true">
			<BlackHole />
		</div>
	</StarSky>
	<div class="wrap">
		<SiteMenu brand />

		<div class="hero-row">
			<div class="hero-copy">
				<h1 class="hero-title">Every signal, straight to your Telegram.</h1>
				<div style="color:#A3B0AD">Entry, target, stop and the reason, in one message.</div>
				<div style="font-size:28px">$29 a month</div>
				<a
					href="https://t.me/"
					target="_blank"
					rel="noopener"
					style="align-self:flex-start;padding:14px 26px;border-radius:27px;background:#EEF3F2;color:#050707;font-weight:500;text-decoration:none"
					>Subscribe on Telegram</a
				>
			</div>
			<div class="signal-card">
				<div style="text-align:center">Spacecraft Signals</div>
				<div style="padding:14px;border-radius:14px;background:#142021;color:#EEF3F2">
					SOL long<br />Entry 182 · Target 196 · Stop 175
				</div>
				<div style="padding:14px;border-radius:14px;background:#142021;color:#EEF3F2">
					Why: network activity is rising.
				</div>
				<div style="padding:14px;border-radius:14px;background:#142021;color:#BFF3EA">
					Example update: target reached
				</div>
			</div>
		</div>

		<div>
			<div style="font-size:28px">What a signal looks like</div>
			<svg viewBox="0 0 600 300" role="img" aria-label="Sample SOL candles with target, entry and stop" style="width:100%;height:auto"><rect y="40" width="600" height="140" fill="#BFF3EA" opacity=".06"></rect><rect y="180" width="600" height="70" fill="#FF7A4D" opacity=".09"></rect><path d="M0 40H600" stroke="#BFF3EA" stroke-dasharray="4 5"></path><text x="4" y="34" fill="#BFF3EA" font-size="14">Target 196.00</text><path d="M0 180H600" stroke="#EEF3F2" stroke-dasharray="4 5"></path><text x="4" y="174" fill="#EEF3F2" font-size="14">Entry 182.00</text><path d="M0 250H600" stroke="#FF7A4D" stroke-dasharray="4 5"></path><text x="4" y="244" fill="#FF7A4D" font-size="14">Stop 175.00</text><path d="M37 165.99999999999994V211.9999999999999" stroke="#BFF3EA"></path><rect x="28" y="180" width="18" height="20" fill="#BFF3EA"></rect><path d="M74 165.99999999999994V201.9999999999999" stroke="#FF7A4D"></path><rect x="65" y="180" width="18" height="10" fill="#FF7A4D"></rect><path d="M111 175.99999999999994V221.9999999999999" stroke="#FF7A4D"></path><rect x="102" y="190" width="18" height="20" fill="#FF7A4D"></rect><path d="M148 175.99999999999994V221.9999999999999" stroke="#BFF3EA"></path><rect x="139" y="190" width="18" height="20" fill="#BFF3EA"></rect><path d="M185 145.99999999999994V201.9999999999999" stroke="#BFF3EA"></path><rect x="176" y="160" width="18" height="30" fill="#BFF3EA"></rect><path d="M222 145.99999999999994V181.9999999999999" stroke="#FF7A4D"></path><rect x="213" y="160" width="18" height="10" fill="#FF7A4D"></rect><path d="M259 155.99999999999994V191.9999999999999" stroke="#FF7A4D"></path><rect x="250" y="170" width="18" height="10" fill="#FF7A4D"></rect><path d="M296 135.99999999999994V191.9999999999999" stroke="#BFF3EA"></path><rect x="287" y="150" width="18" height="30" fill="#BFF3EA"></rect><path d="M333 115.99999999999994V161.9999999999999" stroke="#BFF3EA"></path><rect x="324" y="130" width="18" height="20" fill="#BFF3EA"></rect><path d="M370 115.99999999999994V151.9999999999999" stroke="#FF7A4D"></path><rect x="361" y="130" width="18" height="10" fill="#FF7A4D"></rect><path d="M407 125.99999999999994V171.9999999999999" stroke="#FF7A4D"></path><rect x="398" y="140" width="18" height="20" fill="#FF7A4D"></rect><path d="M444 115.99999999999994V171.9999999999999" stroke="#BFF3EA"></path><rect x="435" y="130" width="18" height="30" fill="#BFF3EA"></rect><path d="M481 85.99999999999994V141.9999999999999" stroke="#BFF3EA"></path><rect x="472" y="100" width="18" height="30" fill="#BFF3EA"></rect><path d="M518 85.99999999999994V121.99999999999989" stroke="#FF7A4D"></path><rect x="509" y="100" width="18" height="10" fill="#FF7A4D"></rect><path d="M555 95.99999999999994V125.99999999999994" stroke="#FF7A4D"></path><rect x="546" y="110" width="18" height="4" fill="#FF7A4D"></rect><circle cx="333" cy="90" r="9" fill="#FF7A4D"></circle><text x="347" y="86" fill="#EEF3F2" font-size="14">News</text></svg>
		</div>

		<div>
			<div style="font-size:28px">Track record</div>
			<div class="track-row">
				<div style="flex:1">BTC long</div>
				<div style="color:#BFF3EA">+3.3%</div>
			</div>
			<div class="track-row">
				<div style="flex:1">ETH short</div>
				<div style="color:#BFF3EA">+2.6%</div>
			</div>
			<div class="track-row">
				<div style="flex:1">AVAX long</div>
				<div style="color:#FF7A4D">−5.0%</div>
			</div>
		</div>

		<div>
			<details class="faq">
				<summary>Is this financial advice?</summary>
				<p style="color:#A3B0AD">No. Signals can be wrong, and you can lose money.</p>
			</details>
			<details class="faq">
				<summary>Where do signals arrive?</summary>
				<p style="color:#A3B0AD">In a private Telegram channel.</p>
			</details>
		</div>

		<a
			href="https://t.me/"
			target="_blank"
			rel="noopener"
			style="align-self:flex-start;padding:14px 26px;border-radius:27px;background:#EEF3F2;color:#050707;font-weight:500;text-decoration:none"
			>Subscribe on Telegram</a
		>
		<div style="font-size:13px;color:#A3B0AD">Sample data.</div>
	</div>
</div>

<style>
	.shell {
		position: relative;
		overflow: hidden;
		min-height: 1100px;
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
	.hero-row {
		display: flex;
		flex-wrap: wrap;
		gap: 40px;
		align-items: center;
	}
	.hero-copy {
		flex: 1;
		min-width: 280px;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.hero-title {
		margin: 0;
		font-weight: 300;
		font-size: 72px;
		line-height: 1.02;
	}
	.signal-card {
		width: 320px;
		box-sizing: border-box;
		padding: 16px;
		border-radius: 36px;
		border: 1px solid #3a4645;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.track-row {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
		padding: 14px 0;
		border-bottom: 1px solid rgba(238, 243, 242, 0.15);
	}
	.faq {
		padding: 14px 0;
		border-bottom: 1px solid rgba(238, 243, 242, 0.15);
	}
	@media (max-width: 760px) {
		.shell {
			min-height: 1300px;
		}
		.wrap {
			padding: 20px;
		}
		.hero-title {
			font-size: 42px;
		}
		.signal-card {
			width: 100%;
		}
	}
</style>
