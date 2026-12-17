<script lang="ts">
	import type {
		AdditionalLink, Award, BannerImage, Credit, Feature, GameInfo, LogoAsset,
		MediaItem, PresskitMetadata, PressQuote, SteamAssets, SteamAssetDetails, VideoEmbed as Video
	} from './types';
	import { steamArtwork } from './steam';
	import Awards from './components/Awards.svelte';
	import Credits from './components/Credits.svelte';
	import About from './components/About.svelte';
	import AdditionalLinks from './components/AdditionalLinks.svelte';
	import ContactInfo from './components/ContactInfo.svelte';
	import PressQuotes from './components/PressQuotes.svelte';
	import PresskitLayout from './components/PresskitLayout.svelte';
	import PresskitMedia from './components/PresskitMedia.svelte';
	import { pressKitSources } from './utils/archive';
	import { contactFacts, descriptionText, gifLinks, factsheetText, sectionsFor, type Fact } from './utils/presskit';

	export let game: GameInfo;
	export let steamAssetDetails: SteamAssetDetails = {};
	export let steamAssets: SteamAssets = {};
	export let features: Feature[] = [];
	export let credits: Credit[] = [];
	export let awards: Award[] = [];
	export let developerBio = '';
	export let creatorPolicy = '';
	export let reviewKeyUrl = '';
	export let embargo = '';
	export let artwork: LogoAsset[] = [];
	export let artworkZipUrl: string | undefined = undefined;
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
	export let artworkZipSize = '';
	export let showSidebar = false;
	export let plainText = false;

	$: hero = banner || (steamAssets.libraryHero ? { url: steamAssets.libraryHero } : undefined);
	$: logo = game.logo || steamAssets.logo || (hero ? undefined :
		steamAssets.headerCapsule || steamAssets.mainCapsule || steamAssets.smallCapsule);
	$: allArtwork = [...artwork, ...steamArtwork(steamAssets, steamAssetDetails).filter(
		item => !artwork.some(custom => custom.url === item.url)
	)];

	let facts: Fact[];
	$: facts = [
		{ label: 'Title', value: game.title },
		{ label: 'Developer', value: game.developer, url: game.developerUrl },
		{ label: 'Publisher', value: game.publisher, url: game.publisherUrl },
		{ label: 'Review copies', value: reviewKeyUrl && 'Request a review key', url: reviewKeyUrl },
		{ label: 'Embargo', value: embargo },
		{ label: 'Release date', value: game.releaseDate },
		{ label: 'Platforms', value: game.platforms?.join(', ') },
		{ label: 'Genres', value: game.genres?.join(', ') },
		{ label: 'Players', value: game.playerCount },
		{ label: 'Languages', value: game.languages?.join(', ') },
		{ label: 'Price', value: game.price },
		{ label: 'Website', value: game.website, url: game.website },
		...(game.stores ?? []).map(store => ({ label: 'Store', value: store.title, url: store.url })),
		...contactFacts(game.contact),
		{ label: 'Last updated', value: lastUpdated }
	];

	$: hasGifs = gifs.length > 0 || !!gifsZipUrl;
	$: sections = sectionsFor([
		['factsheet', 'Factsheet', true],
		['description', 'Description', game.description],
		['features', 'Features', features.length],
		['long-description', 'Full Description', description],
		['history', 'History', history],
		['trailers', hasGifs ? 'Trailers' : 'Trailers & Gameplay', videos.length || videoZipUrl],
		['gifs', 'Gameplay GIFs', hasGifs],
		['screenshots', 'Screenshots', media.length || mediaZipUrl],
		['artwork', 'Artwork', allArtwork.length || artworkZipUrl],
		['reviews', 'Reviews & Press', quotes.length],
		['awards', 'Awards', awards.length],
		['press-releases', 'Press Releases', pressReleases.length],
		['links', 'Additional Links', additionalLinks.length],
		['creator-policy', 'Creator Policy', creatorPolicy],
		['developer', 'About the Developer', developerBio],
		['credits', 'Credits', credits.length],
		['contact', 'Contact', game.contact && Object.values(game.contact).some(Boolean)]
	]);

	$: summary = descriptionText([['', game.description]], plainText);
	$: sources = pressKitZipUrl ? [] : pressKitSources({
		factsheet: factsheetText(facts, [...pressReleases, ...additionalLinks, ...gifLinks(gifs, gifsZipUrl)]),
		description: [
			summary,
			...features.map(feature => feature.title + '\n' + feature.description),
			descriptionText([
				['Full Description', description],
				['History', history],
				['Creator Policy', creatorPolicy],
				['About the Developer', developerBio]
			], plainText)
		].filter(Boolean).join('\n\n'),
		media, videos, gifs, artwork, steamAssets
	});
