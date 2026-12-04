<script>
	import { onMount, flushSync } from 'svelte';
	import { AREAS } from '$lib/atlas.js';
	import { legendFor, yearLabel } from '$lib/years.js';
	import { createMap } from '$lib/mapController.js';
	import { NORTH_ROTATION } from '$lib/north.js';
	import northArrow from '$lib/assets/img/north-arrow-1967-map.svg';
	import Legend from './Legend.svelte';
	import Rail from './Rail.svelte';

	let { years, year, dataOn } = $props();

	let col, map, cam, labels, scalebar;
	let controller;
	let mapState = $state.raw(null);

	// no legend on the title screen (its two labels say what the blue and the red are) or in 1998 (the whole city is one blue)
	const legend = $derived(mapState && !mapState.intro && mapState.Y < 1998 ? legendFor(mapState) : []);

	const description = $derived.by(() => {
		if (!mapState) return "Map of the City of Toronto's limits";
		if (mapState.intro) return 'Map of the City of Toronto today, with its original 1834 limits outlined in red along the harbour.';
		const joined = AREAS.filter(mapState.new).map((g) => g.name);
		return `Map of the City of Toronto in ${yearLabel(mapState.Y)}` +
			(joined.length ? `, with ${joined.slice(0, 6).join(', ')}${joined.length > 6 ? ', and others' : ''} newly joined.` : '.');
	});

	export function go(Y, instant = false) {
		controller?.go(Y, instant);
	}

	export function size() {
		controller?.size();
	}

	onMount(() => {
		controller = createMap({ col, map, cam, labels, scalebar }, (s) => flushSync(() => (mapState = s)));
		controller.size(false);
		return () => controller.destroy();
	});
</script>

<div class="mapcol" bind:this={col}>
	<svg id="map" role="img" aria-label={description} bind:this={map}><g bind:this={cam}></g></svg>
	<svg id="labels" aria-hidden="true" bind:this={labels}></svg>
	<Legend items={legend} />
	<div class="mapdeco" aria-hidden="true">
		<img class="north" src={northArrow} alt="" style="transform: rotate({NORTH_ROTATION}deg)">
		<svg id="scalebar" width="190" height="34" bind:this={scalebar}></svg>
	</div>
	<Rail {years} {year} {dataOn} horizontal />
</div>
