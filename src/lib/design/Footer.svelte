<script lang="ts">
	import { resolve } from '$app/paths';
	import Logo from './Logo.svelte';

	let {
		air = $bindable(),
		still = $bindable()
	}: {
		/** where the aurora is drawn */
		air?: HTMLElement;
		still?: HTMLCanvasElement;
	} = $props();

	const year = new Date().getFullYear();
</script>

{#snippet title(text: string)}
	<h2 style="margin: 0 0 8px; font-size: var(--t5); font-weight: 500">{text}</h2>
{/snippet}

<footer
	bind:this={air}
	style="position: relative; box-sizing: border-box; padding: 400px var(--p) 34px"
>
	<canvas
		bind:this={still}
		aria-hidden="true"
		style="position: absolute; inset: 0; width: 100%; height: 100%; display: none"
	></canvas>
	<div
		class="ft"
		style="position: relative; display: grid; grid-template-columns: minmax(0, 1.9fr) repeat(4, minmax(0, 1fr)); gap: 40px 32px"
	>
		<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px">
			<a href={resolve('/#top')} aria-label="Spacecraft, back to the top" class="logo"><Logo /></a>
			<p style="margin: 0; max-width: 19em; font-size: var(--t5); line-height: 1.5; color: #A3B0AD">
				Market news in plain words, and opinions that say how sure they are.
			</p>
		</div>
		<nav aria-label="News">
			{@render title('News')}
			<a class="fl" href={resolve('/#latest')}>Latest</a>
			<a class="fl" href={resolve('/#picks')}>Editor's pick</a>
			<a class="fl" href={resolve('/#picks')}>More to read</a>
		</nav>
		<nav aria-label="Trading">
			{@render title('Trading')}
			<a class="fl" href={resolve('/#signals')}>Opinions</a>
			<a class="fl" href={resolve('/#markets')}>Markets</a>
		</nav>
		<nav aria-label="Learn">
			{@render title('Learn')}
			<a class="fl" href={resolve('/#guides')}>Read a candle</a>
			<a class="fl" href={resolve('/#guides')}>Guides</a>
		</nav>
		<nav aria-label="Follow">
			{@render title('Follow')}
			<a class="fl" href={resolve('/#telegram')}>Telegram</a>
			<a class="fl" href="https://www.instagram.com/arfianaarya" target="_blank" rel="noopener"
				>Instagram ↗</a
			>
		</nav>
	</div>
	<p
		style="position: relative; margin: 44px 0 0; max-width: 60em; font-size: var(--t6); color: #A3B0AD"
	>
		Spacecraft shares information, not financial advice. Crypto is volatile. Only trade what you can
		afford to lose.
	</p>
	<!-- the three legal pages do not exist yet -->
	<div
		id="legal"
		style="position: relative; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 32px; margin-top: 26px; padding-top: 16px; border-top: 1px solid rgba(238, 243, 242, .14); font-size: var(--t6); color: #A3B0AD"
	>
		<p style="margin: 0; padding: 9px 0">© {year} Spacecraft. All rights reserved.</p>
		<nav aria-label="Legal" style="display: flex; flex-wrap: wrap; gap: 0 28px">
			<a class="fl lg9" href="#legal">Terms of Service</a>
			<a class="fl lg9" href="#legal">Privacy Policy</a>
			<a class="fl lg9" href="#legal">Code of Conduct</a>
		</nav>
	</div>
</footer>
