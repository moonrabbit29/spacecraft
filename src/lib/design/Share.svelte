<script lang="ts">
	import TelegramIcon from './TelegramIcon.svelte';

	let { url, title }: { url: string; title: string } = $props();

	let box: HTMLElement;
	let button: HTMLButtonElement;
	let open = $state(false);
	/** opens above the button when there is no room below */
	let up = $state(false);
	let copied: 'no' | 'yes' | 'failed' = $state('no');
	let wait: ReturnType<typeof setTimeout> | undefined;

	const query = $derived(`url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`);
	const label = $derived({ no: 'Copy link', yes: 'Copied', failed: 'Could not copy' }[copied]);

	function toggle() {
		const r = button.getBoundingClientRect();
		if (!open) up = r.bottom + 160 > window.innerHeight && r.top > 240;
		open = !open;
	}

	async function copy() {
		try {
			await navigator.clipboard.writeText(url);
			copied = 'yes';
		} catch {
			copied = 'failed';
		}
		clearTimeout(wait);
		wait = setTimeout(() => {
			copied = 'no';
			open = false;
		}, 1200);
	}

	function escape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		open = false;
		button.focus();
	}

	$effect(() => () => clearTimeout(wait));
</script>

<svelte:document
	onpointerdown={(event) => {
		if (open && !box.contains(event.target as Node)) open = false;
	}}
/>
<svelte:window onkeydown={escape} />

{#snippet icon(path: string)}
	<svg
		viewBox="0 0 20 20"
		width="18"
		height="18"
		fill="none"
		stroke="currentColor"
		stroke-width="1.6"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"><path d={path} /></svg
	>
{/snippet}

<div bind:this={box} class="share">
	<button
		bind:this={button}
		class="sh"
		aria-expanded={open}
		aria-controls="share-list"
		onclick={toggle}
		>{@render icon(
			'M10 12.5V3M6.5 6.2L10 2.7l3.5 3.5M4 10v5.5A1.5 1.5 0 0 0 5.5 17h9a1.5 1.5 0 0 0 1.5-1.5V10'
		)}Share</button
	>
	<div
		id="share-list"
		class="shl"
		role="group"
		aria-label="Share this story"
		data-on={open}
		data-up={up}
	>
		<a
			href="https://t.me/share/url?{query}"
			target="_blank"
			rel="noopener"
			onclick={() => (open = false)}><TelegramIcon />Telegram</a
		><a
			href="https://x.com/intent/post?{query}"
			target="_blank"
			rel="noopener"
			onclick={() => (open = false)}>{@render icon('M4 4l12 12M16 4L4 16')}X</a
		><button onclick={copy}
			>{@render icon(
				'M8.5 11.5a3 3 0 0 0 4.3 0l2.6-2.6a3 3 0 0 0-4.3-4.3l-1 1M11.5 8.5a3 3 0 0 0-4.3 0l-2.6 2.6a3 3 0 0 0 4.3 4.3l1-1'
			)}<span aria-live="polite">{label}</span></button
		>
	</div>
</div>
