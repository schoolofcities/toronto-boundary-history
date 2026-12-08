import * as d3 from 'd3';
import { AREAS, ALLF, X, merge, mesh, land, path } from './atlas.js';

/* streets and rivers named along a boundary line, by the year they show. seg: the two ends of the line, read off the outlines;
   out: which way is outside the city (both in UTM metres); gap: screen px from the line to the middle of the name (default 13);
   keepEnd: where the line is shorter on screen than the name, the name stops at the second end and overhangs the first;
   curve: the name follows the shape of the edge between those two ends instead of running straight */
export const EDGES = {
	1834: [
		{ text: 'Dufferin St', seg: [[626709, 4833362], [626129, 4835317]], out: [-1, 0] },
		{ text: 'Bloor St', seg: [[626129, 4835317], [631912, 4837135]], out: [0, 1] },
		{ text: 'Don River', seg: [[631912, 4837135], [632663, 4835231]], out: [1, 0], curve: true },
		{ text: 'Queen St', seg: [[632663, 4835231], [637427, 4836808]], out: [0, 1], gap: 12 }
	],
	1884: [
		{ text: 'Bloor St', seg: [[623439, 4834429], [626151, 4835289]], out: [0, 1] }, // along the top of Brockton
		{ text: 'Danforth Ave', seg: [[631922, 4837107], [634414, 4837851]], out: [0, 1], keepEnd: true },
		{ text: 'Greenwood Ave', seg: [[634414, 4837851], [635025, 4835952]], out: [1, 0] }
	]
};

/* ---------- what each year shows ---------- */
export const MERGED = { 1967: ['Leaside', 'Weston', 'Mimico', 'New Toronto', 'Long Branch'], 1974: ['West Rouge'] };
// years whose merged members are numbered too, following on from the annexations: the first number, in MERGED order
export const MERGED_FROM = { 1967: 51, 1974: 56 };
export const KIND54 = { 'City of Toronto': 'City', Etobicoke: 'Township', York: 'Township', 'North York': 'Township', 'East York': 'Township',
	Scarborough: 'Township', Leaside: 'Town', Mimico: 'Town', 'New Toronto': 'Town', Weston: 'Town', 'Forest Hill': 'Village',
	'Long Branch': 'Village', Swansea: 'Village' };   // Wikipedia, Amalgamation of Toronto
// steps that cover a run of years: the step's year -> the last year it takes in
export const THROUGH = { 1921: 1954 };
export const yearLabel = (Y) => (THROUGH[Y] ? `${Y}–${THROUGH[Y]}` : `${Y}`);

export function state(Y) {
	const m = MERGED[Y] || [], end = THROUGH[Y] || Y;
	// where an earlier step's run of years takes in this one (1954), its pieces are already shown there: here they count as city
	const from = Object.entries(THROUGH).some(([first, last]) => +first < Y && Y <= last) ? Y + 1 : Y;
	const s = { Y, from, end, city: g => g.city_year < from, new: g => g.city_year >= from && g.city_year <= end, merge: g => m.includes(g.name),
		metro: g => Y >= 1954 && Y < 1998 && g.metro_year <= Y && g.city_year > Y && !m.includes(g.name) };
	s.inMetro = g => s.city(g) || s.new(g) || s.merge(g) || s.metro(g);
	s.intro = Y === 0;   // the title screen: today's city, with the 1834 limits marked in red
	s.view = Y < 1954 && !s.intro ? g => g.city_year <= end : () => true;
	s.pad = Y === 1834 ? 1.45 : Y === 1912 ? .9 : Y < 1954 ? 1.12 : 1.04; // 1912 is zoomed in, trimming the east and west ends slightly
	// a year that adds only slivers (a street, an estate) gets a close-up frame around them instead of the whole city
	s.zoom = Y === 1908 || (Y > 1834 && Y < 1954 && !THROUGH[Y] && land(s.new) < 0.3); // 1908 is framed on what joined too
	s.span = { 1890: 6000, 1907: 6500 }[Y] || 4500; // the least width and height of a close-up, in metres
	return s;
}

