<script>
	import { ledger } from '$lib/ledger.js';

	let { year } = $props();
	const table = $derived(ledger(year));
</script>

<table class="ledger" class:plain={table.plain}>
	<thead>
		{#if table.top}
			<tr class="total">
				<td colspan="2">{table.top.label}</td>
				<td class="km">{table.top.value}</td>
			</tr>
		{:else if table.head}
			<tr>
				{#each table.head as h}<th>{h}</th>{/each}
				<th class="r">{table.last ?? 'Land, km²'}</th>
			</tr>
		{/if}
	</thead>
	<tbody>
		{#each table.rows as row}
			<tr class={row.tone} class:red={row.red}>
				{#if !table.plain}<td class="no">{#if row.badge}<span class:merged={row.merged}>{row.badge}</span>{/if}</td>{/if}
				<td class="nm">{row.name}</td>
				<td class={row.midClass}>{row.mid ?? ''}</td>
				<td class="km">{row.km}</td>
			</tr>
		{/each}
	</tbody>
	<tfoot>
		{#each table.foot as f}
			<tr>
				<td></td>
				<td colspan="2">{f.label}</td>
				<td class="km">{f.value}</td>
			</tr>
		{/each}
	</tfoot>
</table>
