import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import devtoolsJson from 'vite-plugin-devtools-json';
import { sveltekit } from '@sveltejs/kit/vite';
import { heading_slug, mdsvex } from 'mdsvex';
import { defineConfig } from 'vite';

// the list beside a story jumps to these headings
const ids: Record<string, string> = {
	'What happened': 'happened',
	'By the numbers': 'numbers',
	'Why it matters': 'matters',
	'What could happen next': 'next',
	Questions: 'questions'
};

export default defineConfig({
	plugins: [
		mdsvex({
			extensions: ['.mdx'],
			heading_ids: { slug: (text) => ids[text] ?? heading_slug(text) }
		}),

		sveltekit({
			// Consult https://svelte.dev/docs/kit/integrations
			// for more information about preprocessors
			preprocess: vitePreprocess(),
			adapter: adapter()
		}),
		devtoolsJson()
	]
});
