<script lang="ts">
	import { ink, worth } from '../format.js';
	import { storyContext } from './context.js';

	const page = $derived(storyContext()());
	const rows = $derived(
		page.story.figures.rows.map((row) => {
			const change = worth(row.now) - worth(row.before);
			return { ...row, ink: change ? ink(change) : '#EEF3F2' };
		})
	);
</script>

<table class="tb nums">
	<thead
		><tr
			><th scope="col">{page.labels.figures}</th
			>{#each page.story.figures.columns as column (column)}<th scope="col">{column}</th>{/each}</tr
		></thead
	>
	<tbody
		>{#each rows as row (row.label)}<tr
				><th scope="row">{row.label}</th><td style="font-weight: 500" style:color={row.ink}
					>{row.now}</td
				><td style="color: #A3B0AD">{row.before}</td></tr
			>{/each}</tbody
	>
</table>
