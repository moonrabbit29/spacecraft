<script lang="ts">
	import { onMount } from 'svelte';
	import StarSky from '#lib/ui/StarSky.svelte';
	import BlackHole from '#lib/ui/BlackHole.svelte';
	import SiteMenu from '#lib/ui/SiteMenu.svelte';

	const SEEN_KEY = 'spacecraft:sigcard-seen';
	let settled = $state(false);

	onMount(() => {
		let seen = false;
		try {
			seen = localStorage.getItem(SEEN_KEY) === '1';
		} catch {
			seen = false;
		}
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (seen || reduce) settled = true;
	});

	function markSeen() {
		try {
			localStorage.setItem(SEEN_KEY, '1');
		} catch {
			/* storage unavailable */
		}
	}
</script>

<svelte:head>
	<title>Spacecraft crypto news and signals</title>
</svelte:head>

<div class="shell">
	<StarSky />

	<div class="home-hole" aria-hidden="true">
		<BlackHole />
	</div>

	<SiteMenu active="home" />

	<div class="content">
		<h1>A new step into what’s possible.</h1>
		<a class="journal-link" href="/journal">Explore daily journal</a>

		<aside
			class="sigcard"
			class:settled
			aria-label="Example StarLog signal"
			onanimationstart={markSeen}
		>
			<div class="kicker">Spacecraft Signals · example</div>
			<div class="pair">SOL long</div>
			<div>Entry 182 · Target 196<br />Stop 175</div>
			<a class="cta" href="/starlog">Get signals · $29/month</a>
		</aside>
	</div>
</div>

<style>
	.shell {
		position: relative;
		overflow: hidden;
		min-height: 900px;
		background: #050707;
		color: #eef3f2;
		font: 16px/1.45 Geist, Arial, sans-serif;
		display: flex;
		flex-direction: column;
	}
	.content {
		position: relative;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: center;
		gap: 24px;
		padding: 24px 20px 56px;
		text-align: center;
		text-shadow: 0 0 24px #000;
	}
	h1 {
		margin: 0;
		max-width: 800px;
		font-weight: 300;
		font-size: 80px;
		line-height: 1.05;
		letter-spacing: -0.04em;
	}
	.journal-link {
		display: flex;
		align-items: center;
		min-height: 44px;
		padding: 0 16px;
		border-radius: 22px;
		border: 1px solid rgba(238, 243, 242, 0.2);
		text-decoration: none;
		color: #eef3f2;
		background: #050707;
		text-shadow: none;
	}
	.sigcard {
		width: 280px;
		box-sizing: border-box;
		padding: 18px;
		border-radius: 18px;
		border: 1px solid rgba(238, 243, 242, 0.22);
		background: #0c1314;
		text-align: left;
		text-shadow: none;
		position: absolute;
		right: 24px;
		bottom: 24px;
		animation: arrive 0.8s cubic-bezier(0.2, 0.9, 0.3, 1) 2s backwards;
	}
	.sigcard.settled {
		animation: none;
	}
	.kicker {
		font-size: 14px;
		color: #a3b0ad;
	}
	.pair {
		margin: 8px 0;
		font-size: 20px;
		color: #bff3ea;
	}
	.cta {
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 44px;
		margin-top: 14px;
		border-radius: 22px;
		background: #ff7a4d;
		color: #0a0e0e;
		font-weight: 500;
		text-decoration: none;
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateX(40px);
		}
	}
	@media (max-width: 1150px) {
		.sigcard {
			position: static;
		}
	}
	@media (max-width: 760px) {
		.shell {
			min-height: 844px;
		}
		h1 {
			font-size: 42px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sigcard {
			animation: none;
		}
	}
</style>
