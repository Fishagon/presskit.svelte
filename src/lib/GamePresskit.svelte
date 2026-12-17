<script lang="ts">
	import type {
		AdditionalLink, Award, BannerImage, Credit, Feature, GameInfo, LogoAsset,
		MediaItem, PresskitMetadata, PressQuote, SteamAssets, VideoEmbed as Video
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
	import { contactFacts, descriptionText, factsheetText, sectionsFor, type Fact } from './utils/presskit';

	export let game: GameInfo;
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
	export let media: MediaItem[] = [];
	export let mediaZipUrl: string | undefined = undefined;
	export let videos: Video[] = [];
	export let videoZipUrl: string | undefined = undefined;
	export let quotes: PressQuote[] = [];
	export let additionalLinks: AdditionalLink[] = [];
	export let pressReleases: AdditionalLink[] = [];
	export let showSidebar = false;
	export let plainText = false;

	$: hero = banner || (steamAssets.libraryHero ? { url: steamAssets.libraryHero } : undefined);
	$: logo = game.logo || steamAssets.logo || (hero ? undefined :
		steamAssets.headerCapsule || steamAssets.mainCapsule || steamAssets.smallCapsule);
	$: allArtwork = [...artwork, ...steamArtwork(steamAssets).filter(
		item => !artwork.some(custom => custom.url === item.url)
	)];

	let facts: Fact[];
	$: facts = [
		{ label: 'Title', value: game.title },
		{ label: 'Developer', value: game.developer, url: game.developerUrl },
		{ label: 'Publisher', value: game.publisher, url: game.publisherUrl },
		...contactFacts(game.contact),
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
		{ label: 'Last updated', value: lastUpdated }
	];

	$: sections = sectionsFor([
		['factsheet', 'Factsheet', true],
		['description', 'Description', true],
		['features', 'Features', features.length],
		['long-description', 'Full Description', description],
		['history', 'History', history],
		['trailers', 'Trailers & Gameplay', videos.length || videoZipUrl],
		['screenshots', 'Screenshots', media.length || mediaZipUrl],
		['artwork', 'Artwork', allArtwork.length || artworkZipUrl],
		['reviews', 'Reviews & Press', quotes.length],
		['awards', 'Awards', awards.length],
		['press-releases', 'Press Releases', pressReleases.length],
		['links', 'Additional Links', additionalLinks.length],
		['creator-policy', 'Creator Policy', creatorPolicy],
		['developer', 'About the Developer', developerBio],
		['credits', 'Credits', credits.length],
		['contact', 'Contact', game.contact]
	]);

	$: summary = descriptionText([['', game.description]], plainText);
	$: sources = pressKitZipUrl ? [] : pressKitSources({
		factsheet: factsheetText(facts, [...pressReleases, ...additionalLinks]),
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
		media, videos, artwork, steamAssets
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
	{showSidebar}
	{sections}
	{facts}
	{sources}
	{pressKitZipUrl}
>
	<div slot="intro">
		<div id="description">
			<About title="About {game.title}" content={game.description} {plainText} />
		</div>

		{#if features.length}
			<section class="presskit-section" id="features">
				<h2 class="presskit-section-title">Features</h2>
				<div class="features-grid">
					{#each features as feature}
						<div class="feature-item">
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
	</div>
	{#if history}
		<div id="history"><About title="History" content={history} {plainText} /></div>
	{/if}

	<PresskitMedia name={game.title} {media} {mediaZipUrl} {videos} {videoZipUrl}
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
	{#if game.contact}
		<div id="contact"><ContactInfo contact={game.contact} /></div>
	{/if}
</PresskitLayout>

<style>
	.features-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
		gap: 24px;
	}

	.feature-item {
		padding: 20px;
		border: 1px solid var(--color-border);
		background: #f8f9fa;
	}

	.feature-item h3 {
		color: var(--color-primary);
		font-size: 1.25rem;
		font-weight: 600;
		margin: 0 0 8px;
	}

	.feature-item p {
		margin: 0;
	}
</style>
