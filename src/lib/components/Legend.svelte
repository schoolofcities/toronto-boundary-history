<script>
	let { items } = $props();

	// items are [key, label]: 'limit' and 'pencil' are drawn as lines (see app.css), 'new' as a red-edged box, any other key is a fill colour
	const NEW = 'background:var(--new);border:2px solid var(--red)';
</script>

<div class="legend" aria-hidden="true">
	{#if items.length}
		<span class="h">Legend</span>
		{#each items as [key, label]}
			<span>
				{#if key === 'limit' || key === 'pencil'}
					<i class={key}></i>
				{:else}
					<i style={key === 'new' ? NEW : `background:${key}`}></i>
				{/if}{label}
			</span>
		{/each}
	{/if}
</div>
