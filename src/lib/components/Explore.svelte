<!-- the boundaries laid over today's streets, to zoom into. MapLibre and the data load only as the reader gets near -->
<script>
	import { onMount } from 'svelte';
	import { TRUE_NORTH, NORTH_ROTATION } from '$lib/north.js';
	import { dayOf } from '$lib/format.js';
	import { CITY_ICON } from '$lib/city-icon.js';
	import cityHall from '$lib/assets/img/city-hall-1967-map.svg';
	import northArrow from '$lib/assets/img/north-arrow-1967-map.svg';

	let section, frame, box;
	let map;
	let picked = $state.raw(null);
	let failed = $state(false);
	let unpick = () => {};

	// York's name sits in the open west part of it, clear of the numbers
	const YORK_AT = [-79.465, 43.691];
	// where the desktop names sit where the usual label point would crowd the numbers, and any that break onto two lines
	const NAME_AT = { York: YORK_AT };
	const NAME_TEXT = { 'City and Liberties': 'City and Liberties\n1834', 'Forest Hill': 'Forest\nHill', 'New Toronto': 'New\nToronto', 'Long Branch': 'Long\nBranch' };

	// when an area joined; for the other members of Metro Toronto, each step on the way into the city
	function history(a) {
		const joined = `Joined the City of Toronto ${dayOf(a.city_date) ? `${dayOf(a.city_date)}, ${a.city_year}` : a.city_year}`;
		// the original city did not join: it was there from the start
		if (a.id === 1) return ['The original city', 'Incorporated March 6, 1834'];
		// West Rouge was part of Pickering until 1974
		if (a.name === 'West Rouge') return ['Moved from Pickering into Scarborough, part of Metro Toronto, Jan. 1, 1974', joined];
		if (!a.muni_1954 || a.muni_1954 === 'City of Toronto') return [joined];
		const lines = ['Joined Metro Toronto Jan. 1, 1954'];
		if (a.muni_1967 !== a.muni_1954 && !/Toronto/.test(a.muni_1967)) lines.push(`Merged into ${a.muni_1967} Jan. 1, 1967`);
		return [...lines, joined];
	}

	// the centre and zoom that fit all of today's city limits in a box of a given size, on the turned map
	function cityFrame(limits, bearing) {
		const turn = (bearing * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn);
		const xs = [], ys = [];
		for (const f of limits.features) {
			for (const [lon, lat] of f.geometry.coordinates.flat(f.geometry.type === 'MultiPolygon' ? 2 : 1)) {
				// web mercator, 0 to 1, then turned
				const x = (lon + 180) / 360, y = 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI);
				xs.push(x * cos + y * sin);
				ys.push(y * cos - x * sin);
			}
		}
		const span = (v) => v.reduce(([a, b], n) => [Math.min(a, n), Math.max(b, n)], [Infinity, -Infinity]);
		const [x0, x1] = span(xs), [y0, y1] = span(ys);
		const u = (x0 + x1) / 2, v = (y0 + y1) / 2, x = u * cos - v * sin, y = u * sin + v * cos;
		const lngLat = (x, y) => [x * 360 - 180, (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI];
		const center = lngLat(x, y);
		const frame = (width, height, pad = 14) => ({
			center,
			zoom: Math.log2(Math.min((width - 2 * pad) / (x1 - x0), (height - 2 * pad) / (y1 - y0)) / 512)
		});
		// the corners of an upright picture on the turned map. Its centre is right and down from the city's,
		// and it is `wide` across, all as shares of the city's width; `shape` is its height over its width
		frame.corners = (right, down, wide, shape) => {
			const w = (wide * (x1 - x0)) / 2, h = w * shape;
			return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
				const du = u + right * (x1 - x0) + i * w, dv = v + down * (x1 - x0) + j * h;
				return lngLat(du * cos - dv * sin, du * sin + dv * cos);
			});
		};
		return frame;
	}

	// a map button of our own, in the style of the zoom buttons, with a line icon
	function button(title, d, go) {
		const el = document.createElement('div');
		el.className = 'maplibregl-ctrl maplibregl-ctrl-group';
		el.innerHTML = `<button type="button" title="${title}" aria-label="${title}"><svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="${d}" fill="none" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg></button>`;
		el.firstChild.addEventListener('click', go);
		return { onAdd: () => el, onRemove: () => el.remove() };
	}

	// a drawing as a bitmap, which the map can lay down (it cannot decode an SVG itself), turned clockwise by
	// `turn` degrees; the bitmap grows to hold it, and its size comes back with it
	async function drawing(src, width, height, turn = 0) {
		const img = new Image();
		img.src = src;
		await img.decode();
		const r = (turn * Math.PI) / 180, cos = Math.abs(Math.cos(r)), sin = Math.abs(Math.sin(r));
		const cv = document.createElement('canvas');
		cv.width = Math.round(width * cos + height * sin);
		cv.height = Math.round(width * sin + height * cos);
		const ctx = cv.getContext('2d');
		ctx.translate(cv.width / 2, cv.height / 2);
		ctx.rotate(r);
		ctx.drawImage(img, -width / 2, -height / 2, width, height);
		return { url: cv.toDataURL('image/png'), width: cv.width, height: cv.height };
	}

	async function start() {
		const [{ default: maplibregl }, { exploreStyle, circleImage }, areasText, limitsText, maskText] = await Promise.all([
			import('maplibre-gl'),
			import('$lib/explore-style.js'),
			import('$lib/data/toronto-boundary-history-wgs84.geojson?raw'),
			import('$lib/data/limits-wgs84.geojson?raw'),
			import('$lib/data/mask-wgs84.geojson?raw'),
			import('maplibre-gl/dist/maplibre-gl.css')
		]);
		if (!box) return;
		const areas = JSON.parse(areasText.default), limits = JSON.parse(limitsText.default), mask = JSON.parse(maskText.default);

		const point = (properties, coordinates) => ({ type: 'Feature', properties, geometry: { type: 'Point', coordinates } });
		const wide = matchMedia('(min-width: 901px)').matches;
		// desktop: the original city and the other 12 members of Metro in 1954 are named in words on the whole-city view
		const named = areas.features.map((f) => f.properties).filter((p) => p.id === 1 || (p.muni_1954 && p.muni_1954 !== 'City of Toronto'));
		const points = {
			type: 'FeatureCollection',
			features: [
				...areas.features.map(({ properties: p }) => point(
					{ kind: p.id <= 50 ? 'number' : 'former', id: p.id, name: p.name, year: p.city_year, area: p.area_km2 },
					p.name === 'York' ? YORK_AT : [p.label_lon, p.label_lat])),
				...(wide ? named.map((p) => point(
					{ kind: 'named', id: p.id, name: NAME_TEXT[p.name] ?? p.name }, NAME_AT[p.name] ?? [p.label_lon, p.label_lat])) : []),
				point({ kind: 'lake', name: 'LAKE ONTARIO' }, [-79.258, 43.65])
			]
		};

		// turned like the printed map and the story's, so the street grid runs square to the page
		const bearing = -TRUE_NORTH;
		// the highlight looks features up by a numeric id
		areas.features.forEach((f) => (f.id = f.properties.id));
		const city = cityFrame(limits, bearing);
		map = new maplibregl.Map({
			container: box,
			style: exploreStyle(areas, points, mask, wide),
			bearing,
			...city(box.clientWidth, box.clientHeight),
			minZoom: 7.5,
			maxZoom: 17,
			maxBounds: [[-80.2, 43.3], [-78.6, 44.15]],
			cooperativeGestures: true, // the page keeps scrolling over the map: zoom with the buttons, two fingers, or Ctrl and scroll
			dragRotate: false,
			pitchWithRotate: false,
			attributionControl: { compact: false }
		});
		map.touchZoomRotate.disableRotation();
		let moved = false;
		map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
		map.addControl(new maplibregl.FullscreenControl({ container: frame }), 'top-right'); // the frame, so the card comes too
		map.addControl(button('Show the whole city', CITY_ICON, () => {
			moved = false;
			map.easeTo({ ...city(box.clientWidth, box.clientHeight), bearing });
		}), 'top-right');
		map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
		map.on('styleimagemissing', (e) => {
			if (e.id !== 'circle' || map.hasImage('circle')) return;
			const { image, ratio } = circleImage();
			map.addImage('circle', image, { pixelRatio: ratio });
		});

		// keep the whole city in the frame as it changes size, until the reader moves the map
		map.on('movestart', (e) => { if (e.originalEvent) moved = true; });
		map.getContainer().querySelectorAll('.maplibregl-ctrl-zoom-in, .maplibregl-ctrl-zoom-out')
			.forEach((b) => b.addEventListener('click', () => (moved = true)));
		map.on('resize', () => { if (!moved) map.jumpTo(city(box.clientWidth, box.clientHeight)); });

		map.on('load', async () => {
			const [hall, arrow] = await Promise.all([
				drawing(cityHall, 2400, Math.round((2400 * 994) / 1155)),
				drawing(northArrow, 268, 840, +NORTH_ROTATION)
			]);
			if (!box) return;
			// laid on the lake, so they zoom with the map: City Hall east of downtown, the north arrow in Humber Bay
			const lay = (id, art, right, down, wide) => {
				map.addSource(id, { type: 'image', url: art.url, coordinates: city.corners(right, down, wide, art.height / art.width) });
				map.addLayer({ id, type: 'raster', source: id, paint: { 'raster-fade-duration': 0 } }, 'lake-name');
			};
			lay('cityhall', hall, 0.383, 0.15, 0.19);
			// `wide` is for the turned arrow's whole box; the drawing itself is 0.033 of the city across
			lay('north', arrow, -0.235, 0.21, (0.033 * arrow.width) / 268);
		});

		let lit = null;
		const light = (id) => {
			if (lit !== null) map.setFeatureState({ source: 'areas', id: lit }, { on: false });
			lit = id;
			if (id !== null) map.setFeatureState({ source: 'areas', id }, { on: true });
		};
		unpick = () => { picked = null; light(null); };
		map.on('click', (e) => {
			const [hit] = map.queryRenderedFeatures(e.point, { layers: ['area-fill'] });
			if (!hit) return unpick();
			picked = hit.properties;
			light(picked.id);
		});
		map.on('mouseenter', 'area-fill', () => (map.getCanvas().style.cursor = 'pointer'));
		map.on('mouseleave', 'area-fill', () => (map.getCanvas().style.cursor = ''));
	}

	onMount(() => {
		const near = new IntersectionObserver((entries) => {
			if (!entries.some((e) => e.isIntersecting)) return;
			near.disconnect();
			start().catch((err) => { console.error(err); failed = true; });
		}, { rootMargin: '800px 0px' });
		near.observe(section);
		return () => { near.disconnect(); map?.remove(); box = null; };
	});
</script>

<section class="explore" id="explore" bind:this={section}>
	<div class="in">
		<h2>Interactive map of Toronto’s annexations and amalgamations</h2>
		<div class="frame" bind:this={frame}>
			<div class="map" bind:this={box}></div>
			{#if picked}
				<div class="card" role="status">
					<button type="button" aria-label="Close" onclick={() => unpick()}>×</button>
					<p class="name">{#if picked.id <= 50}<span class="no">{picked.id}</span>{/if}{picked.name}</p>
					{#each history(picked) as line}<p>{line}</p>{/each}
					<p>{picked.area_km2 < 1 ? picked.area_km2.toFixed(3) : picked.area_km2.toFixed(1)} km² of land</p>
				</div>
			{/if}
		</div>
		<p class="sources">Sources: City of Toronto, Statistics Canada, OpenStreetMap</p>
		{#if failed}<p>The map could not load. Check your connection and reload the page.</p>{/if}
	</div>
</section>
