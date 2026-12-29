<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { Navbar } from './engine/navbar.js';
	import { moon } from './format.js';
	import Logo from './Logo.svelte';
	import TelegramIcon from './TelegramIcon.svelte';

	let {
		navbar = $bindable(),
		current = '',
		onhome,
		onsection
	}: {
		navbar?: Navbar;
		/** the section you are in, on the front page */
		current?: string;
		onhome: (event: MouseEvent) => void;
		onsection?: (section: string) => void;
	} = $props();

	let bar: HTMLElement;
	let line: HTMLCanvasElement;
	let brand: HTMLElement;
	let menu: HTMLButtonElement;

	const now = new Date();
	const tonight = moon(now);
	const today = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(now);
	const sections = [
		{ id: 'latest', name: 'Latest' },
		{ id: 'signals', name: 'Opinions' },
		{ id: 'markets', name: 'Markets' },
		{ id: 'picks', name: 'Picks' },
		{ id: 'guides', name: 'Guides' }
	];

	onMount(() => {
		const made = new Navbar({ bar, line, brand, menu });
		navbar = made;
		return () => made.destroy();
	});

	function pick(section: string) {
		navbar?.fold(false);
		onsection?.(section);
	}
</script>

<header bind:this={bar} class="bar">
	<div class="glass" aria-hidden="true"></div>
	<canvas bind:this={line} class="line" aria-hidden="true"></canvas>
	<a
		bind:this={brand}
		href={resolve('/')}
		onclick={onhome}
		class="logo"
		aria-label="Spacecraft, front page"
		style="justify-self: start"><Logo /></a
	>
	<button
		bind:this={menu}
		class="mn"
		onclick={() => navbar?.toggle()}
		aria-expanded="false"
		aria-controls="links"
		aria-label="Menu"><i></i><i></i></button
	>
	<nav id="links" class="links" aria-label="Sections">
		{#each sections as { id, name } (id)}
			<a
				class="nav"
				href={resolve(`/#${id}`)}
				aria-current={current === id}
				onclick={() => pick(id)}>{name}</a
			>
		{/each}
	</nav>
	<div class="end">
		<p
			class="date"
			title="{tonight.name} tonight"
			style="margin: 0; display: flex; align-items: center; gap: 7px; font-size: var(--t6); color: rgba(238,243,242,.82); white-space: nowrap"
		>
			<svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"
				><circle cx="10" cy="10" r="9" fill="#25302F" /><path
					d={tonight.path}
					fill="#EEF3F2"
				/></svg
			><span>{today}</span>
		</p>
		<a class="go" href={resolve('/#telegram')} onclick={() => pick('telegram')}
			><TelegramIcon /><span>Join<span class="lg">&nbsp;on Telegram</span></span></a
		>
	</div>
</header>
