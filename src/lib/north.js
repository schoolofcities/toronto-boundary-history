/* the north arrow points to true north on this turned map: true north is 1.12 deg west of the UTM grid's north at Toronto,
   and the arrow as drawn on the 1967 map already leans 13.97 deg clockwise */
import { projection } from './atlas.js';

const c = [630000, 4840000];
const r = (-1.12 * Math.PI) / 180;
const a = projection(c);
const b = projection([c[0] + 1000 * Math.sin(r), c[1] + 1000 * Math.cos(r)]);
const north = (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI; // degrees clockwise from straight up on screen

export const TRUE_NORTH = north;
export const NORTH_ROTATION = (north - 13.97).toFixed(2);