export function shapes(s) {
	const Y = s.Y, key = Y < 1967 ? 'muni_1954' : 'muni_1967', fills = [], lines = [];
	const add = (f, fill) => { const g = merge(f); if (g.coordinates.length) fills.push({ d: path(g), fill }); };
	const ln = (f, stroke, w, o) => lines.push({ d: path(mesh(f)), stroke, w, o });
	if (s.intro) {
		add(() => true, 'var(--amalg)');
		add((g) => g.city_year === 1834, 'url(#hatch-city)');                               // the original city, hatched yellow
		ln((a, b) => a !== b, '#fff', .8, .38);                                          // every border inside the city, faint and a touch lighter than the blue
		ln((a, b) => a === b, 'var(--ink)', 1.6, 1);
		ln((a, b) => { const A = a.city_year === 1834, B = b.city_year === 1834; return a === b ? A : A !== B; }, 'var(--red)', 2.4, 1);
		return { fills, lines };
	}
	if (Y >= 1998) {   // one city: a single blue wash, the six former municipalities outlined in ink, older lines faint
		add(() => true, 'var(--amalg)');
		ln((a, b) => a !== b && a.muni_1967 === b.muni_1967, 'var(--ink)', .5, .3);
		ln((a, b) => a !== b && a.muni_1967 !== b.muni_1967, 'var(--ink)', 1.6, .95);
		ln((a, b) => a === b, 'var(--ink)', 1.6, 1);
		return { fills, lines };
	}
	add(s.city, 'var(--city)'); add(s.metro, 'var(--metro)'); add(s.merge, 'var(--merge)'); add(s.new, 'var(--new)');
	const inCity = g => s.city(g) || s.new(g);
	ln((a, b) => a !== b && inCity(a) && inCity(b), 'var(--ink)', .6, .45);                // earlier annexations, faint
	if (Y >= 1954 && Y < 1998) {
		ln((a, b) => a !== b && !inCity(a) && !inCity(b) && a[key] !== b[key], 'var(--ink)', Y === 1974 ? 1 : .8, Y === 1974 ? .82 : .6); // a little darker in 1974
		if (Y === 1974) ln((a, b) => a !== b && !inCity(a) && !inCity(b) && a.muni_1967 === b.muni_1967 && a.muni_1954 !== b.muni_1954,
			'var(--ink)', .8, .35);                                                                              // faint: the members merged away in 1967
		ln((a, b) => a === b ? s.inMetro(a) : s.inMetro(a) !== s.inMetro(b), 'var(--green-pencil)', 7, .75);   // pencil band
		ln((a, b) => a === b ? s.inMetro(a) : s.inMetro(a) !== s.inMetro(b), 'var(--ink)', 1.2, 1);
	}
	if (MERGED[Y]) ln((a, b) => { const A = s.merge(a), B = s.merge(b); return a === b ? A : A !== B || (A && a.name !== b.name); }, 'var(--ink)', 1.1, 1);
	if (Y > 1834) ln((a, b) => a === b ? s.city(a) : s.city(a) !== s.city(b), 'var(--ink)', 1.3, .9);
	ln((a, b) => { const A = s.new(a), B = s.new(b); return a === b ? A : A !== B; }, 'var(--red)', 2.2, 1);
	return { fills, lines };
}

// the legend for the steps before amalgamation; the title screen and 1998 have none
export function legendFor(s) {
	const Y = s.Y, L = [];
	if (Y > 1834) L.push(['var(--city)', s.from > Y ? 'City of Toronto' : `City of Toronto before ${Y}`]);
	if (AREAS.some(s.new)) L.push(['new', Y === 1834 ? 'City of Toronto, 1834' : THROUGH[Y] ? `Joined the city, ${yearLabel(Y)}` : `Joined the city in ${Y}`]);
	if (MERGED[Y]) L.push(['var(--merge)', Y === 1974 ? 'Moved from Pickering into Scarborough' : 'Merged into another member']);
	if (Y >= 1954) L.push(['var(--metro)', 'Other members of Metro'], ['pencil', 'Boundary of Metro Toronto']);
	if (Y !== 1974) L.push(['limit', 'Today’s city limits']);
	return L;
}

// hand adjustments to where a newly joined piece's label lands, by year: [right, down] in screen px
const NUDGE = { 1887: { Rosedale: [25, 14] }, 1893: { 'Lake Shore Road': [0, -16] } };

