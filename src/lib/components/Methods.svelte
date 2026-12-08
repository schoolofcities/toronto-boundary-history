<script>
	import geojson from '$lib/data/toronto-boundary-history-wgs84.geojson?url';
	import topojson from '$lib/data/toronto-boundary-history-wgs84.topojson?url';
	import logo from '$lib/assets/img/sofc-uoft-logo-black.svg';
	import { CITY_ICON, HOME_ICON } from '$lib/city-icon.js';

	const DOWNLOADS = [
		{ type: 'geojson', href: geojson },
		{ type: 'topojson', href: topojson }
	];

	const REPO = 'https://github.com/schoolofcities/toronto-boundary-history';
	const GITHUB_ICON = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z';

	const ENDS = [
		{ label: 'Home', icon: HOME_ICON, go: () => scrollTo({ top: 0, behavior: 'smooth' }) },
		{ label: 'Interactive map', icon: CITY_ICON, go: () => document.querySelector('#explore').scrollIntoView({ behavior: 'smooth' }) }
	];
</script>

<section class="methods">
	<div class="in">
		<h2>About this project</h2>

		<h3>Objectives</h3>
		<ol>
			<li>Assemble a complete topological dataset for Toronto's annexation and amalgamation history from 1834 to present day.</li>
			<li>Place it on interactive timeline and map to easily view the history and geography of how the city grew.</li>
		</ol>

		<h3>Why</h3>
		<p>This project stemmed out of a few unrelated asks for a consistent file of all of Toronto’s annexations and amalgamations, as well as my own liking of historical annexation maps:</p>
		<ul>
			<li>The City of Toronto’s <a target="_blank" rel="noopener" href="https://www.toronto.ca/ext/archives/s0727/s0727_it0122.jpg">annexation map of Jan. 1, 1967</a> (City of Toronto Archives, Series 727, Item 122), which numbers and dates each annexation. This page’s colours, lettering, City Hall drawing, and north arrow are taken from that map.</li>
			<li>The Civic Transportation Committee’s <a target="_blank" rel="noopener" href="https://upload.wikimedia.org/wikipedia/commons/1/1c/TorontoAnnexationHistory.jpg">annexation map of 1915</a> (Plate 1 in Volume II of R. C. Harris, F. A. Gaby, and E. L. Cousins, <a target="_blank" rel="noopener" href="https://maps.library.utoronto.ca/datapub/digital/HE_4509_T62_A4_V2/index.html"><i>Report to the Civic Transportation Committee on Radial Railway Entrances and Rapid Transit for the City of Toronto</i></a>, University of Toronto Map &amp; Data Library), which numbers and dates the original city and its annexations up to 1914 in a similar way.</li>
		</ul>

		<h3>Data sources</h3>
		<p>The map with all 61 areas was created via joining together several different data sources:</p>
		<ul>
			<li><b>1834 to 1967:</b> the city’s original limits and all 50 of its annexations, from the University of Toronto Map &amp; Data Library’s <a target="_blank" rel="noopener" href="https://mdl-data.library.utoronto.ca/items/show/123">City of Toronto Historical Annexation Boundaries</a>.</li>
			<li><b>1954 to 1966:</b> census subdivision boundaries from the 1951 Census of Canada were used to add in the boundaries for the members of Metro Toronto in 1954. The <a target="_blank" rel="noopener" href="http://geo2.scholarsportal.info/proxy.html?http:__giseditor.scholarsportal.info/details/view.html?uri=/NAP/OpenContent_CCRI_1951_Canada_series.xml&amp;show_as_standalone=true">boundary file</a> came from the Canadian Century Research Infrastructure via Scholars GeoPortal (also at <a target="_blank" rel="noopener" href="https://doi.org/10.7939/DVN/10454">doi:10.7939/DVN/10454</a>). The Weston boundary in the 1951 file was not precise, so I drew it by hand, referencing a map in <i>Perly’s Bluemap Atlas</i> I had on my bookshelf.</li>
			<li><b>1967 to 1997:</b> boundaries of the six former municipalities were sourced from <a target="_blank" rel="noopener" href="https://borealisdata.ca/dataset.xhtml?persistentId=doi:10.5683/SP4/5OJM21">1981 census subdivision geography files</a>. For the boundaries before the 1974 transfer of West Rouge, we subtracted out that area, based on comparing census tracts for <a target="_blank" rel="noopener" href="https://borealisdata.ca/dataset.xhtml?persistentId=doi:10.5683/SP4/DBVK6Q">1971</a> and <a target="_blank" rel="noopener" href="https://borealisdata.ca/dataset.xhtml?persistentId=doi:10.5683/SP4/VBANX1">1981</a> (before and after the transfer). The 1971 and 1981 boundaries were sourced from UNI-CEN.</li>
			<li><b>1998:</b> the City of Toronto’s official boundary, available as <a target="_blank" rel="noopener" href="https://open.toronto.ca/dataset/regional-municipal-boundary/">Regional Municipal Boundary</a> on the City’s open data portal.</li>
		</ul>

		<p>The boundaries from these sources were aligned to create a harmonious topology (i.e., no overlapping boundary lines).</p>

		<div class="downloads">
			{#each DOWNLOADS as d}
				<a class="download" href={d.href} download="toronto-boundary-history-wgs84.{d.type}" target="_blank" rel="noopener">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 V15 M7 10.5 L12 15.5 L17 10.5 M5 20 H19" /></svg>
					<span>Download boundaries as .{d.type}</span>
				</a>
			{/each}
		</div>

		<h3>Water and land area</h3>
		<p>Toronto’s official limits extend into Lake Ontario and the harbour. We did not trim the pieces to the shoreline, since the shoreline has moved a long way since 1834. Open water inside the limits went to whichever neighbouring piece was nearest.</p>
		<p>All areas are land only, based on the 2026 area of Lake Ontario (source: <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/relation/1206310">OpenStreetMap</a>). Land created by later lakefill therefore counts toward the earliest pieces.</p>
		<p>Our total of 636.5 km² is slightly larger than the City’s official figure of about 631 km², because we include rivers, streams, and ponds in our areas, excluding only Lake Ontario, and because shorelines are measured differently.</p>

		<h3>Dates and history</h3>
		<p>Names and dates for the annexations follow the <a target="_blank" rel="noopener" href="https://www.toronto.ca/ext/archives/s0727/s0727_it0122.jpg">1967 map</a>. In a few places this map differs from the Wikipedia article <a target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/Amalgamation_of_Toronto">Amalgamation of Toronto</a> (the map dates Rosedale to 1887 and North Rosedale to 1906, the reverse of Wikipedia, and gives a few dates a day or a week apart). We treat the 1967 map as correct for the names and dates of annexations.</p>
		<p>Note that in 1929 the city gave a tiny parcel, annexed in 1888, to Forest Hill. It returned with Forest Hill in 1967. This detail isn’t shown on the map directly, but is part of the Forest Hill annexation area.</p>

		<h3>How this site was built</h3>
		<p>This site is built with open source libraries, including <a target="_blank" rel="noopener" href="https://svelte.dev/">Svelte</a>, <a target="_blank" rel="noopener" href="https://d3js.org/">D3</a>, and <a target="_blank" rel="noopener" href="https://maplibre.org/">MapLibre</a>.</p>
		<p>AI was used to assist in generating code for web development, as well as to parse data and imagery from historical maps. All outputs were double checked.</p>

		<nav class="ends" aria-label="Links">
			{#each ENDS as end}
				<button type="button" onclick={end.go}>
					<svg viewBox="-9 -9 18 18" aria-hidden="true"><path d={end.icon} /></svg>
					{end.label}
				</button>
			{/each}
			<a href={REPO} target="_blank" rel="noopener">
				<svg class="solid" viewBox="-1 -1 18 18" aria-hidden="true"><path d={GITHUB_ICON} /></svg>
				GitHub
			</a>
		</nav>
	</div>
	<footer>
		<a target="_blank" rel="noopener" href="https://schoolofcities.utoronto.ca/"><img src={logo} width="250" height="50" alt="School of Cities, University of Toronto"></a>
	</footer>
</section>
