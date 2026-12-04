// the table in each step: what joined, laid out like the list on the 1967 map
import * as d3 from 'd3';
import { AREAS, land, byName } from './atlas.js';
import { f1, km, dayOf } from './format.js';
import { state, MERGED, MERGED_FROM, THROUGH, KIND54 } from './years.js';

// pieces joining the city that year are set in red
const joinRow = (g, withYear) => ({ badge: g.id, name: g.name, mid: dayOf(g.city_date) + (withYear ? `, ${g.city_year}` : ''), midClass: 'dt', km: '+' + km(g.area_km2), red: true });

export function ledger(Y) {
	const s = state(Y);
	const cityNow = land((g) => g.city_year <= s.end);
	const cityRow = { label: 'City of Toronto', value: `${f1(cityNow)} km²` };
	const metroRow = (year) => ({ label: 'Metro Toronto', value: `${f1(land((g) => g.metro_year <= year))} km²` });
	const joined = ['', 'Joined the city', Y === 1834 ? 'Incorporated' : 'Date'];

	if (Y < 1954 || Y === 1967) {
		const rows = AREAS.filter(s.new).sort((a, b) => a.id - b.id).map((g) => joinRow(g, !!THROUGH[Y]))
			.map((r) => (Y === 1834 ? { ...r, km: r.km.replace('+', '') } : r)); // the first city is not an addition
		if (Y === 1967) {
			// headings but no total: every row says when it merged and into what, and each figure carries its unit
			const into = (g) => `${dayOf(AREAS.find(s.new).city_date)}, into ${g.muni_1967}`;
			const all = [
				...AREAS.filter(s.new).sort((a, b) => a.id - b.id).map((g) => ({ ...joinRow(g), mid: into(g), km: `+${km(g.area_km2)} km²` })),
				...MERGED[1967].map((n, i) => ({ badge: MERGED_FROM[1967] + i, merged: true, tone: 'gone', name: n, mid: into(byName(n)), midClass: 'dt', km: `${km(byName(n).area_km2)} km²` }))
			];
			return { head: ['', 'Former member', 'Joined'], last: 'Land', rows: all, foot: [] };
		}
		const foot = Y === 1834 ? [] : [cityRow];
		return { head: joined, rows, foot };
	}

	if (Y === 1954) {
		const members = d3.groups(AREAS.filter((g) => g.metro_year <= 1954), (g) => g.muni_1954)
			.map(([n, gs]) => ({ n, a: d3.sum(gs, (g) => g.area_km2) }))
			.sort((p, q) => p.n.localeCompare(q.n));
		const rows = members.map((m) => ({ tone: m.n === 'City of Toronto' ? 'city' : 'metro', name: m.n, mid: KIND54[m.n] || '', midClass: 'dt', km: f1(m.a) }));
		// no first column or column headings here: the Metro total heads the table, and each row is tinted in its colour on the map
		return { plain: true, top: metroRow(1954), rows, foot: [] };
	}

	if (Y === 1974) {
		const g = byName('West Rouge');
		return {
			head: ['', 'Moved', 'From, into'],
			rows: [{ badge: MERGED_FROM[1974], merged: true, tone: 'gone', name: 'West Rouge', mid: 'Pickering, into Scarborough', midClass: 'dt', km: '+' + f1(g.area_km2) }],
			foot: [metroRow(1974)]
		};
	}

	const six = d3.groups(AREAS, (g) => g.muni_1967)
		.map(([n, gs]) => ({ n, a: d3.sum(gs, (g) => g.area_km2) }))
		.sort((p, q) => (p.n !== 'Toronto') - (q.n !== 'Toronto') || q.a - p.a);
	return {
		head: ['', 'Amalgamated', ''],
		rows: six.map((m) => ({ name: m.n === 'Toronto' ? 'City of Toronto (old)' : m.n, km: f1(m.a) })),
		foot: [cityRow]
	};
}
