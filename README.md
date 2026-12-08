## toronto-boundary-history

https://schoolofcities.github.io/toronto-boundary-history/

[![Map of Toronto coloured by the areas that were annexed and amalgamated into the city](static/web-card.jpg)](https://schoolofcities.github.io/toronto-boundary-history/)

### Objectives

1) Assemble a complete topological dataset for Toronto's annexation and amalgamation history from 1834 to present day.

2) Place it on interactive timeline and map to easily view the history and geography of how the city grew.

### Why

This project stemmed out of a few unrelated asks for a consistent file of all of Toronto’s annexations and amalgamations, as well as my own liking of historical annexation maps:

- The City of Toronto’s [annexation map of Jan. 1, 1967](https://www.toronto.ca/ext/archives/s0727/s0727_it0122.jpg) (City of Toronto Archives, Series 727, Item 122), which numbers and dates each annexation. This page’s colours, lettering, City Hall drawing, and north arrow are taken from that map.
- The Civic Transportation Committee’s [annexation map of 1915](https://upload.wikimedia.org/wikipedia/commons/1/1c/TorontoAnnexationHistory.jpg) (Plate 1 in Volume II of R. C. Harris, F. A. Gaby, and E. L. Cousins, [*Report to the Civic Transportation Committee on Radial Railway Entrances and Rapid Transit for the City of Toronto*](https://maps.library.utoronto.ca/datapub/digital/HE_4509_T62_A4_V2/index.html), University of Toronto Map & Data Library), which numbers and dates the original city and its annexations up to 1914 in a similar way.

### Data sources

The map with all 61 areas was created via joining together several different data sources:

- **1834 to 1967:** the city’s original limits and all 50 of its annexations, from the University of Toronto Map & Data Library’s [City of Toronto Historical Annexation Boundaries](https://mdl-data.library.utoronto.ca/items/show/123).
- **1954 to 1966:** census subdivision boundaries from the 1951 Census of Canada were used to add in the boundaries for the members of Metro Toronto in 1954. The [boundary file](http://geo2.scholarsportal.info/proxy.html?http:__giseditor.scholarsportal.info/details/view.html?uri=/NAP/OpenContent_CCRI_1951_Canada_series.xml&show_as_standalone=true) came from the Canadian Century Research Infrastructure via Scholars GeoPortal (also at [doi:10.7939/DVN/10454](https://doi.org/10.7939/DVN/10454)). The Weston boundary in the 1951 file was not precise, so I drew it by hand, referencing a map in *Perly’s Bluemap Atlas* I had on my bookshelf.
- **1967 to 1997:** boundaries of the six former municipalities were sourced from [1981 census subdivision geography files](https://borealisdata.ca/dataset.xhtml?persistentId=doi:10.5683/SP4/5OJM21). For the boundaries before the 1974 transfer of West Rouge, we subtracted out that area, based on comparing census tracts for [1971](https://borealisdata.ca/dataset.xhtml?persistentId=doi:10.5683/SP4/DBVK6Q) and [1981](https://borealisdata.ca/dataset.xhtml?persistentId=doi:10.5683/SP4/VBANX1) (before and after the transfer). The 1971 and 1981 boundaries were sourced from UNI-CEN.
- **1998:** the City of Toronto’s official boundary, available as [Regional Municipal Boundary](https://open.toronto.ca/dataset/regional-municipal-boundary/) on the City’s open data portal.

The boundaries from these sources were aligned to create a harmonious topology (i.e., no overlapping boundary lines).

- [Download boundaries as .geojson](src/lib/data/toronto-boundary-history-wgs84.geojson)
- [Download boundaries as .topojson](src/lib/data/toronto-boundary-history-wgs84.topojson)

### Water and land area

Toronto’s official limits extend into Lake Ontario and the harbour. We did not trim the pieces to the shoreline, since the shoreline has moved a long way since 1834. Open water inside the limits went to whichever neighbouring piece was nearest.

All areas are land only, based on the 2026 area of Lake Ontario (source: [OpenStreetMap](https://www.openstreetmap.org/relation/1206310)). Land created by later lakefill therefore counts toward the earliest pieces.

Our total of 636.5 km² is slightly larger than the City’s official figure of about 631 km², because we include rivers, streams, and ponds in our areas, excluding only Lake Ontario, and because shorelines are measured differently.

### Dates and history

Names and dates for the annexations follow the [1967 map](https://www.toronto.ca/ext/archives/s0727/s0727_it0122.jpg). In a few places this map differs from the Wikipedia article [Amalgamation of Toronto](https://en.wikipedia.org/wiki/Amalgamation_of_Toronto) (the map dates Rosedale to 1887 and North Rosedale to 1906, the reverse of Wikipedia, and gives a few dates a day or a week apart). We treat the 1967 map as correct for the names and dates of annexations.

Note that in 1929 the city gave a tiny parcel, annexed in 1888, to Forest Hill. It returned with Forest Hill in 1967. This detail isn’t shown on the map directly, but is part of the Forest Hill annexation area.

### How this site was built

This site is built with open source libraries, including [Svelte](https://svelte.dev/), [D3](https://d3js.org/), and [MapLibre](https://maplibre.org/).

AI was used to assist in generating code for web development, as well as to parse data and imagery from historical maps. All outputs were double checked.