// other hand adjustments, by year and piece name. hide: leave the name off; must: show it even in a crowd;
// place: set a new piece's label 'above' or 'below' its area, or to the 'left' or 'right' of it; numberOnly: the circled number without the name
const TWEAKS = {
	1888: {
		Rosedale: { hide: true },
		'Strip North of Queen St.': { hide: true },
		'Brockton (including High Park)': { must: true },
		Sunnyside: { place: 'below' },
		'N. of Bloor & W. of Bathurst Sts.': { place: 'center' }, // over its area at every size
		'Poplar Plains Road': { place: 'left', numberOnly: true }
	},
	1889: {
		'Brockton (including High Park)': { top: '1884', must: true },
		Sunnyside: { top: '1888', must: true },
		'Poplar Plains Road': { hide: true },
		'Walker & Woodlawn Avenues': { hide: true },
		'Strip North of Queen St.': { hide: true }
	},
	1890: {
		'Greenwood Side Line': { place: 'above' }
	},
	1893: {
		'Poplar Plains Road': { hide: true },
		'Lake Shore Road': { place: 'below' },
		'Walker & Woodlawn Avenues': { hide: true },
		'Strip North of Queen St.': { hide: true }
	},
	1903: {
		'Walker & Woodlawn Avenues': { hide: true },
		'Lake Shore Road': { hide: true },
		'Poplar Plains Road': { hide: true }
	},
	1905: {
		'Walker & Woodlawn Avenues': { hide: true },
		'Lake Shore Road': { hide: true },
		'Strip North of Queen St.': { hide: true },
		'Poplar Plains Road': { hide: true },
		'Summerhill Ave.': { hide: true }
	},
	1906: {
		Rosedale: { top: '1887', must: true },
		'Strip North of Queen St.': { hide: true },
		'Lake Shore Road': { hide: true },
		'Walker & Woodlawn Avenues': { hide: true },
		'Poplar Plains Road': { hide: true },
		'Summerhill Ave.': { hide: true }
	},
	1907: {
		'Annex West of Avenue Road': { place: 'center', nudge: [-7, 0] },
		'Avenue Road': { pid: 17, place: 'spot', spot: [0.69, 0.29], must: true } // just above the step in its outline
	},
	1908: {
		'Greenwood Side Line': { hide: true },
		'Annex West of Avenue Road': { hide: true },
		'Avenue Road': { hide: true },
		'Poplar Plains Road': { hide: true },
		'Summerhill Ave.': { hide: true },
		'Lake Shore Road': { hide: true },
		'Walker & Woodlawn Avenues': { hide: true },
		'Strip North of Queen St.': { hide: true },
		'Baldwin Estate': { place: 'above', nudge: [-16, 0] }, // nudged clear of Deer Park's outline
		'Deer Park': { place: 'center', spot: [.42, .5] },
		'East Toronto': { place: 'center', spot: [.44, .26] } // the middle of its main block, above the tail to the lake
	},
	1909: {
		'East Toronto': { pid: 22, place: 'center', spot: [.44, .26] }
	},
	1910: {
		'West Toronto': { pid: 24, place: 'center', spot: [.35, .62] },            // within its own area, west of Dovercourt
		'Wychwood and Bracondale': { minWidth: 1600 },                            // left off narrower screens, where it crowds
		'East Toronto': { pid: 22, place: 'center', spot: [.44, .26] }
	},
	1967: {
		'Forest Hill': { place: 'centroid' },
		Swansea: { place: 'centroid' }
	},
	1921: {
		'Davies Estate': { place: 'above' },
		'Annette St., N. Side': { place: 'above' }, // 37 and 38 share a west end: one above, one to the left
		'Runnymede Road, W. Side': { place: 'left' },
		'Forest Hill': { place: 'left' },
		'Bayview Ave. (street only)': { place: 'right' },
		'Belt Line Railway': { place: 'right', nudge: [-13, -16] },
		'Lake Shore Bridge Approach': { place: 'left' },
		'Nursewood Rd.': { place: 'right' }
	},
	1920: {
		'S. Side Bloor St. W. (Swansea)': { text: 'S. Side Bloor St. W.', sub: '(Swansea)', place: 'below', nudge: [-10, 0] }
	},
	1914: {
		'Moore Park': { pid: 31, place: 'center' },
		'East Toronto': { pid: 22, place: 'center', spot: [.44, .26] }
	},
	1912: {
		'Moore Park': { place: 'center' },
		'Deer Park': { hide: true }, // no room beside Moore Park
		'East Toronto': { pid: 22, place: 'center', spot: [.44, .26] }
	}
};

// phones only: where particular numbers sit, by year and number, relative to their own areas
export const PHONE_TWEAKS = {
	1887: { 5: { place: 'above', nudge: undefined }, 6: { place: 'above' } },
	1888: { 9: { place: 'left', nudge: [0, -9] }, 10: { place: 'centroid' } },
	1906: { 18: { place: 'above' } },
	1907: { 19: { place: 'left', nudge: undefined } }
};
// phones only: the members still named on the 1967 and 1974 maps, beside the numbers
export const PHONE_NAMES = ['City of Toronto', 'Etobicoke', 'North York', 'Scarborough', 'East York', 'York'];

