<script lang="ts">
	import type {
		AdditionalLink, BannerImage, LogoAsset, MediaItem, PresskitMetadata,
		PressQuote, Project, StudioInfo, TeamMember, VideoEmbed as Video
	} from './types';
	import Team from './components/Team.svelte';
	import Projects from './components/Projects.svelte';
	import About from './components/About.svelte';
	import AdditionalLinks from './components/AdditionalLinks.svelte';
	import ContactInfo from './components/ContactInfo.svelte';
	import PressQuotes from './components/PressQuotes.svelte';
	import PresskitLayout from './components/PresskitLayout.svelte';
	import PresskitMedia from './components/PresskitMedia.svelte';
	import { pressKitSources } from './utils/archive';
	import { contactFacts, descriptionText, gifLinks, factsheetText, sectionsFor, type Fact } from './utils/presskit';

	export let studio: StudioInfo;
	export let projects: Project[] = [];
	export let logos: LogoAsset[] = [];
	export let logoZipUrl: string | undefined = undefined;
	export let team: TeamMember[] = [];
	export let banner: BannerImage | undefined = undefined;
	export let metadata: PresskitMetadata | undefined = undefined;
	export let description = '';
	export let history = '';
	export let lastUpdated = '';
	export let pressKitZipUrl: string | undefined = undefined;
	export let gifs: MediaItem[] = [];
	export let gifsZipUrl: string | undefined = undefined;
	export let gifsZipSize = '';
	export let media: MediaItem[] = [];
	export let mediaZipUrl: string | undefined = undefined;
	export let videos: Video[] = [];
	export let videoZipUrl: string | undefined = undefined;
	export let quotes: PressQuote[] = [];
	export let additionalLinks: AdditionalLink[] = [];
	export let pressReleases: AdditionalLink[] = [];
	export let showNavigation = true;
	export let backLink: AdditionalLink | undefined = undefined;
	export let pressKitZipSize = '';
	export let mediaZipSize = '';
	export let videoZipSize = '';
	export let logoZipSize = '';
	export let showSidebar = false;
	export let plainText = false;

	let facts: Fact[];
	$: facts = [
		{ label: 'Studio', value: studio.name },
		{ label: 'Founded', value: studio.founded },
		{ label: 'Based in', value: studio.basedIn },
		{ label: 'Website', value: studio.website, url: studio.website },
		...contactFacts(studio.contact),
		{ label: 'Address', value: studio.address },
		{ label: 'Phone', value: studio.phone || studio.contact?.phone },
		{ label: 'Last updated', value: lastUpdated }
	];

	$: hasGifs = gifs.length > 0 || !!gifsZipUrl;
	$: sections = sectionsFor([
		['factsheet', 'Factsheet', true],
		['description', 'Description', description],
		['history', 'History', history],
		['projects', 'Projects', projects.length],
		['videos', hasGifs ? 'Trailers' : 'Videos', videos.length || videoZipUrl],
		['gifs', 'Gameplay GIFs', hasGifs],
		['images', hasGifs ? 'Screenshots' : 'Images', media.length || mediaZipUrl],
		['logo', 'Logo & Icon', logos.length || logoZipUrl],
		['articles', 'Selected Articles', quotes.length],
		['press-releases', 'Press Releases', pressReleases.length],
		['links', 'Additional Links', additionalLinks.length],
		['team', 'Team', team.length],
		['contact', 'Contact', studio.contact && Object.values(studio.contact).some(Boolean)]
	]);

	$: sources = pressKitZipUrl ? [] : pressKitSources({
		factsheet: factsheetText(facts, [...projects, ...pressReleases, ...additionalLinks, ...gifLinks(gifs, gifsZipUrl)]),
		description: [
			studio.description,
			descriptionText([['Description', description], ['History', history]], plainText)
		].filter(Boolean).join('\n\n'),
		media, videos, gifs, artwork: logos, mediaFolder: 'Images', videoFolder: 'Videos'
	});
</script>

<PresskitLayout
	name={studio.name}
	subtitle={studio.description}
	logo={studio.logo}
	logoAlt={studio.logoAlt}
	{banner}
	{metadata}
	summary={studio.description}
	{showSidebar} {showNavigation} {backLink} {pressKitZipSize}
	{sections}
	{facts}
	{sources}
	{pressKitZipUrl}
>
	<svelte:fragment slot="intro">
		{#if description}
			<div id="description"><About title="Description" content={description} {plainText} /></div>
		{/if}
	</svelte:fragment>
	{#if history}
		<div id="history"><About title="History" content={history} {plainText} /></div>
	{/if}
	{#if projects.length}
		<div id="projects"><Projects {projects} /></div>
	{/if}

	<PresskitMedia studio name={studio.name} {gifs} {gifsZipUrl} {gifsZipSize}
		{media} {mediaZipUrl} {mediaZipSize} {videoZipSize} artworkZipSize={logoZipSize} {videos} {videoZipUrl}
		artwork={logos} artworkZipUrl={logoZipUrl} />

	{#if quotes.length}
		<div id="articles"><PressQuotes title="Selected Articles" {quotes} /></div>
	{/if}
	{#if pressReleases.length}
		<div id="press-releases"><AdditionalLinks title="Press Releases" links={pressReleases} /></div>
	{/if}
	{#if additionalLinks.length}
		<div id="links"><AdditionalLinks links={additionalLinks} /></div>
	{/if}
	{#if team.length}
		<div id="team"><Team members={team} /></div>
	{/if}
	{#if studio.contact && Object.values(studio.contact).some(Boolean)}
		<div id="contact"><ContactInfo contact={studio.contact} /></div>
	{/if}
</PresskitLayout>
