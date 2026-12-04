import { format } from 'd3';

export const f1 = format(',.1f');
const f2 = format('.2f');
const f3 = format('.3f');
// the 1920-1954 pieces are only a few hundredths of a km²
export const km = (v) => (v < 0.1 ? f3(v) : v < 1 ? f2(v) : f1(v));

const MON = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
export const dayOf = (d) => (/^\d{4}-\d\d-\d\d$/.test(d) ? `${MON[+d.slice(5, 7) - 1]} ${+d.slice(8)}` : '');
