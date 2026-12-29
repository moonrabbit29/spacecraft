import { error } from '@sveltejs/kit';
import { checkPage } from '../../../content/index.js';

export function load({ params }) {
	const page = checkPage(params.slug);
	if (!page) error(404, 'We could not find that chart check');
	return page;
}
