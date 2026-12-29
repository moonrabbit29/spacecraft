import type { Chart } from './types.js';

type Size = {
	width: number;
	/** the plot runs from top to bottom, in the units of the drawing */
	top: number;
	bottom: number;
	/** space on both sides of a candle, at most */
	gap: number;
	/** prices that must fit on the chart as well */
	include?: number[];
};

/** the last n daily closes as candles: each one opens where the day before closed */
export function candles(chart: Chart, n: number, size: Size) {
	const closes = chart.close.slice(-n - 1);
	const days = chart.days.slice(-n);
	const all = [...closes, ...(size.include ?? [])];
	let low = Math.min(...all);
	let high = Math.max(...all);
	if (size.include) {
		const room = (high - low) * 0.06;
		low -= room;
		high += room;
	}
	const y = (price: number) =>
		size.bottom - ((price - low) / (high - low)) * (size.bottom - size.top);
	const width = size.width / n;
	const gap = Math.min(size.gap, width * 0.2);
	const bar = (width - 2 * gap).toFixed(1);
	let up = '';
	let down = '';
	for (let i = 0; i < n; i++) {
		const [open, close] = [closes[i], closes[i + 1]];
		const top = y(Math.max(open, close)).toFixed(1);
		const height = Math.max(1.8, Math.abs(y(open) - y(close))).toFixed(1);
		const shape = `M${(i * width + gap).toFixed(1)} ${top}h${bar}v${height}h-${bar}z`;
		if (close >= open) up += shape;
		else down += shape;
	}
	return { up, down, days, closes, y, width, n, change: (closes[n] / closes[0] - 1) * 100 };
}
