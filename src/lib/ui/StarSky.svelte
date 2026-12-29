<script lang="ts">
	import type { Snippet } from 'svelte';
	let { children }: { children?: Snippet } = $props();
</script>

<div class="sky" aria-hidden="true">
	<i class="s1"></i>
	<i class="s2"></i>
	<i class="s3"></i>
	{@render children?.()}
</div>

<style>
	.sky,
	.sky i {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.s1 {
		background-image:
			radial-gradient(1px 1px at 165px 77px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 202px 24px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 37px 274px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 48px 187px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 298px 29px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 259px 109px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 19px 44px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 222px 214px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 35px 123px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 46px 282px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 217px 30px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 289px 63px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 114px 298px, #8fa5a2, transparent),
			radial-gradient(1px 1px at 31px 295px, #8fa5a2, transparent);
		background-size: 320px 320px;
		animation: s1 90s linear infinite;
	}
	@keyframes s1 {
		to {
			background-position: -320px 320px;
		}
	}
	.s2 {
		background-image:
			radial-gradient(1.5px 1.5px at 299px 203px, #eef3f2, transparent),
			radial-gradient(1.5px 1.5px at 25px 113px, #eef3f2, transparent),
			radial-gradient(1.5px 1.5px at 23px 285px, #eef3f2, transparent),
			radial-gradient(1.5px 1.5px at 439px 68px, #eef3f2, transparent),
			radial-gradient(1.5px 1.5px at 148px 214px, #eef3f2, transparent),
			radial-gradient(1.5px 1.5px at 73px 276px, #eef3f2, transparent),
			radial-gradient(1.5px 1.5px at 60px 292px, #eef3f2, transparent),
			radial-gradient(1.5px 1.5px at 157px 286px, #eef3f2, transparent);
		background-size: 480px 480px;
		animation: s2 60s linear infinite;
	}
	@keyframes s2 {
		to {
			background-position: -480px 480px;
		}
	}
	.s3 {
		background-image:
			radial-gradient(2.2px 2.2px at 185px 105px, #bff3ea, transparent),
			radial-gradient(2.2px 2.2px at 595px 584px, #bff3ea, transparent),
			radial-gradient(2.2px 2.2px at 192px 381px, #bff3ea, transparent),
			radial-gradient(2.2px 2.2px at 99px 560px, #bff3ea, transparent);
		background-size: 640px 640px;
		animation: s3 40s linear infinite;
	}
	@keyframes s3 {
		to {
			background-position: -640px 640px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sky i {
			animation: none !important;
		}
	}
</style>
