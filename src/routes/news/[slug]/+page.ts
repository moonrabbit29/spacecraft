import { storyBody } from '../../../content/bodies.js';

export async function load({ data }) {
	return { ...data, Body: await storyBody(data.file) };
}
