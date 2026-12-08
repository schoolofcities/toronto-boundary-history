/* The style of the interactive map: today's streets (OpenStreetMap shortbread vector tiles) and the annexation boundaries,
   drawn to look like the City Surveyor's map of 1967: manila paper, double-lined ink streets, red boundaries edged with
   coloured pencil, and red circled numbers. The City's areas are washed in warm colours and the other members of Metro
   in cool ones. Beyond today's city the map fades out. */

const PAPER = '#FDE6B4', PAGE = '#FEEEC9', INK = '#3B3328', RED = '#D7303F';
const SHORE = 'rgba(59, 51, 40, .45)';
// warm colours for the City of Toronto's areas: yellow, orange, red, pink, gold, peach
const WARM = ['#F3C443', '#EE9244', '#E4695F', '#EC8FAE', '#F7DB6E', '#F4AC84'];
// greens, blues and purples for the other 12 members of Metro in 1954, and for West Rouge, which came later.
// Those merged together in 1967 or 1974 are shades of one colour
const METRO = {
	'Etobicoke': '#45B070', 'Mimico': '#74D096', 'New Toronto': '#2F9660', 'Long Branch': '#9ADFB0', // greens, into Etobicoke
	'York': '#22B2C4', 'Weston': '#6AD6E0', // teals, into York
	'East York': '#5560E0', 'Leaside': '#8E97F0', // indigos, into East York
	'North York': '#3E9FF5',
	'Scarborough': '#9455D8', // purple, and West Rouge with it
	'Forest Hill': '#7A78D8', 'Swansea': '#A6A4EC' // lavender blues, into the City of Toronto
};
const WEST_ROUGE = '#BE97E8';

