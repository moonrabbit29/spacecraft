import { error } from '@sveltejs/kit';
import { storyPage } from '../../../content/index.js';

export function load({ params }) {
	const page = storyPage(params.slug);
	if (!page) error(404, 'We could not find that story');
	return page;
}
