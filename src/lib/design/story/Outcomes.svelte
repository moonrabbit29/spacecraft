<script lang="ts">
	import { storyContext } from './context.js';

	const page = $derived(storyContext()());
</script>

<table class="tb scen">
	<thead
		><tr
			><th scope="col" style="width: 42%">If this happens</th><th scope="col">It could mean</th></tr
		></thead
	>
	<tbody
		>{#each page.story.outcomes as q (q.when)}<tr
				><th scope="row" style="font-weight: 500">{q.when}</th><td>{q.then}</td></tr
			>{/each}</tbody
	>
</table>
