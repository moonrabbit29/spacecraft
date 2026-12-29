import type { Component } from 'svelte';

const bodies = import.meta.glob<Component>(['./stories/*.mdx', './stories.local/*.mdx'], {
	import: 'default'
});

/** the text of one story as a component; only the story that is opened gets loaded */
export const storyBody = (file: string) => bodies[file]();
