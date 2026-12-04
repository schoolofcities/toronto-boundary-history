import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const dev = process.argv.includes('dev');

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({ pages: 'build', assets: 'build' }),
		// the folder the site is served from on GitHub Pages. If it moves, change this and SITE in +page.svelte
		paths: { base: dev ? '' : '/toronto-boundary-history' }
	}
};

export default config;
