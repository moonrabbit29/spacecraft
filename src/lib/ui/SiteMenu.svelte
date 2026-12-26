<script lang="ts">
	let {
		active = null,
		brand = false
	}: { active?: 'home' | 'journal' | null; brand?: boolean } = $props();
</script>

<nav class="site-nav" class:with-brand={brand} aria-label="Main">
	{#if brand}
		<div class="brand">Spacecraft</div>
	{/if}
	<a class="menu-link" class:active={active === 'home'} href="/">Home</a>
	<a class="menu-link join" href="/starlog">Join StarLog</a>
	<a class="menu-link" class:active={active === 'journal'} href="/journal">Cosmic Journal</a>
	<a class="menu-link" href="/tour">Tour</a>
</nav>

<style>
	.site-nav {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		justify-content: center;
		padding: 20px;
	}
	.site-nav.with-brand {
		gap: 12px;
		align-items: center;
		justify-content: flex-start;
		padding: 0;
	}
	.brand {
		font-size: 21px;
		font-weight: 500;
		margin-right: auto;
	}
	.menu-link {
		display: flex;
		align-items: center;
		min-height: 44px;
		padding: 0 16px;
		border-radius: 22px;
		border: 1px solid rgba(238, 243, 242, 0.2);
		text-decoration: none;
		color: #eef3f2;
	}
	.menu-link.active {
		background: #eef3f2;
		color: #050707;
	}
	.menu-link.join {
		padding: 0 18px;
		border: 0;
		border-radius: 22px;
		background: #ff7a4d;
		color: #0a0e0e;
		font-weight: 500;
		text-decoration: none;
		text-shadow: none;
	}
</style>
