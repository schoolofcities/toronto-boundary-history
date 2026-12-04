<script>
	import { onMount, tick } from 'svelte';
	import { STEPS } from '$lib/steps.js';
	import { narrow } from '$lib/scale.js';
	import Intro from '$lib/components/Intro.svelte';
	import Step from '$lib/components/Step.svelte';
	import Rail from '$lib/components/Rail.svelte';
	import MapColumn from '$lib/components/MapColumn.svelte';
	import Methods from '$lib/components/Methods.svelte';
	import Explore from '$lib/components/Explore.svelte';

	const YEARS = STEPS.map((s) => s.year);

	// for search results and the card shown when the page is shared, which want full addresses. Change SITE if the page moves
	const SITE = 'https://schoolofcities.github.io/toronto-boundary-history';
	const PAGE_URL = `${SITE}/`;
	const TITLE = 'How Toronto expanded, year by year';
	const DESCRIPTION = 'A year-by-year map of how the City of Toronto’s official limits grew, from 1834 to the amalgamation of 1998.';
	const CARD = `${SITE}/web-card.jpg`;
	const CARD_ALT = 'Map of Toronto coloured by the areas that were annexed and amalgamated into the city';
	const PUBLISHER = 'School of Cities';
	const JSON_LD = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Article',
		headline: TITLE,
		description: DESCRIPTION,
		url: PAGE_URL,
		image: CARD,
		datePublished: '2026-12',
		inLanguage: 'en-CA',
		author: { '@type': 'Person', name: 'Jeff Allen' },
		publisher: { '@type': 'Organization', name: PUBLISHER, url: 'https://schoolofcities.utoronto.ca/' }
	});

	let story, methods, mapColumn;
	let year = $state(0); // the year the text and rail show; 0 on the title screen
	let dataOn = $state(false); // true while the data and methods section is on screen

	onMount(() => {
		// the intro shows today's city; after that, the step crossing a line across the story sets the year
		const steps = new IntersectionObserver(
			(entries) => entries.forEach((e) => {
				if (!e.isIntersecting) return;
				year = +e.target.dataset.year;
				mapColumn.go(year);
			}),
			{ rootMargin: narrow() ? '-62% 0px -36% 0px' : '-48% 0px -48% 0px' }
		);
		const data = new IntersectionObserver(
			(entries) => entries.forEach((e) => (dataOn = e.isIntersecting)),
			{ rootMargin: '0px 0px -40% 0px' }
		);
		story.querySelectorAll('.step, .intro').forEach((el) => steps.observe(el));
		data.observe(methods.querySelector('.methods'));

		let alive = true;
		// labels are measured in Oswald, so wait for it before the first drawing
		document.fonts.load('600 13px Oswald').then(() => document.fonts.ready).then(async () => {
			if (!alive) return;
			await tick();
			mapColumn.size();
			mapColumn.go(year, true);
			const q = new URLSearchParams(location.search).get('year'); // review aid: ?year=1909 scrolls to that year
			if (q) story.querySelector(`.step[data-year="${+q}"]`)?.scrollIntoView({ block: 'center' });
		});

		let timer;
		const resize = () => {
			clearTimeout(timer);
			timer = setTimeout(() => mapColumn.size(), 150);
		};
		addEventListener('resize', resize);

		return () => {
			alive = false;
			steps.disconnect();
			data.disconnect();
			clearTimeout(timer);
			removeEventListener('resize', resize);
		};
	});
</script>

<svelte:head>
	<title>{TITLE} | {PUBLISHER}</title>
	<meta name="description" content={DESCRIPTION}>
	<meta name="author" content="Jeff Allen">
	<link rel="canonical" href={PAGE_URL}>
	<meta property="og:type" content="website">
	<meta property="og:site_name" content={PUBLISHER}>
	<meta property="og:locale" content="en_CA">
	<meta property="og:url" content={PAGE_URL}>
	<meta property="og:title" content={TITLE}>
	<meta property="og:description" content={DESCRIPTION}>
	<meta property="og:image" content={CARD}>
	<meta property="og:image:width" content="1200">
	<meta property="og:image:height" content="630">
	<meta property="og:image:alt" content={CARD_ALT}>
	<meta name="twitter:card" content="summary_large_image">
	<meta name="twitter:creator" content="@UofTCities">
	<meta name="twitter:title" content={TITLE}>
	<meta name="twitter:description" content={DESCRIPTION}>
	<meta name="twitter:image" content={CARD}>
	<meta name="twitter:image:alt" content={CARD_ALT}>
	{@html `<script type="application/ld+json">${JSON_LD}</` + `script>`}
</svelte:head>

<noscript><p style="text-align:center;padding:20px">This page needs JavaScript to draw its map.</p></noscript>

<section class="scrolly">
	<Rail years={YEARS} {year} {dataOn} />

	<MapColumn bind:this={mapColumn} years={YEARS} {year} {dataOn} />

	<div class="story" bind:this={story}>
		<Intro />
		{#each STEPS as step (step.year)}
			<Step year={step.year} text={step.text} active={year === step.year} />
		{/each}
	</div>
</section>

<Explore />

<div bind:this={methods}>
	<Methods />
</div>
