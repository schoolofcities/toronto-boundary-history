// the text of each year step, in order. Paragraphs are HTML (entities such as &nbsp; are allowed)
import bloor from './assets/img/joseph-bloor.jpg';
import statute from './assets/img/ontario-statute-1973-pickering.png';

// an underlined name that shows a photo when hovered, tapped or focused ('wide' for a scan of text)
const photo = (name, src, caption, [width, height], size = '') =>
	`<span class="pop ${size}" tabindex="0">${name}<span class="card"><img src="${src}" width="${width}" height="${height}" alt="${caption}"><span class="cap">${caption}</span></span></span>`;

export const STEPS = [
	{
		year: 1834,
		text: [
			"On March 6, 1834, the Town of York was incorporated as the City of Toronto. Its limits ran from Dufferin Street east to the Don River, and further along the waterfront south of Queen Street.",
			"For almost 50 years, this boundary did not change.",
		]
	},
	{
		year: 1883,
		text: [
			`Yorkville grew up north of Bloor Street as a residential suburb, founded around 1830 by ${photo('Joseph Bloor', bloor, 'Joseph Bloor. Toronto Public Library, public domain.', [553, 736])} and William Botsford Jarvis. It became a village in 1853.`,
			"By the 1880s, the cost of providing services to its residents was beyond what the village could manage, and it petitioned Toronto to be annexed. The village had also had <a target=\"_blank\" rel=\"noopener\" href=\"https://lostrivers.ca/content/points/yorkvillevillage.html\">problems getting a satisfactory water supply</a>. Yorkville became the city’s first annexation.",
		]
	},
	{
		year: 1884,
		text: [
			"<a target=\"_blank\" rel=\"noopener\" href=\"https://brockton-history.ca/\">Brockton</a> grew up along Dundas Street, just west of the city. Its heart was a 100-acre lot that James Brock received in 1812. By 1850, his widow, Lucy Brock, had it surveyed and subdivided into narrow lots along Dundas. Brockton became a village in 1880, and Toronto annexed it just four years later.",
			"On the same day, the city annexed lands east of the Don River. Parts of these lands have been known, previously or currently, as Don Mount, Riverside, Leslieville, and Riverdale.",
			"Together, the two added more land than any year until 1909.",
		]
	},
	{
		year: 1887,
		text: [
			"Rosedale had been the estate of William Botsford Jarvis, named for the wild roses that grew there. Subdivided from 1854, it is often called Toronto’s first “garden suburb.”",
			"To the west, merchant and speculator Simeon Janes used the name <a target=\"_blank\" rel=\"noopener\" href=\"https://bloorannex.ca/about\">“Toronto Annexed”</a> for his elite residential developments. The city annexed the land and provided infrastructure (e.g. water, sewers).",
		]
	},
	{
		year: 1888,
		text: [
			"Four pieces of York Township joined on the same day. The largest, north of Bloor Street and west of Bathurst, was Seaton Village, named after John Colborne, 1st Baron Seaton.",
			"<a target=\"_blank\" rel=\"noopener\" href=\"https://www.toronto.ca/legdocs/mmis/2018/pb/bgrd/backgroundfile-118611.pdf\">Sunnyside is associated with Sunnyside Villa, a home built on land east of High Park.</a> Poor access limited early interest in developing the area. Five years after annexation, it was served by a streetcar line connecting to High Park.",
		]
	},
	{
		year: 1889,
		text: [
			"<a target=\"_blank\" rel=\"noopener\" href=\"https://parkdalevillagebia.com/history\">Parkdale was settled in the 1850s and became a village in 1879.</a> Toronto had begun annexing adjoining towns, villages, and unincorporated lands in 1883. <a target=\"_blank\" rel=\"noopener\" href=\"http://www.torontohistory.net/parkdale-town-hall/\">When it asked for Parkdale’s financial statements, the village turned out to be carrying substantial debt, and annexation was postponed.</a> Talks resumed in 1886, and after a vote in October 1888, the city annexed Parkdale in 1889 and took on its debt.",
		]
	},
	{
		year: 1890,
		text: [
			"A narrow strip along Greenwood Avenue, at the eastern edge of Riverdale, joined the city.",
		]
	},
	{
		year: 1893,
		text: [
			`A very thin strip of land along the lake, west of Parkdale and Sunnyside, joined the city. It ran roughly where The Queensway is today, along the Grand Trunk rail line, as seen on a <a target="_blank" rel="noopener" href="https://maps.library.utoronto.ca/datapub/digital/NG/historicTOmaps/1901RandMcNally.jpg">1901 map</a>. Decades later, the shore here was filled in and a new Lake Shore Boulevard was built.`,
			"It was the last annexation for 10 years. The city now held about 60% more land than in 1834.",
		]
	},
	{
		year: 1903,
		text: [
			"Annexation resumed with two very different pieces. Summerhill Avenue, on Oct. 2, was a small block of land that included part of that street and the houses on its north side.",
			"The other, on Oct. 10, was listed as “Part of Humber Bay and Lake West of Island.” It was almost all water: a band of the lake in front of Parkdale, out to the Humber River. Only about 0.2&nbsp;km² of it is land today, including part of where Ontario Place sits.",
		]
	},
	{
		year: 1905,
		text: [
			"An area along Avenue Road, north of Yorkville, joined the city on March 10. Centred on St. Clair Avenue, it included Poplar Plains Road and several blocks of land east and west of Avenue Road.",
		]
	},
	{
		year: 1906,
		text: [
			"North Rosedale, the land north of the 1887 Rosedale annexation, joined on New Year’s Day. It encompasses land between the rail corridor, Mud Creek, and Yellow Creek.",
			"<a target=\"_blank\" rel=\"noopener\" href=\"https://www.toronto.ca/wp-content/uploads/2018/01/9536-CityPlanning_North-Rosedale-HCD.pdf\">Some homes were built before annexation, but most of the neighbourhood developed between 1910 and 1950.</a> Its winding streets, first planned in 1908, broke from Toronto’s usual grid. They were inspired by ideas from landscape architect Frederick Law Olmsted and the City Beautiful movement.",
		]
	},
	{
		year: 1907,
		text: [
			"The City added a small piece just west of the 1905 Avenue Road annexation. The area mostly covers Russell Hill Road south of St. Clair Avenue, including the houses on both sides.",
		]
	},
	{
		year: 1908,
		text: [
			"<a target=\"_blank\" rel=\"noopener\" href=\"https://en.wikipedia.org/wiki/East_Toronto\">East Toronto grew up near the Grand Trunk Railway’s main yards, and became a town in 1903.</a> When it joined the city, it had about 4,800 people.",
			"On the same day, the city annexed Deer Park, centred on Yonge Street and St. Clair Avenue. <a target=\"_blank\" rel=\"noopener\" href=\"https://www.toronto.ca/legdocs/mmis/2013/cc/bgrd/backgroundfile-63692.pdf\">Its name dates to 1837, when Agnes Heath bought land there, and draws on the Ojibway word “Mashquoteh,” a meadow or woodland where deer come to feed.</a>",
			"The small Baldwin Estate, centred on Heath Street, north of St. Clair and west of Avenue Road, also joined that day. <a target=\"_blank\" rel=\"noopener\" href=\"https://lostrivers.ca/content/points/Mashquoteh.html\">The Baldwin family had long owned land in the area.</a>",
		]
	},
	{
		year: 1909,
		text: [
			"This was the city’s biggest year of growth before amalgamation. The largest piece was the City of West Toronto, which began as the village of <a target=\"_blank\" rel=\"noopener\" href=\"https://www.toronto.ca/wp-content/uploads/2025/02/8dbc-CityPlanning-West-Toronto-Junction-Historic-Context-Statement-Final-May-13-2020.pdf\">West Toronto Junction</a> in 1887 and had grown to about 12,000 people by 1909.",
			"Wychwood and Bracondale, Midway, and Balmy Beach all came from York Township. Based on a <a target=\"_blank\" rel=\"noopener\" href=\"https://upload.wikimedia.org/wikipedia/commons/3/38/Plan_of_the_City_of_Toronto_1908.jpg\">map from 1908</a>, it would appear that much of this land was already residential, except for a large part of Midway.",
		]
	},
	{
		year: 1910,
		text: [
			"Dovercourt and Earlscourt were <a target=\"_blank\" rel=\"noopener\" href=\"https://en.wikipedia.org/wiki/Earlscourt\">originally settled</a> on York Township land by Scottish and British immigrants. They were partly residential when annexed.",
		]
	},
	{
		year: 1912,
		text: [
			"North Toronto, a town <a target=\"_blank\" rel=\"noopener\" href=\"https://en.wikipedia.org/wiki/North_Toronto\">formed in 1890</a> by merging the villages of Eglinton, Davisville, and Bedford Park, had about 5,400 people at the 1911 census. It was the largest single piece Toronto ever annexed.",
			"Moore Park, named after <a target=\"_blank\" rel=\"noopener\" href=\"https://en.wikipedia.org/wiki/John_Thomas_Moore\">John Thomas Moore</a>, was developed around the Belt Line Railway in the late 1800s and had several residential streets when it was annexed.",
			"The small Montclair District, centred on Heath Street and Spadina Road, also joined the city that year. So did the Helliwell Property.",
		]
	},
	{
		year: 1914,
		text: [
			"By 1914, the city held more than two and a half times its land of 1834.",
			"The Glebe Estate, centred on Greenwood Avenue and Linsmore Crescent just north of Danforth Avenue, includes the site of today’s <a target=\"_blank\" rel=\"noopener\" href=\"https://en.wikipedia.org/wiki/Danforth_Collegiate_and_Technical_Institute\">Danforth Collegiate and Technical Institute</a>.",
			"Mount Pleasant Cemetery had <a target=\"_blank\" rel=\"noopener\" href=\"https://www.mountpleasantgroup.com/sites/default/files/documents/2020-mount-pleasant_0.pdf\">opened in 1876</a> and was developed in stages, <a target=\"_blank\" rel=\"noopener\" href=\"https://www.pc.gc.ca/apps/dfhd/page_nhs_eng.aspx?id=1932\">from west to east</a>. By 1939, <a target=\"_blank\" rel=\"noopener\" href=\"https://schoolofcities.github.io/historical-aerial-imagery-toronto/\">aerial imagery</a> shows that about half of it was being used as burial grounds.",
		]
	},
	{
		year: 1920,
		text: [
			"After six years, annexation came back on a much smaller scale. On Jan. 2, the city took in a strip about 50 metres wide on the south side of Bloor Street West. It was York Township land, in an area that became the <a target=\"_blank\" rel=\"noopener\" href=\"https://swanseahistoricalsociety.ca/?p=2102\">Village of Swansea</a> in 1926.",
			"On Sept. 1, a block north of Danforth Avenue, stretching from about Woodbine Avenue west past Coxwell Avenue, was added.",
		]
	},
	{
		year: 1921,
		text: [
			"From 1921 to 1954, slivers and small blocks totalling about 0.53&nbsp;km² were added from neighbouring townships and villages. Some were only streets and infrastructure; others were small rows of housing.",
		]
	},
	{
		year: 1954,
		text: [
			"After the Second World War, Toronto’s <a target=\"_blank\" rel=\"noopener\" href=\"https://archive.org/details/reportmetrotoro00onta\">fast-growing suburbs</a> urgently needed water, sewage, roads, and schools. The city applied to amalgamate with its 12 neighbours in 1950, but in 1953 the Ontario Municipal Board turned it down, citing strong local opposition among other concerns, and <a target=\"_blank\" rel=\"noopener\" href=\"https://archive.org/details/reportmetrotoro00onta\">proposed a federation</a> instead.",
			"<a target=\"_blank\" rel=\"noopener\" href=\"https://en.wikipedia.org/wiki/Metropolitan_Toronto\">Metro Toronto</a> took effect on Jan. 1, 1954. It <a target=\"_blank\" rel=\"noopener\" href=\"https://imfg.org/uploads/361/imfg_paper_no29_online_24nov2016_final.pdf#page=10\">handled most region-wide services</a>, including water, sewage, arterial roads, and public transit, while its 13 members maintained control over local issues and services.",
		]
	},
	{
		year: 1967,
		text: [
			"By the 1960s, the region was still growing fast, and taxes and services were uneven across Metro. A royal commission <a target=\"_blank\" rel=\"noopener\" href=\"https://archive.org/details/reportmetrotoro00onta\">recommended merging</a> its 13 members into four cities. The province settled on six instead, <a target=\"_blank\" rel=\"noopener\" href=\"https://imfg.org/uploads/361/imfg_paper_no29_online_24nov2016_final.pdf#page=7\">folding seven smaller members</a> into larger neighbours on Jan. 1, 1967.",
			"Forest Hill and Swansea became part of the City of Toronto, in Swansea’s case <a target=\"_blank\" rel=\"noopener\" href=\"https://swanseahistoricalsociety.ca/swansea-history/\">against the wishes of many residents</a>. Forest Hill’s deal included <a target=\"_blank\" rel=\"noopener\" href=\"https://en.wikipedia.org/wiki/Forest_Hill,_Toronto\">doorstep garbage pickup</a>, a perk that lasted for years. The other five were merged into neighbouring suburbs, and Metro’s five suburban members became boroughs.",
		]
	},
	{
		year: 1974,
		text: [
			"When the province <a target=\"_blank\" rel=\"noopener\" href=\"https://digitalcommons.osgoode.yorku.ca/cgi/viewcontent.cgi?article=4105&context=ontario_statutes\">created Durham Region in 1974</a>, the part of Pickering west of the Rouge River and east of Port Union Road was " +
				photo('transferred to Scarborough', statute, 'c 78 The Regional Municipality of Durham Act, 1973', [1200, 686], 'wide') + ".",
		]
	},
	{
		year: 1998,
		text: [
			"In December 1996, Mike Harris’s provincial government introduced a bill to <a target=\"_blank\" rel=\"noopener\" href=\"https://www.ola.org/en/legislative-business/house-documents/parliament-36/session-1/1996-12-17/hansard\">replace Metro and its six municipalities</a> with one city, saying it would save money and cut duplication.",
			"Many residents objected. In March 1997 referendums held by the six municipalities, <a target=\"_blank\" rel=\"noopener\" href=\"https://www.thecanadianencyclopedia.ca/en/article/torontos-struggle-against-amalgamation\">about three-quarters of those who voted said no</a>, though only about a third of voters took part, and the results were not binding.",
			"The province went ahead. Under the <a target=\"_blank\" rel=\"noopener\" href=\"https://www.toronto.ca/ext/digital_comm/inquiry/inquiry_site/cd/gg/add_pdf/77/Governance/Electronic_Documents/Toronto_Act.pdf\">City of Toronto Act, 1997</a>, a single City of Toronto replaced the seven governments on Jan. 1, 1998.",
			"The suburbs that joined at amalgamation make up about 84% of the city’s land today.",
		]
	},
];
