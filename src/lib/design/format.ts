import type { StoryCard } from './types.js';

export const UP = '#BFF3EA';
export const DOWN = '#FF9A78';

export const ink = (change: number) => (change >= 0 ? UP : DOWN);
export const percent = (change: number) =>
	(change > 0 ? '+' : '−') + Math.abs(change).toFixed(2) + '%';

const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const long = new Intl.DateTimeFormat('en-GB', {
	day: 'numeric',
	month: 'short',
	year: 'numeric',
	timeZone: 'UTC'
});
export const shortDate = (day: string) => short.format(new Date(day));
export const longDate = (day: string) => long.format(new Date(day));

export const meta = (story: Pick<StoryCard, 'topic' | 'date'>) =>
	`${story.topic}, ${shortDate(story.date)}`;

/** turns "$21.4B" or "−0.35" into a number, so a row knows if it went up or down */
export function worth(text: string) {
	const scale = text.match(/\d([KMBT])\b/)?.[1];
	const value = parseFloat(text.replace('−', '-').replace(/[^0-9.-]/g, ''));
	return value * (scale ? { K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[scale]! : 1);
}

/** tonight's moon: its name, and the outline of the lit part */
export function moon(now: Date) {
	const turn = (((now.getTime() / 86400000 - 10962.7597) / 29.530588853) % 1) + 1;
	const f = turn % 1;
	const lit = Math.round((1 - Math.cos(f * 2 * Math.PI)) * 50);
	const grows = f < 0.5;
	let name = (grows ? 'Waxing' : 'Waning') + (lit > 50 ? ' gibbous' : ' crescent');
	if (lit > 97) name = 'Full moon';
	else if (lit < 3) name = 'New moon';
	else if (Math.abs(lit - 50) < 5) name = grows ? 'First quarter' : 'Last quarter';
	const k = Math.cos(f * 2 * Math.PI) * 9;
	const path = `M10 1A9 9 0 0 ${grows ? 1 : 0} 10 19A${Math.abs(k).toFixed(2)} 9 0 0 ${k > 0 === grows ? 0 : 1} 10 1Z`;
	return { name, path };
}