// give each area its colour, as the `fill` property: for the city's areas, one that no touching neighbour has already
function colourAreas(areas) {
	const corners = (f) => new Set(f.geometry.coordinates.flat(f.geometry.type === 'MultiPolygon' ? 2 : 1).map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`));
	const done = [], used = WARM.map(() => 0);
	for (const f of [...areas.features].sort((a, b) => a.properties.id - b.properties.id)) {
		const p = f.properties;
		if (p.muni_1954 !== 'City of Toronto') { p.fill = METRO[p.muni_1954] ?? WEST_ROUGE; continue; }
		const own = corners(f);
		const taken = new Set(done.filter((d) => [...d.own].some((c) => own.has(c))).map((d) => d.colour));
		const free = WARM.map((_, i) => i).filter((i) => !taken.has(i));
		const colour = (free.length ? free : [...WARM.keys()]).sort((a, b) => used[a] - used[b])[0];
		used[colour]++;
		done.push({ own, colour });
		p.fill = WARM[colour];
	}
	return areas;
}

const rings = (f) => f.geometry.coordinates.flat(f.geometry.type === 'MultiPolygon' ? 1 : 0);
const key = (a, b) => [`${a}`, `${b}`].sort().join(' ');
const multiline = (coordinates) => ({ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates } });

// the areas share their edges exactly, so an edge that only one area has is on the outline of them all dissolved into one,
// and any other runs between two areas. Returns that outline, and the boundaries of the former municipalities inside it
function edges(areas) {
	const count = new Map(), drawn = new Set(), inner = [], outer = [];
	for (const f of areas.features) for (const r of rings(f)) for (let i = 1; i < r.length; i++) {
		const k = key(r[i - 1], r[i]);
		count.set(k, (count.get(k) ?? 0) + 1);
	}
	for (const f of areas.features.filter((f) => f.properties.id > 50)) for (const r of rings(f)) {
		let line = null;
		for (let i = 1; i < r.length; i++) {
			const k = key(r[i - 1], r[i]);
			if (count.get(k) < 2 || drawn.has(k)) { line = null; continue; }
			drawn.add(k);
			if (!line) inner.push((line = [r[i - 1]]));
			line.push(r[i]);
		}
	}
	// the outline's edges, joined end to end into long lines so that the dashes run evenly along it
	const from = new Map();
	for (const f of areas.features) for (const r of rings(f)) for (let i = 1; i < r.length; i++) {
		if (count.get(key(r[i - 1], r[i])) > 1) continue;
		for (const [a, b] of [[r[i - 1], r[i]], [r[i], r[i - 1]]]) from.set(`${a}`, [...(from.get(`${a}`) ?? []), b]);
	}
	for (const start of from.keys()) {
		let at = start.split(',').map(Number), line = [at], next;
		while ((next = from.get(`${at}`)?.find((b) => !drawn.has(key(at, b))))) {
			drawn.add(key(at, next));
			line.push((at = next));
		}
		if (line.length > 1) outer.push(line);
	}
	return { outline: multiline(outer), former: multiline(inner) };
}

const NAMES = 'Open Sans Regular', HEAVY = 'TradeGothic LT Bold';

const byZoom = (...stops) => ['interpolate', ['exponential', 1.5], ['zoom'], ...stops];
const kinds = (...k) => ['in', ['get', 'kind'], ['literal', k]];

const MAJOR = ['motorway', 'trunk', 'primary'], MID = ['secondary', 'tertiary'],
	MINOR = ['unclassified', 'residential', 'living_street', 'pedestrian', 'busway'];

// each street class: the ink edge, then the paper centre laid over it, which leaves two fine lines as on the printed map
const STREETS = [
	{ id: 'minor', kinds: MINOR, minzoom: 12, edge: byZoom(12, 1.1, 14, 4.2, 17, 15), core: byZoom(12, 0, 14, 2.6, 17, 13) },
	{ id: 'mid', kinds: MID, minzoom: 10, edge: byZoom(10, 0.8, 14, 6, 17, 21), core: byZoom(10, 0, 14, 4.2, 17, 18.8) },
	{ id: 'major', kinds: MAJOR, minzoom: 8, edge: byZoom(8, 0.8, 11, 2, 14, 8, 17, 26), core: byZoom(8, 0, 11, 0.6, 14, 6, 17, 23.6) }
];
const street = (s, part, paint) => ({
	id: `street-${s.id}-${part}`, type: 'line', source: 'osm', 'source-layer': 'streets', minzoom: s.minzoom, filter: kinds(...s.kinds),
	layout: { 'line-cap': part === 'edge' ? 'butt' : 'round', 'line-join': 'round' }, paint
});

// a street's name, without the "Express" or "Collector" that OpenStreetMap ends some highways' names with
const dropEnd = (text, end) => ['let', 's', text, ['case', ['==', ['slice', ['var', 's'], -end.length], end], ['slice', ['var', 's'], 0, -end.length], ['var', 's']]];
const STREET_NAME = dropEnd(dropEnd(['to-string', ['get', 'name']], ' Express'), ' Collector');

const streetName = (id, list, minzoom, size) => ({
	id, type: 'symbol', source: 'osm', 'source-layer': 'street_labels', minzoom, filter: kinds(...list),
	layout: { 'symbol-placement': 'line', 'text-field': STREET_NAME, 'text-font': [NAMES], 'text-size': byZoom(minzoom, size, 17, size + 3),
		'text-transform': 'uppercase', 'text-letter-spacing': 0.08 },
	paint: { 'text-color': INK, 'text-halo-color': PAPER, 'text-halo-width': 1.6 }
});

const annexed = ['<=', ['get', 'id'], 50]; // the numbered annexations on the 1967 map

const formerNames = (id, filter, extra = {}) => ({
	id, type: 'symbol', source: 'points', filter, maxzoom: 14,
	layout: { 'text-field': ['get', 'name'], 'text-font': [HEAVY], 'text-size': byZoom(9, 10, 13, 15), 'text-letter-spacing': 0.3, 'text-transform': 'uppercase', ...extra },
	paint: { 'text-color': INK, 'text-opacity': 0.8, 'text-halo-color': PAPER, 'text-halo-width': 1.5 }
});

// on the desktop whole-city view Forest Hill and Swansea are named rather than numbered, and the 1834 city is named under
// its number, until zoomed in past this
const NAMES_UNTIL = 11.4;
const WORDED = [49, 50];

export function exploreStyle(areas, points, mask, wide = false) {
	const isNumber = ['==', ['get', 'kind'], 'number'];
	const unless = (ids) => (wide ? ['all', isNumber, ['step', ['zoom'], ['!', ['in', ['get', 'id'], ['literal', ids]]], NAMES_UNTIL, true]] : isNumber);
	const worded = (id, filter, extra, layout = {}, colour = INK) => ({
		id, type: 'symbol', source: 'points', filter, ...extra,
		layout: { 'text-field': ['get', 'name'], 'text-font': [HEAVY], 'text-size': byZoom(9, 9.5, 13, 15), 'text-letter-spacing': 0.14,
			'text-transform': 'uppercase', 'text-line-height': 1.1, 'text-allow-overlap': true, 'text-ignore-placement': true, ...layout },
		paint: { 'text-color': colour, 'text-halo-color': PAPER, 'text-halo-width': 1.5 }
	});
	colourAreas(areas);
	const { outline, former } = edges(areas);
	return {
		version: 8,
		glyphs: 'https://schoolofcities.github.io/fonts/fonts/{fontstack}/{range}.pbf',
		sources: {
			osm: {
				type: 'vector', tiles: ['https://vector.openstreetmap.org/shortbread_v1/{z}/{x}/{y}.mvt'], maxzoom: 14,
				attribution: 'Sources: City of Toronto, Statistics Canada, OpenStreetMap'
			},
			areas: { type: 'geojson', data: areas },
			points: { type: 'geojson', data: points },
			former: { type: 'geojson', data: former },
			outline: { type: 'geojson', data: outline },
			mask: { type: 'geojson', data: mask, tolerance: 0.5 }
		},
		layers: [
			{ id: 'paper', type: 'background', paint: { 'background-color': PAPER } },
			// the areas, tinted under the water and the streets
			{ id: 'tint', type: 'fill', source: 'areas', paint: { 'fill-color': ['get', 'fill'], 'fill-opacity': 0.4 } },
			{ id: 'parks', type: 'fill', source: 'osm', 'source-layer': 'land',
				filter: kinds('park', 'forest', 'grass', 'cemetery', 'grave_yard', 'golf_course', 'garden', 'recreation_ground', 'meadow', 'scrub'),
				paint: { 'fill-color': 'rgba(120, 100, 50, .13)', 'fill-outline-color': SHORE } },
			// water is left the colour of the page, drawn with a fine shoreline; streams too narrow to have two banks are one such line
			{ id: 'streams', type: 'line', source: 'osm', 'source-layer': 'water_lines', paint: { 'line-color': SHORE, 'line-width': 0.5 } },
			{ id: 'ocean', type: 'fill', source: 'osm', 'source-layer': 'ocean', paint: { 'fill-color': PAGE, 'fill-antialias': false } },
			{ id: 'water', type: 'fill', source: 'osm', 'source-layer': 'water_polygons', paint: { 'fill-color': PAGE, 'fill-antialias': false } },
			{ id: 'shore', type: 'line', source: 'osm', 'source-layer': 'water_polygons', paint: { 'line-color': SHORE, 'line-width': 0.5 } },
			{ id: 'buildings', type: 'fill', source: 'osm', 'source-layer': 'buildings', minzoom: 15,
				paint: { 'fill-color': 'rgba(59, 51, 40, .05)', 'fill-outline-color': 'rgba(59, 51, 40, .3)' } },
			...STREETS.map((s) => street(s, 'edge', { 'line-color': 'rgba(59, 51, 40, .62)', 'line-width': s.edge })),
			...STREETS.map((s) => street(s, 'core', { 'line-color': PAPER, 'line-width': s.core })),
			// railways: an ink line with ties; subways: the printed map's chain of dots
			{ id: 'rail', type: 'line', source: 'osm', 'source-layer': 'streets', minzoom: 10, filter: kinds('rail', 'light_rail'),
				paint: { 'line-color': INK, 'line-opacity': 0.25, 'line-width': byZoom(10, 0.5, 15, 1.2) } },
			{ id: 'rail-ties', type: 'line', source: 'osm', 'source-layer': 'streets', minzoom: 13, filter: kinds('rail', 'light_rail'),
				paint: { 'line-color': INK, 'line-opacity': 0.25, 'line-width': byZoom(13, 4, 16, 8), 'line-dasharray': [0.15, 1.4] } },
			{ id: 'subway', type: 'line', source: 'osm', 'source-layer': 'streets', minzoom: 11, filter: kinds('subway'),
				layout: { 'line-cap': 'round' }, paint: { 'line-color': INK, 'line-opacity': 0.4, 'line-width': byZoom(11, 2, 15, 5), 'line-dasharray': [0.01, 2.1] } },

			// the boundaries
			{ id: 'area-fill', type: 'fill', source: 'areas',
				paint: { 'fill-color': INK, 'fill-opacity': ['case', ['boolean', ['feature-state', 'on'], false], 0.2, 0] } },
			{ id: 'pencil', type: 'line', source: 'areas',
				paint: { 'line-color': ['get', 'fill'], 'line-opacity': 0.7, 'line-width': byZoom(9, 2.5, 12, 6, 16, 16), 'line-offset': byZoom(9, 1.4, 12, 3.4, 16, 8.5), 'line-blur': 0.6 } },
			{ id: 'former', type: 'line', source: 'former',
				paint: { 'line-color': INK, 'line-width': byZoom(9, 0.8, 14, 1.8), 'line-dasharray': [5, 3] } },
			{ id: 'annexed', type: 'line', source: 'areas', filter: annexed, layout: { 'line-join': 'round' },
				paint: { 'line-color': RED, 'line-width': byZoom(9, 1, 13, 2, 16, 3.2) } },
			streetName('names-major', MAJOR, 11, 10),
			streetName('names-mid', MID, 13, 9.5),
			streetName('names-minor', MINOR, 14.5, 9),
			// beyond today's city the map fades to blank paper: faint inverted polygons in the page's colour, one per buffer,
			// stacked so that the furthest all but reach it
			...mask.features.map(({ properties: { d } }, i) => ({ id: `mask-${d}`, type: 'fill', source: 'mask', filter: ['==', ['get', 'd'], d],
				paint: { 'fill-color': PAGE, 'fill-opacity': i === 0 ? 0.3 : i === mask.features.length - 1 ? 0.75 : 0.15, 'fill-antialias': false } })),
			// today's city: the outline of all the areas together
			{ id: 'outline', type: 'line', source: 'outline', paint: { 'line-color': INK, 'line-width': byZoom(9, 1.3, 14, 2.4), 'line-dasharray': [9, 3, 1.5, 3] } },
			{ id: 'lake-name', type: 'symbol', source: 'points', filter: ['==', ['get', 'kind'], 'lake'],
				layout: { 'text-field': ['get', 'name'], 'text-font': [HEAVY], 'text-size': byZoom(9, 14, 13, 24), 'text-letter-spacing': 0.55, 'text-rotate': -17,
					'text-rotation-alignment': 'viewport', 'text-max-width': 40 },
				paint: { 'text-color': INK, 'text-opacity': 0.45 } },
			// beyond the old city: the former municipalities, spaced out in black
			...(wide ? [
				// the other members, with West Rouge; and the three that give way to their numbers when zoomed in
				worded('member-names', ['any', ['all', ['==', ['get', 'kind'], 'named'], ['!', ['in', ['get', 'id'], ['literal', [1, ...WORDED]]]]],
					['==', ['get', 'name'], 'West Rouge']], { maxzoom: 14 }),
				worded('worded-names', ['all', ['==', ['get', 'kind'], 'named'], ['in', ['get', 'id'], ['literal', WORDED]]], { maxzoom: NAMES_UNTIL }),
				// the original city: in red, under its circled 1
				worded('city-name', ['all', ['==', ['get', 'kind'], 'named'], ['==', ['get', 'id'], 1]], { maxzoom: NAMES_UNTIL },
					{ 'text-anchor': 'top', 'text-offset': [0, 1.5] }, RED)
			] : [formerNames('former-names', ['all', ['==', ['get', 'kind'], 'former'], ['!=', ['get', 'name'], 'York']])]),
			{ id: 'years', type: 'symbol', source: 'points', filter: unless([1, ...WORDED]), minzoom: 11,
				layout: { 'text-field': ['to-string', ['get', 'year']], 'text-font': [HEAVY], 'text-size': byZoom(11, 11, 14, 16), 'text-anchor': 'top',
					'text-offset': [0, 1.35], 'text-padding': 0, 'symbol-sort-key': ['-', 0, ['get', 'area']] },
				paint: { 'text-color': RED, 'text-halo-color': PAPER, 'text-halo-width': 1.6 } },
			// a red circled number with the year under it (listed after the years, so the numbers are placed first)
			{ id: 'numbers', type: 'symbol', source: 'points', filter: unless(WORDED),
				layout: { 'icon-image': 'circle', 'icon-size': byZoom(9, 0.7, 13, 1.1), 'text-field': ['to-string', ['get', 'id']], 'text-font': [HEAVY],
					'text-size': byZoom(9, 9, 13, 14), 'icon-padding': 0, 'text-padding': 0, 'symbol-sort-key': ['-', 0, ['get', 'area']] },
				paint: { 'text-color': RED } },
			// York is squeezed among the numbers, so its name is placed last in the list (first on the map) and always shown
			...(wide ? [] : [formerNames('york-name', ['==', ['get', 'name'], 'York'], { 'text-allow-overlap': true, 'text-padding': 0 })])
		]
	};
}

// the red circle behind each number, lightly hatched as the printed ones are
export function circleImage(ratio = 2) {
	const d = 28, cv = document.createElement('canvas');
	cv.width = cv.height = d * ratio;
	const g = cv.getContext('2d');
	g.scale(ratio, ratio);
	const ring = () => { g.beginPath(); g.arc(d / 2, d / 2, d / 2 - 1.5, 0, 2 * Math.PI); };
	ring();
	g.fillStyle = PAPER; g.fill();
	g.save(); g.clip(); g.strokeStyle = 'rgba(215, 48, 63, .28)'; g.lineWidth = 0.8;
	for (let x = -d; x < d; x += 3.5) { g.beginPath(); g.moveTo(x, d); g.lineTo(x + d, 0); g.stroke(); }
	g.restore();
	ring(); g.strokeStyle = RED; g.lineWidth = 1.6; g.stroke();
	return { image: g.getImageData(0, 0, cv.width, cv.height), ratio };
}
