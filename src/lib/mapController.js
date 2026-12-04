/* The map: the layers inside <g id="cam"> (zoomed and panned as one), the labels laid over it and the scale bar.
	 Drawn with d3, since the fills crossfade and the view flies between years. */
import * as d3 from 'd3';
import 'd3-transition'; // adds .transition() and .interrupt() to selections; without this line the production build drops them
import { AREAS, X, feature, mesh, merge, path, projection } from './atlas.js';
import { state, shapes, labelsFor, EDGES, PHONE_TWEAKS, PHONE_NAMES } from './years.js';
import { narrow, textScale } from './scale.js';

export function createMap(els, onState) {
	const svg = d3.select(els.map), cam = d3.select(els.cam), lab = d3.select(els.labels), col = els.col;
	const PHONE_SCALE = .8;
	let W = 800, H = 600, view = null, cur = null, ts = 1;
	// an element's box in the map's own units (the map is drawn at 1/ts of its size on screen, then shrunk by ts)
	const boxOf = (el) => {
		const r = el.getBoundingClientRect(), c = col.getBoundingClientRect(), x = (r.left - c.left) / ts, y = (r.top - c.top) / ts;
		return { x, y, w: r.width / ts, h: r.height / ts };
	};
	const STATES = {}, SHAPES = {};

	cam.selectAll('*').remove();
	// a yellow hatch, kept the same fineness on screen at any zoom (see applyView)
	const hatch = cam.append('defs').append('pattern').attr('id', 'hatch-city').attr('patternUnits', 'userSpaceOnUse').attr('width', 6).attr('height', 6);
	hatch.append('rect').attr('width', 6).attr('height', 6).attr('fill', '#FCEBBB');
	hatch.append('rect').attr('width', 2.8).attr('height', 6).attr('fill', '#F1C03C');
	cam.append('path').attr('d', path(X.lake)).attr('fill', 'var(--lake)');
	const fillHost = cam.append('g');
	cam.append('path').attr('d', path(X.lakeTrue)).attr('fill', 'var(--lake)').attr('fill-opacity', .8);           // water inside the limits reads as lake
	cam.append('path').attr('d', path(X.shore.geometry)).attr('fill', 'none').attr('stroke', 'var(--blue-pencil)').attr('stroke-width', 2.2).attr('stroke-opacity', .7);
	const limits = cam.append('path').attr('d', path(mesh((a, b) => a === b))).attr('fill', 'none')
		.attr('stroke', 'var(--ink)').attr('stroke-width', 1.2).attr('stroke-dasharray', '9 3 2 3');                        // the map's "boundary of city" line
	const lineHost = cam.append('g');

	function crossfade(host, items, set, dur) {
		host.selectAll('g.layer').interrupt().transition().duration(dur).attr('opacity', 0).remove();
		const g = host.append('g').attr('class', 'layer').attr('opacity', dur ? 0 : 1);
		items.forEach(it => set(g.append('path').attr('d', it.d), it));
		if (dur) g.transition().duration(dur).attr('opacity', 1);
	}
	function frame() {
		const lg = boxOf(col.querySelector('.legend'));
		if (narrow()) {
			return { l: 10, t: lg.y + lg.h + 8, r: W - 10, b: H - 36 };
		}
		// on short screens a long legend would sit on the map, so the map stops above it
		return { l: 40, t: H < 800 ? 40 : 80, r: W - 40, b: H < 800 && lg.h ? Math.min(H - 60, lg.y - 4) : H - 60 };
	}
	function targetView(s) {
		let [[x0, y0], [x1, y1]] = path.bounds(merge(s.view)), pad = s.pad;
		const R = frame();
		if (s.zoom) {   // at least s.span across, centred on what joined
			const [[a0, b0], [a1, b1]] = path.bounds(merge(s.new)), m = s.span * projection.scale() / 2, cx = (a0 + a1) / 2, cy = (b0 + b1) / 2;
			const hw = Math.max((a1 - a0) * .65, m), hh = Math.max((b1 - b0) * .65, m);
			[x0, y0, x1, y1, pad] = [cx - hw, cy - hh, cx + hw, cy + hh, 1];
		}
		const k = Math.min((R.r - R.l) / ((x1 - x0) * pad), (R.b - R.t) / ((y1 - y0) * pad));
		return [(x0 + x1) / 2 - ((R.l + R.r) / 2 - W / 2) / k, (y0 + y1) / 2 - ((R.t + R.b) / 2 - H / 2) / k, W / k];
	}
	function applyView(v) { view = v; const k = W / v[2]; cam.attr('transform', `translate(${W / 2 - v[0] * k},${H / 2 - v[1] * k}) scale(${k})`); hatch.attr('patternTransform', `scale(${1 / k}) rotate(45)`); drawScale(); }

	/* scale bar: always whole kilometres, and even ones (2, 4, 6, 8 ...) so the halfway label is a whole number too; 1 km is the one
		 exception and the smallest. The longest of these that comes out 170 px or less at the current zoom, in four alternating blocks */
	const sbar = d3.select(els.scalebar);
	function drawScale() {
		const ppm = (W / view[2]) * projection.scale();          // screen pixels per metre
		const km = [30, 24, 20, 16, 12, 10, 8, 6, 4, 2, 1].find(k => k * 1000 * ppm <= 170) || 1, L = km * 1000, len = L * ppm, x0 = 6, y0 = 8;
		const lab = m => `${m / 1000}`;                           // 0, 0.5, 1 ... or 0, 3, 6
		sbar.selectAll('*').remove();
		d3.range(4).forEach(i => sbar.append('rect').attr('class', 'seg').attr('x', x0 + i * len / 4).attr('y', y0).attr('width', len / 4).attr('height', 6)
			.attr('fill', i % 2 ? 'var(--paper)' : 'var(--ink)'));
		[0, L / 2, L].forEach((m, i) => sbar.append('text').attr('x', x0 + m * ppm).attr('y', y0 + 20).attr('text-anchor', i ? (i === 2 ? 'end' : 'middle') : 'start')
			.text(lab(m) + (i === 2 ? ' km' : '')));
		sbar.attr('width', x0 * 2 + len);
	}

	const toScreen = ([x, y]) => { const k = W / view[2]; return [(x - view[0]) * k + W / 2, (y - view[1]) * k + H / 2]; };

	const ctx = document.createElement('canvas').getContext('2d');
	const tw = (t, size, weight, ls) => (ctx.font = `${weight} ${size}px Oswald`, ctx.measureText(t.toUpperCase()).width + t.length * size * ls);
	const MEASURE = { new: [13, 600, .08], member: [13, 400, .16], today: [16, 600, .18], '': [11.5, 400, .08] };
	/* pixels covered by one piece on screen (its fill), as a mask, plus its screen bounding box: used to keep a label from covering most of a small piece */
	function pieceMask(pid) {
		const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
		const g = cv.getContext('2d'), k = W / view[2], f = feature(pid);
		g.setTransform(k, 0, 0, k, W / 2 - view[0] * k, H / 2 - view[1] * k);
		g.beginPath(); d3.geoPath(projection, g)(f); g.fillStyle = '#000'; g.fill();
		const m = g.getImageData(0, 0, W, H).data, [[x0, y0], [x1, y1]] = path.bounds(f), a = toScreen([x0, y0]), b = toScreen([x1, y1]);
		return { m, x0: a[0], y0: a[1], x1: b[0], y1: b[1], area: 0 };
	}
	// the share of the piece lying under a label box (sampled every 2 px)
	function covered(pm, bx) {
		let n = 0, c = 0;
		for (let y = Math.max(0, pm.y0 | 0); y < Math.min(H, pm.y1 + 1); y += 2) for (let x = Math.max(0, pm.x0 | 0); x < Math.min(W, pm.x1 + 1); x += 2) {
			if (pm.m[(y * W + x) * 4 + 3] < 128) continue;
			n++; if (x >= bx.x && x <= bx.x + bx.w && y >= bx.y && y <= bx.y + bx.h) c++;
		}
		return n ? c / n : 0;
	}

	// the outline of the 1834 city between two points on it (the shorter way round), in screen pixels
	function outline([from, to]) {
		const g = feature(AREAS.find((a) => a.city_year === 1834).id).geometry;
		const ring = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p[0]).sort((a, b) => b.length - a.length)[0].slice(0, -1);
		const near = (p) => d3.leastIndex(ring, (q) => Math.hypot(q[0] - p[0], q[1] - p[1]));
		const i = near(from), j = near(to), n = ring.length;
		const walk = (step) => { const out = [ring[i]]; for (let k = i; k !== j;) out.push(ring[(k = (k + step + n) % n)]); return out; };
		const [a, b] = [walk(1), walk(-1)];
		return (a.length < b.length ? a : b).map((p) => toScreen(projection(p)));
	}

	// a name that bends with its edge (the Don River): the outline is evened out so the letters do not jam in the tight
	// bends, run on straight at both ends so the whole name fits at small sizes, and set just outside the city
	function curvedLabel(e) {
		const pts = outline(e.seg);
		const raw = document.createElementNS('http://www.w3.org/2000/svg', 'path');
		raw.setAttribute('d', d3.line()(pts));
		const L = raw.getTotalLength(), step = 2, count = Math.max(2, Math.round(L / step));
		const even = d3.range(count + 1).map((k) => { const p = raw.getPointAtLength((k * L) / count); return [p.x, p.y]; });
		const r = Math.max(3, Math.round(count * 0.2));
		const smooth = even.map((_, k) => {
			const m = Math.min(r, k, count - k), part = even.slice(k - m, k + m + 1);
			return [d3.mean(part, (p) => p[0]), d3.mean(part, (p) => p[1])];
		});
		const [a, b] = [smooth[0], smooth[count]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], run = 60;
		const line = [[a[0] - run * u[0], a[1] - run * u[1]], ...smooth, [b[0] + run * u[0], b[1] + run * u[1]]];
		// reading north to south, the letters stand on the east side of the line: shift it that way, just far enough that
		// the evened-out line clears the river's eastward bends
		const clear = d3.max(even, (p, k) => p[0] - smooth[k][0]) + 4;
		const shifted = line.map(([x, y]) => [x + clear, y]);
		lab.append('path').attr('id', 'edge-curve').attr('d', d3.line().curve(d3.curveBasis)(shifted)).attr('fill', 'none');
		const w = tw(e.text, 12, 500, .14);
		const text = lab.append('text').attr('class', 'lab edge');
		const along = text.append('textPath').attr('href', '#edge-curve').text(e.text);
		// centred on the river; where the river is shorter on screen than its name, the name ends at the river's south end
		// and runs on past its north end, so it never crosses Queen St
		const total = lab.select('#edge-curve').node().getTotalLength(), used = along.node().getComputedTextLength();
		const end = Math.min(total / 2 + used / 2, total - run - 2);
		along.attr('startOffset', end - used);
		const at = lab.select('#edge-curve').node().getPointAtLength(end - used / 2);
		return { x: at.x - 6, y: at.y - w / 2, w: 22, h: w };
	}

	// a name running along one edge of the 1834 city, just outside it; returns the screen box it takes up
	function edgeLabel(e) {
		if (e.curve && !narrow()) return curvedLabel(e); // phones set the Don's name straight
		const [a, b] = e.seg.map((p) => toScreen(projection(p)));
		const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		const utm = [(e.seg[0][0] + e.seg[1][0]) / 2, (e.seg[0][1] + e.seg[1][1]) / 2];
		const away = toScreen(projection([utm[0] + 1000 * e.out[0], utm[1] + 1000 * e.out[1]]));
		let angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
		if (angle > Math.PI / 2) angle -= Math.PI;
		if (angle <= -Math.PI / 2) angle += Math.PI;
		let n = [-Math.sin(angle), Math.cos(angle)];
		if (n[0] * (away[0] - mid[0]) + n[1] * (away[1] - mid[1]) < 0) n = [-n[0], -n[1]];
		const gap = e.gap ?? 13, len = tw(e.text, 12, 500, .14);
		const back = e.keepEnd ? Math.max(0, len - Math.hypot(b[0] - a[0], b[1] - a[1])) / 2 : 0;
		const x = mid[0] + gap * n[0] - back * Math.cos(angle), y = mid[1] + gap * n[1] - back * Math.sin(angle);
		lab.append('text').attr('class', 'lab edge').attr('text-anchor', 'middle').attr('dy', '.35em')
			.attr('transform', `translate(${x},${y}) rotate(${(angle * 180) / Math.PI})`).text(e.text);
		const c = Math.abs(Math.cos(angle)), q = Math.abs(Math.sin(angle));
		const w = len * c + 14 * q, h = len * q + 14 * c;
		return { x: x - w / 2, y: y - h / 2, w, h };
	}

	/* LAKE ONTARIO, spaced out and climbing to the right as on the 1967 map. It goes wherever the open lake outside today's limits has
		 room for it clear of everything already on the map, as near as it can to the lower middle; a small map gets it smaller, or not at all */
	function lakeLabel(placed, intro) {
		const [tx, ty] = intro ? [.64, .76] : [.55, .82]; // where the name would ideally sit, as shares of the map
		const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
		const g = cv.getContext('2d', { willReadFrequently: true }), k = W / view[2], draw = d3.geoPath(projection, g);
		g.setTransform(k, 0, 0, k, W / 2 - view[0] * k, H / 2 - view[1] * k);
		g.beginPath(); draw(X.lake); g.fillStyle = '#000'; g.fill();
		g.globalCompositeOperation = 'destination-out';
		g.beginPath(); draw(merge(() => true)); g.fill();
		const water = g.getImageData(0, 0, W, H).data;
		const text = 'LAKE ONTARIO', angle = -17, rad = (angle * Math.PI) / 180, c = Math.cos(rad), q = Math.sin(rad), pad = 7;
		const free = (x, y) => x >= 2 && y >= 2 && x < W - 2 && y < H - 2 && water[((y | 0) * W + (x | 0)) * 4 + 3] > 200 &&
			!placed.some(o => x > o.x - 4 && x < o.x + o.w + 4 && y > o.y - 4 && y < o.y + o.h + 4);
		for (const [size, ls] of [[17, .55], [14, .45], [11, .35]]) {
			const len = tw(text, size, 500, ls) - size * ls; // no spacing after the last letter
			const fits = (cx, cy) => d3.range(-len / 2 - pad, len / 2 + pad + 1, 6).every(u =>
				[-size / 2 - pad, 0, size / 2 + pad].every(v => free(cx + u * c - v * q, cy + u * q + v * c)));
			let best = null, score = Infinity;
			for (let y = 10; y < H; y += 8) for (let x = 10; x < W; x += 8) {
				const d = Math.hypot(x - W * tx, y - H * ty);
				if (d < score && fits(x, y)) { best = [x, y]; score = d; }
			}
			if (!best) continue;
			lab.append('text').attr('class', 'lab lakename').attr('text-anchor', 'middle').attr('dy', '.35em')
				.attr('transform', `translate(${best[0]},${best[1]}) rotate(${angle})`)
				.style('font-size', `${size}px`).style('letter-spacing', `${ls}em`).attr('dx', `${ls / 2}em`).text(text);
			return;
		}
	}

	function drawLabels(s) {
		lab.selectAll('*').remove();
		const placed = ['.legend', '.mapdeco', '.mrail'].map(q => boxOf(col.querySelector(q))).filter(b => b.w);
		const hit = b => placed.some(o => !(b.x + b.w + 3 < o.x || o.x + o.w + 3 < b.x || b.y + b.h + 2 < o.y || o.y + o.h + 2 < b.y));
		// on phones, from 1884 the numbered maps carry the circled numbers and the original city's name, and nothing else
		// (1954 and 1998 have no numbers, so they keep their names)
		const bare = narrow() && s.Y >= 1884 && s.Y < 1998 && s.Y !== 1954;
		if (!bare) placed.push(...(EDGES[s.Y] || []).map(edgeLabel));
		// labels with a set place go down first, so the others fit around them
		const named = (d) => d.text === 'City and Liberties' || (s.Y >= 1967 && d.cls === 'member' && PHONE_NAMES.includes(d.text));
		const wanted = !bare ? labelsFor(s) : labelsFor(s).filter((d) => d.num || named(d))
			.map((d) => (d.num ? { ...d, numberOnly: true, ...PHONE_TWEAKS[s.Y]?.[d.num] } : { ...d, must: true }));
		if (bare && !wanted.some((d) => d.text === 'City and Liberties') && s.Y < 1954) {
			wanted.push({ text: 'City and Liberties', top: '1834', at: AREAS.find((g) => g.city_year === 1834).label, cls: '', must: true });
		}
		const queue = wanted.sort((a, b) => !!b.place - !!a.place);
		for (const d of queue) {
			if (d.minWidth && document.documentElement.clientWidth < d.minWidth) continue;
			const [ax, ay] = toScreen(d.pxy || projection(d.at)), [sz, wt, ls] = MEASURE[d.cls];
			const w = d.numberOnly ? 22 : Math.max(tw(d.text, sz, wt, ls), d.sub ? tw(d.sub, 11, 400, .1) : 0, d.top ? tw(d.top, 11, 400, .1) : 0, d.num ? 24 : 0) + 6;
			const h = d.numberOnly ? 22 : (d.num ? 24 : 0) + (d.cls === 'new' ? 16 : 15) + (d.sub ? 13 : 0) + (d.top ? 13 : 0);
			let box = null, moved = false;
			const pm = d.pid ? pieceMask(d.pid) : null;
			if (pm && d.place) {
				const gap = 4;
				const mx = (pm.x0 + pm.x1) / 2, my = (pm.y0 + pm.y1) / 2;
				const [fx, fy] = d.spot || [.5, .5]; // spot: a point in the area's box, as shares of its width and height, for 'spot' (label bottom) and 'center' (label middle)
				const [gx, gy] = d.place === 'centroid' ? toScreen(path.centroid(feature(d.pid))) : [0, 0];
				const [x, y] = { centroid: [gx - w / 2, gy - h / 2], spot: [pm.x0 + fx * (pm.x1 - pm.x0) - w / 2, pm.y0 + fy * (pm.y1 - pm.y0) - gap - h], center: [pm.x0 + fx * (pm.x1 - pm.x0) - w / 2, pm.y0 + fy * (pm.y1 - pm.y0) - h / 2], above: [mx - w / 2, pm.y0 - gap - h], below: [mx - w / 2, pm.y1 + gap], left: [pm.x0 - gap - w, my - h / 2], right: [pm.x1 + gap, my - h / 2] }[d.place];
				box = { x, y, w, h };
			} else if (pm) {   // would this label cover most of the piece? then set it just above the piece, else below, else to a side
				const here = { x: ax - w / 2, y: ay - h / 2, w, h };
				if (covered(pm, here) > 0.5) {
					const mx = (pm.x0 + pm.x1) / 2, my = (pm.y0 + pm.y1) / 2, gap = 5;
					const tries = [{ x: mx - w / 2, y: pm.y0 - gap - h }, { x: mx - w / 2, y: pm.y1 + gap },
												 { x: pm.x1 + gap, y: my - h / 2 }, { x: pm.x0 - gap - w, y: my - h / 2 }].map(b => ({ ...b, w, h }));
					box = tries.find(b => b.x >= 4 && b.y >= 4 && b.x + w <= W - 4 && b.y + h <= H - 4 && !hit(b)) || null;
				}
			}
			// `far`: a name that must appear goes as far out as it takes, on a leader line
			for (const r of box ? [] : d.must ? [0, 26, 40, 56, 74, 94, ...(d.far ? [114, 136, 160, 188, 220] : [])] : [0]) {
				for (const a of r ? d3.range(16).map(i => i * Math.PI / 8) : [0]) {
					const b = { x: ax + Math.cos(a) * r - w / 2, y: ay + Math.sin(a) * r - h / 2, w, h };
					if (b.x < 4 || b.y < 4 || b.x + w > W - 4 || b.y + h > H - 4 || hit(b)) continue;
					box = b; moved = r > 0; break;
				}
				if (box) break;
			}
			if (!box) {   // no room for a numbered name: try again at the end with the circled number alone, which the table names
				if (d.num && !d.numberOnly) queue.push({ ...d, numberOnly: true });
				continue;
			}
			if (d.nudge) box = { ...box, x: box.x + d.nudge[0], y: box.y + d.nudge[1] };
			if (d.place) box = { ...box, x: Math.max(4, Math.min(box.x, W - 4 - w)) }; // kept on screen sideways
			placed.push(box);
			const cx = box.x + w / 2;
			let y = box.y;
			if (moved) lab.append('line').attr('class', `leader ${d.merged ? 'merged' : d.cls}`).attr('x1', ax).attr('y1', ay)
				.attr('x2', Math.max(box.x, Math.min(ax, box.x + w))).attr('y2', Math.max(box.y, Math.min(ay, box.y + h)));
			if (d.num) {
				lab.append('circle').attr('class', d.merged ? 'numc merged' : 'numc').attr('cx', cx).attr('cy', y + 11).attr('r', 10.5);
				lab.append('text').attr('class', d.merged ? 'numt merged' : 'numt').attr('x', cx).attr('y', y + 15).attr('text-anchor', 'middle').text(d.num);
				y += 24;
			}
			if (d.numberOnly) continue;
			if (d.top) {
				lab.append('text').attr('class', d.cls ? 'lab dt' : 'lab').attr('x', cx).attr('y', y + 12).attr('text-anchor', 'middle').text(d.top);
				y += 13;
			}
			lab.append('text').attr('class', 'lab ' + d.cls + (d.merged ? ' merged' : '')).attr('x', cx).attr('y', y + 12).attr('text-anchor', 'middle').text(d.text);
			if (d.sub) lab.append('text').attr('class', d.cls === 'today' ? 'lab tsub' : d.cls ? 'lab dt' : 'lab').attr('x', cx).attr('y', y + 25).attr('text-anchor', 'middle').text(d.sub);
		}
		lakeLabel(placed, s.intro);
	}

	function go(Y, instant) {
		if (Y === cur && !instant) return;
		cur = Y;
		const s = STATES[Y] || (STATES[Y] = state(Y)), S = SHAPES[Y] || (SHAPES[Y] = shapes(s));
		const dur = instant ? 0 : 600;
		crossfade(fillHost, S.fills, (p, it) => p.attr('fill', it.fill), dur);
		crossfade(lineHost, S.lines, (p, it) => p.attr('fill', 'none').attr('stroke', it.stroke).attr('stroke-width', it.w).attr('stroke-opacity', it.o)
			.attr('stroke-linecap', 'round').attr('stroke-linejoin', 'round'), dur);
		limits.transition().duration(dur).attr('opacity', Y >= 1998 || Y === 0 ? 0 : 1);
		onState(s);   // the legend must be on the page before the view and labels are fitted around them
		const to = targetView(s);
		lab.classed('out', true);
		cam.interrupt('cam');
		const done = () => { applyView(to); drawLabels(s); lab.classed('out', false); };
		if (!view || instant || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
		const interp = d3.interpolateZoom(view, to);
		cam.transition('cam').duration(Math.max(650, Math.min(1500, interp.duration * .8))).ease(d3.easeCubicInOut)
			.tween('cam', () => t => applyView(interp(t))).on('end', done);
	}
	// tell the page how far down Steeles (the city's top edge) falls on the title screen's map, so the title can line up with it
	function alignTitle() {
		if (narrow()) return;
		const v = targetView(STATES[0] || (STATES[0] = state(0)));
		const cy0 = path.bounds(merge(() => true))[0][1];
		document.documentElement.style.setProperty('--steeles', `${((cy0 - v[1]) * (W / v[2]) + H / 2) * ts}px`);
	}

	function size(redraw = true) {
		ts = textScale();   // first: the columns' widths depend on it
		// on phones the whole map layer is drawn a fifth finer, so its names, numbers and leader lines all come out smaller
		if (narrow()) ts = PHONE_SCALE;
		// whole numbers: the masks used to place labels are canvases of this size, read pixel by pixel
		W = Math.round(col.clientWidth / ts); H = Math.round(col.clientHeight / ts);
		svg.attr('viewBox', `0 0 ${W} ${H}`); lab.attr('viewBox', `0 0 ${W} ${H}`);
		alignTitle();
		if (redraw && cur !== null) go(cur, true);
	}

	return { go, size, destroy: () => { cam.interrupt('cam'); cam.selectAll('*').interrupt(); } };
}
