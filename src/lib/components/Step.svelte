<script>
	import Ledger from './Ledger.svelte';
	import { THROUGH, yearLabel } from '$lib/years.js';

	let { year, text, active } = $props();
</script>

<div class="step" class:active data-year={year}>
	<p class="year" class:range={THROUGH[year]}>{yearLabel(year)}</p>
	<Ledger {year} />
	{#each text as paragraph}
		<p>{@html paragraph}</p>
	{/each}
</div>
