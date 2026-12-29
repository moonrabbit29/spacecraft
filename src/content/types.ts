import type { Chart, Coin, Guide, Labels, Opinion } from '../lib/design/types.js';

export type Content = {
	labels: Labels;
	coins: Coin[];
	/** six symbols on the market surface: three rising, then three falling */
	sheet: string[];
	/** the rows of the market table */
	board: string[];
	topics: string[];
	opinions: Opinion[];
	/** the opinion shown with a chart */
	featured: { symbol: string; confidence: string; note: string };
	/** slugs of the stories in reading order; a story left out comes first, newest on top */
	order: string[];
	guides: Guide[];
	charts: Record<string, Chart>;
	/** slugs of the five top stories, of "More to read", and the editor's pick */
	top: string[];
	more: string[];
	pick: { slug: string; alt: string };
};
