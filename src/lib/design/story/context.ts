import { createContext } from 'svelte';
import type { Chart, Coin, Labels, Story } from '../types.js';

type Page = { labels: Labels; story: Story; coin: Coin; chart: Chart | null };

/** what the page gives the components used inside a story file */
export const [storyContext, setStoryContext] = createContext<() => Page>();