</script>

<PresskitLayout
	name={game.title}
	subtitle={game.subtitle}
	{logo}
	logoAlt={game.logoAlt}
	banner={hero}
	steamHero={!banner && !!hero}
	steamLogo={!game.logo}
	{metadata}
	{summary}
	{showSidebar} {showNavigation} {backLink} {pressKitZipSize}
	{sections}
	{facts}
	{sources}
	{pressKitZipUrl}
>
	<svelte:fragment slot="intro">
		{#if game.description}
			<div id="description">
				<About title="About {game.title}" content={game.description} {plainText} />
			</div>
		{/if}
	</svelte:fragment>

	{#if features.length}
		<section class="presskit-section" id="features">
			<h2 class="presskit-section-title">Features</h2>
			<div class="features-grid">
				{#each features as feature}
					<div class="feature-item">
						{#if feature.image}<img src={feature.image} alt={feature.alt || ''} loading="lazy" />{/if}
						<h3>{feature.title}</h3>
						<p>{feature.description}</p>
					</div>
				{/each}
			</div>
		</section>
	{/if}
	{#if description}
		<div id="long-description"><About title="Full Description" content={description} {plainText} /></div>
	{/if}
	{#if history}
		<div id="history"><About title="History" content={history} {plainText} /></div>
	{/if}

	<PresskitMedia name={game.title} {gifs} {gifsZipUrl} {gifsZipSize}
		{media} {mediaZipUrl} {mediaZipSize} {videoZipSize} {artworkZipSize} {videos} {videoZipUrl}
		artwork={allArtwork} {artworkZipUrl} />

	{#if quotes.length}
		<div id="reviews"><PressQuotes title="Reviews & Press" {quotes} /></div>
	{/if}
	{#if awards.length}
		<div id="awards"><Awards {awards} /></div>
	{/if}
	{#if pressReleases.length}
		<div id="press-releases"><AdditionalLinks title="Press Releases" links={pressReleases} /></div>
	{/if}
	{#if additionalLinks.length}
		<div id="links"><AdditionalLinks links={additionalLinks} /></div>
	{/if}
	{#if creatorPolicy}
		<div id="creator-policy"><About title="Creator Policy" content={creatorPolicy} {plainText} /></div>
	{/if}
	{#if developerBio}
		<div id="developer"><About title="About {game.developer}" content={developerBio} {plainText} /></div>
	{/if}
	{#if credits.length}
		<div id="credits"><Credits {credits} /></div>
	{/if}
	{#if game.contact && Object.values(game.contact).some(Boolean)}
		<div id="contact"><ContactInfo contact={game.contact} /></div>
	{/if}
</PresskitLayout>

<style>
	.features-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(260px, 26%)), 1fr));
		gap: 1rem clamp(1rem, 3vw, 3rem);
	}
	.feature-item img { width: 100%; aspect-ratio: 16/9; object-fit: contain; }
	h3 { margin: 0 0 .3rem; font-size: 1.2rem; line-height: 1.3; }
	p { margin: 0; max-width: 72ch; }
</style>
