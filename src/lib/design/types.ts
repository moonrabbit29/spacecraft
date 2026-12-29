export type Labels = {
	/** says who or what wrote the stories */
	byline: string;
	/** what the source links do and do not cover */
	sources: string;
	prices: string;
	figures: string;
	chart: string;
	story: string;
	opinions: string;
	opinion: string;
	noOpinion: string;
	/** says what a chart check is not */
	check: string;
	message: string;
	messageTime: string;
};

export type Coin = {
	symbol: string;
	name: string;
	price: string;
	/** move in the last session, in percent */
	change: number;
	/** how wide it sits on the market surface */
	size: number;
	note: string;
};

export type Opinion = {
	symbol: string;
	verdict: string;
	price: string;
	target: string;
	wrongIf: string;
	status: string;
};

export type Chart = {
	unit: string;
	dec: number;
	/** how many days each of the three periods shows */
	spans: number[];
	days: string[];
	close: number[];
};

/** a public page that backs up a fact in a story */
export type Source = { name: string; about: string; url: string };

/** the top part of a story file; its text is the rest of the file */
export type Story = {
	/** the file name, and the address of the page */
	slug: string;
	topic: string;
	coin: string;
	/** YYYY-MM-DD */
	date: string;
	image: string;
	title: string;
	summary: string;
	brief: string[];
	figures: { columns: string[]; rows: { label: string; now: string; before: string }[] };
	outcomes: { when: string; then: string }[];
	sources?: Source[];
};

/** the part of a story that lists show, with today's move of its coin */
export type StoryCard = Pick<
	Story,
	'slug' | 'topic' | 'coin' | 'date' | 'image' | 'title' | 'summary'
> & { change: number };

/** what a price chart shows on one date, in plain words */
export type Check = {
	/** the address of the page */
	slug: string;
	coin: string;
	/** YYYY-MM-DD */
	date: string;
	image: string;
	title: string;
	summary: string;
	/** how to write its prices: the sign in front, and the decimals */
	unit: string;
	dec: number;
	close: number;
	average50: number;
	average200: number;
	/** the nearest prices where it has turned before */
	above: number;
	below: number;
	/** highest and lowest price of the past year */
	high: number;
	low: number;
	/** trend strength (ADX); above 25 is strong */
	trend: number;
	where: string;
	levels: string;
	strength: string;
	/** tone of the news, from -1 to +1 */
	mood?: { score: number; headlines: number };
	/** what a close past each price could mean, when the usual words do not fit */
	outcomes?: { above: string; below: string; average: string };
	note?: string;
};

/** the part of a chart check that lists show */
export type CheckCard = Pick<Check, 'slug' | 'coin' | 'date' | 'image' | 'title' | 'summary'> & {
	name: string;
	change: number;
};

export type Guide = {
	time: string;
	image: string;
	title: string;
	summary: string;
	why: string;
	next: string;
};
