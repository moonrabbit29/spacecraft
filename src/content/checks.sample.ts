// Made-up chart checks for the sample content. Never publish them as real.
import type { Check } from '../lib/design/types.js';

const checks: Check[] = [
	{
		slug: 'bitcoin',
		coin: 'BTC',
		date: '2026-01-31',
		image: '/stories/btc-range.webp',
		title: 'Sample: Bitcoin sits between two levels',
		summary: 'A made-up chart check that shows how the page works.',
		unit: '$',
		dec: 0,
		close: 70420,
		average50: 69100,
		average200: 66800,
		above: 73200,
		below: 67500,
		high: 81000,
		low: 52000,
		trend: 18,
		where: 'This sample price is above both averages, in the upper half of its range for the year.',
		levels: 'Both sample levels are about 4% away.',
		strength: 'In this sample, the price has moved sideways.',
		mood: { score: 0.1, headlines: 40 }
	},
	{
		slug: 'ethereum',
		coin: 'ETH',
		date: '2026-01-31',
		image: '/stories/eth-fees.webp',
		title: 'Sample: Ethereum is in a rising trend',
		summary: 'A made-up chart check that shows how the page works.',
		unit: '$',
		dec: 0,
		close: 3286,
		average50: 3120,
		average200: 2950,
		above: 3410,
		below: 3150,
		high: 3900,
		low: 2100,
		trend: 29,
		where: 'This sample price is above both averages, in the upper half of its range for the year.',
		levels: 'Both sample levels are about 4% away.',
		strength: 'In this sample, the peaks and dips have been getting higher.'
	},
	{
		slug: 'solana',
		coin: 'SOL',
		date: '2026-01-31',
		image: '/stories/sol-unlock.webp',
		title: 'Sample: Solana is below its averages',
		summary: 'A made-up chart check that shows how the page works.',
		unit: '$',
		dec: 1,
		close: 147.2,
		average50: 158,
		average200: 171,
		above: 155,
		below: 139,
		high: 240,
		low: 118,
		trend: 27,
		where: 'This sample price is below both averages, in the lower part of its range for the year.',
		levels: 'Both sample levels are about 5% away.',
		strength: 'In this sample, the peaks and dips have been getting lower.'
	}
];

export default checks;
