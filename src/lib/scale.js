/* The story was designed on a 1920 px wide screen. On narrower ones its text, timeline lettering and map labels shrink
   in step with the width, down to 85% at 1280 px and below. Narrow screens (phones) have their own sizes in app.css.
   Sets --ts on the page, which app.css and mapController.js use, and returns it. */
export const narrow = () => matchMedia('(max-width: 900px)').matches; // the phone layout, as in app.css

export function textScale() {
	const w = document.documentElement.clientWidth;
	const ts = narrow() ? 1 : Math.min(1, Math.max(0.85, 0.85 + ((w - 1280) / 640) * 0.15));
	document.documentElement.style.setProperty('--ts', ts.toFixed(3));
	return +ts.toFixed(3);
}
