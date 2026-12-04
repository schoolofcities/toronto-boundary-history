<!-- the timeline rail: every year on a true time scale, so the long pauses show. Vertical beside the story,
     horizontal along the bottom of the map on narrow screens -->
<script>
	import { scaleLinear } from 'd3';
	import { THROUGH, yearLabel } from '$lib/years.js';
	import { AREAS } from '$lib/atlas.js';
	import { CITY_ICON, HOME_ICON } from '$lib/city-icon.js';

	let { years, year, dataOn, horizontal = false } = $props();

	let w = $state(0);
	let h = $state(0);

	// show the current year, plus the first and last year of each burst, where they do not crowd the current one
	const KEEP = [1834, 1883, 1893, 1903, 1914, 1920, 1954, 1967, 1974, 1998];

	const sc = $derived(scaleLinear().domain([1834, 1998]).range(horizontal ? [34, w - 58] : [h * 0.12, h * 0.86]));
	const at = $derived((y) => (horizontal ? [sc(y), h / 2] : [w - 26, sc(y)]));

	const icons = $derived([
		{
			key: 'home',
			d: HOME_ICON,
			title: 'Home',
			pos: horizontal ? [12, h / 2] : [w - 26, sc(1834) - 30],
			on: !year,
			go: () => scrollTo({ top: 0, behavior: 'smooth' })
		},
		{
			key: 'map',
			d: CITY_ICON,
			title: 'Interactive map',
			pos: horizontal ? [w - 37, h / 2] : [w - 26, sc(1998) + 30],
			on: false,
			go: () => document.querySelector('#explore').scrollIntoView({ behavior: 'smooth' })
		},
		{
			key: 'data',
			d: 'M-6 -5 H6 V5 H-6 Z M-6 -1.6 H6 M-6 1.7 H6 M-2 -5 V5',
			title: 'About this project',
			pos: horizontal ? [w - 12, h / 2] : [w - 26, sc(1998) + 62],
			on: dataOn,
			go: () => document.querySelector('.methods').scrollIntoView({ behavior: 'smooth' })
		}
	]);

	// a step covering a run of years still gets a dot for each year something joined; they all light up together
	const ticks = $derived(years.flatMap((step) => {
		const inside = THROUGH[step] ? AREAS.map((a) => a.city_year).filter((y) => y > step && y <= THROUGH[step] && !years.includes(y)) : [];
		return [step, ...new Set(inside)].map((y) => ({ y, step }));
	}));
	const last = $derived(THROUGH[year] || year); // the last year the current step reaches

	const jump = (step) => document.querySelector(`.step[data-year="${step}"]`).scrollIntoView({ behavior: 'smooth', block: 'center' });

	// year labels: both ends of the current step, and the others where they do not crowd those
	const labels = $derived(ticks.filter(({ y, step }) => {
		if (step === year || y === last) return y === year || y === last;
		return KEEP.includes(y) && Math.abs(sc(y) - sc(year || 1834)) > 16 && Math.abs(sc(y) - sc(last || 1834)) > 16;
	}));
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
{#snippet drawing()}
	{#if w && h}
		<line class="axis" x1={at(1834)[0]} y1={at(1834)[1]} x2={at(1998)[0]} y2={at(1998)[1]} />
		<line class="done" x1={at(1834)[0]} y1={at(1834)[1]} x2={at(last || 1834)[0]} y2={at(last || 1834)[1]} />
		{#each ticks as { y, step } (y)}
			<circle
				class="tick"
				class:now={step === year || y === last}
				class:past={step < year}
				cx={at(y)[0]}
				cy={at(y)[1]}
				r={step !== year ? (horizontal ? 3 : 3.6) : THROUGH[step] ? (horizontal ? 3.6 : 4.6) : horizontal ? 5 : 6}
				onclick={() => jump(step)}
			>
				<title>{yearLabel(step)}</title>
			</circle>
		{/each}
		{#each icons as icon (icon.key)}
			<g class="icon {icon.key}" class:now={icon.on} transform="translate({icon.pos[0]},{icon.pos[1]})" onclick={icon.go}>
				<circle class="hit" r="15" />
				<path d={icon.d} transform="scale(1.4)" vector-effect="non-scaling-stroke" />
				<title>{icon.title}</title>
			</g>
		{/each}
		{#if !horizontal}
			{#each labels as { y, step } (y)}
				<text class="yl" class:now={step === year || y === last} x={w - 38} y={at(y)[1] + 4} text-anchor="end" onclick={() => jump(step)}>{y}</text>
			{/each}
		{/if}
	{/if}
{/snippet}

{#if horizontal}
	<div class="mrail" aria-hidden="true" bind:clientWidth={w} bind:clientHeight={h}>
		<svg viewBox="0 0 {w} {h}">{@render drawing()}</svg>
	</div>
{:else}
	<nav class="rail" aria-label="Years" bind:clientWidth={w} bind:clientHeight={h}>
		<svg viewBox="0 0 {w} {h}">{@render drawing()}</svg>
	</nav>
{/if}