// years where only these older areas are named (the new pieces are always labelled)
const ONLY = {
	1909: ['City and Liberties', 'Sunnyside', 'Brockton (including High Park)', 'Parkdale', 'N. of Bloor & W. of Bathurst Sts.', 'Yorkville', 'Deer Park', 'Riverdale', 'East Toronto']
};
ONLY[1910] = [...ONLY[1909], 'Wychwood and Bracondale', 'West Toronto', 'Midway', 'Balmy Beach'];
ONLY[1912] = [...ONLY[1910], 'Dovercourt and Earlscourt'];
ONLY[1914] = [...ONLY[1912].filter(n => n !== 'Deer Park'), 'North Toronto', 'Moore Park'];
// eight of the larger older areas
ONLY[1920] = ['City and Liberties', 'North Toronto', 'West Toronto', 'Midway', 'Riverdale', 'N. of Bloor & W. of Bathurst Sts.', 'Dovercourt and Earlscourt', 'Parkdale'];
ONLY[1921] = [...ONLY[1920], 'Deer Park', 'Yorkville'];

// pieces better known by another name than the one in the data: the map shows that name, with the data's name under it
const KNOWN_AS = { 'N. of Bloor & W. of Bathurst Sts.': 'Seaton Village' };

// on the map, the original city is dated wherever it is named, and an "(including ...)" note goes on a row of its own
const tidy = (labels) => labels.map((l) => {
	if (l.text === 'City and Liberties') return { ...l, top: '1834' };
	if (KNOWN_AS[l.text]) return { ...l, text: KNOWN_AS[l.text], sub: `(${l.text})` };
	const note = l.text.match(/^(.*?) (\(including .*\))$/);
	return note ? { ...l, text: note[1], sub: note[2] } : l;
});

/* ---------- map labels: what joined, as the 1967 map does it (a red circled number, then the name) ---------- */
export function labelsFor(s) {
	const Y = s.Y, out = [];
	if (s.intro) return [
		{ text: 'City and Liberties', top: '1834', at: AREAS.find(g => g.city_year === 1834).label, cls: 'new', must: true },
		{ text: 'City of Toronto', sub: 'today’s limits', pxy: path.centroid(ALLF), cls: 'today', must: true }];
	if (Y === 1998) {
		d3.groups(AREAS, g => g.muni_1967).forEach(([m]) => out.push({ text: m === 'Toronto' ? 'Old City of Toronto' : m, at: X.labels.muni1967[m], cls: 'member', must: true }));
		return tidy(out);
	}
	AREAS.filter(s.new).sort((a, b) => b.area_km2 - a.area_km2).forEach(g => out.push({
		num: g.id, pid: g.id, text: /^Pt\. Humber/.test(g.name) ? 'Part of Humber Bay and Lake West of Island' : g.name,
		at: g.label, cls: 'new', must: true, nudge: NUDGE[Y]?.[g.name], numberOnly: !!THROUGH[Y], ...TWEAKS[Y]?.[g.name] })); // a run of years: numbers only, keyed to the table
	(MERGED[Y] || []).forEach((n, i) => { const g = AREAS.find(a => a.name === n);
		// numbered ones leave out where they went: the table says it
		const mark = MERGED_FROM[Y] ? { num: MERGED_FROM[Y] + i, merged: true } : { sub: 'into ' + (Y === 1974 ? 'Scarborough' : g.muni_1967) };
		out.push({ text: n, ...mark, at: g.label, cls: 'new', must: true }); });
	if (Y >= 1954) {
		const key = Y < 1967 ? 'muni_1954' : 'muni_1967', k = Y < 1967 ? 'muni1954' : 'muni1967';
		const all = Y === 1954; // the year Metro began: every one of its 13 members is named, on a leader line if need be
		out.push({ text: 'City of Toronto', at: X.labels.muni1954['City of Toronto'], cls: 'member', must: true });
		[...new Set(AREAS.filter(s.metro).map(g => g[key]))].map(n => ({ n, a: land(g => g[key] === n) })).sort((p, q) => q.a - p.a)
			.forEach(({ n }) => out.push({ text: n, at: X.labels[k][n], cls: 'member', must: all, far: all }));
	} else {
		AREAS.filter(s.city).filter(g => !/^Pt\. Humber/.test(g.name))
			.sort((a, b) => (b.name === 'Sunnyside') - (a.name === 'Sunnyside') || b.area_km2 - a.area_km2)
			.filter(g => !TWEAKS[Y]?.[g.name]?.hide && (!ONLY[Y] || ONLY[Y].includes(g.name)))
			.forEach(g => out.push({ text: g.name, at: g.label, cls: '', must: !!ONLY[Y], ...TWEAKS[Y]?.[g.name] }));
	}
	return tidy(out);
}
