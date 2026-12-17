<script lang="ts">
	import SectionNav from './SectionNav.svelte';
	import type { AdditionalLink, BannerImage, PresskitMetadata } from '../types';
	import type { Fact, Section } from '../utils/presskit';
	import type { ZipSource } from '../utils/archive';
	import Sidebar from './Sidebar.svelte';
	import ZipDownload from './ZipDownload.svelte';
	import '../styles/global.css';

	export let name: string;
	export let subtitle: string | undefined = undefined;
	export let logo: string | undefined = undefined;
	export let logoAlt: string | undefined = undefined;
	export let banner: BannerImage | undefined = undefined;
	export let steamHero = false;
	export let steamLogo = false;
	export let metadata: PresskitMetadata | undefined = undefined;
	export let summary: string;
	export let showNavigation: boolean;
	export let backLink: AdditionalLink | undefined;
	export let pressKitZipSize: string;
	let barHeight = 76;
	export let showSidebar: boolean;
	export let sections: Section[];
	export let facts: Fact[];
	export let sources: ZipSource[];
	export let pressKitZipUrl: string | undefined = undefined;

	$: pageTitle = metadata?.title || name + ' Press Kit';
	$: pageSummary = metadata?.description || summary;
</script>

<svelte:head>
	{#if metadata}
		<title>{pageTitle}</title>
		<meta name="description" content={pageSummary} />
		<meta property="og:type" content="website" />
		<meta property="og:title" content={pageTitle} />
		<meta property="og:description" content={pageSummary} />
		<meta name="twitter:card" content={metadata.image ? 'summary_large_image' : 'summary'} />
		{#if metadata.image}
			<meta property="og:image" content={metadata.image} />
		{/if}
		{#if metadata.url}
			<meta property="og:url" content={metadata.url} />
			<link rel="canonical" href={metadata.url} />
		{/if}
	{/if}
</svelte:head>

<div class="presskit-container" style:--pk-bar={barHeight + "px"}>
	<header
		class="presskit-header"
		class:has-banner={!!banner}
		class:steam-hero={steamHero}
		style:min-height={banner?.height ?? banner?.minHeight}
		style:max-height={banner?.maxHeight}
	>
		{#if banner}
			<div
				class="presskit-banner"
				style:--presskit-banner-object-fit={banner.objectFit ?? 'cover'}
				style:--presskit-banner-object-position={banner.objectPosition ?? 'center'}
			>
				<img src={banner.url} alt={banner.alt ?? ''} />
			</div>
		{/if}
		<div class="presskit-grid">
			<h1 class="presskit-title">
				{#if logo}
					<img class="presskit-logo" class:steam-logo={steamLogo} src={logo} alt={logoAlt || name} />
				{:else}
					{name}
				{/if}
			</h1>
			{#if subtitle}<p class="presskit-subtitle">{subtitle}</p>{/if}
		</div>
	</header>

	<div class="bar" bind:offsetHeight={barHeight}>
		<div class="presskit-grid actions">
			{#if showNavigation && !showSidebar}<SectionNav {sections} />{/if}
			<ZipDownload label="Download Press Kit" archiveName={name + ' press kit'}
				zipUrl={pressKitZipUrl} size={pressKitZipSize} {sources} />
		</div>
	</div>
	{#if backLink}<div class="presskit-grid"><a class="presskit-link parent" href={backLink.url}>← {backLink.title}</a></div>{/if}

	<div class="presskit-grid" class:with-sidebar={showSidebar}>
		{#if showSidebar}<Sidebar {sections} />{/if}
		<div class="presskit-main-content">
			<div class="two-column-layout" class:split={sections.some(section => section.id === "description")}>
				<section class="presskit-section" id="factsheet">
					<h2 class="presskit-section-title">Factsheet</h2>
					<dl class="presskit-info-grid">
						{#each facts as fact}
							{#if fact.value}
								<div class="presskit-info-item">
									<dt class="presskit-info-label">{fact.label}</dt>
									<dd class="presskit-info-value">
										{#if fact.url}
											<a href={fact.url} class="presskit-link">{fact.label === "Website" ? "Official Website" : fact.value}{#if fact.label === "Website" || fact.label === "Store"} ↗{/if}</a>
										{:else}
											{fact.value}
										{/if}
									</dd>
								</div>
							{/if}
						{/each}
					</dl>
				</section>
				<slot name="intro" />
			</div>
			<slot />
		</div>
	</div>
</div>

<style>
	.presskit-header {
		position: relative;
		background: var(--pk-primary);
		color: var(--presskit-on-primary, white);
		display: grid;
		grid-template-columns: minmax(0,1fr);
		align-items: center;
		padding-block: clamp(2rem, 4vw, 4rem);
	}
	.presskit-banner { position: absolute; inset: 0; }
	.presskit-banner img {
		width: 100%; height: 100%;
		object-fit: var(--presskit-banner-object-fit);
		object-position: var(--presskit-banner-object-position);
	}
	.presskit-header .presskit-grid { position: relative; gap: .75rem; }
	h1 { margin: 0; line-height: 1.15; font-size: clamp(2rem, 4vw, 3rem); }
	.presskit-subtitle { margin: 0; font-size: 1.125rem; max-width: 72ch; }
	.has-banner :is(h1:not(:has(img)), p) {
		width: fit-content; padding: .2em .45em; background: #000b; color: white;
	}
	.steam-hero { aspect-ratio: 3840/1240; width: 100%; min-height: 180px; padding-block: 1rem; }
	.presskit-logo { max-width: 100%; height: auto; display: block; }
	.steam-logo { width: clamp(200px, 40vw, 510px); aspect-ratio: 2/1; object-fit: contain; object-position: left; }
	.bar { background: var(--pk-bg); border-bottom: 1px solid var(--pk-border); position: sticky; top: 0; z-index: 3; }
	.bar .actions { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .5rem; align-items: center; padding-block: .5rem; }
	.actions > :global(.zip-control) { margin-left: auto; }
	.parent { padding-top: 1rem; justify-self: start; }
	.presskit-grid.with-sidebar { grid-template-columns: 210px minmax(0, 1fr); gap: 2rem; align-items: start; }
	.presskit-main-content { min-width: 0; container-type: inline-size; }
	.two-column-layout { display: grid; gap: var(--pk-space); }
	@container (min-width: 680px) {
		.split { grid-template-columns: minmax(0,2fr) minmax(0,3fr); gap: 5%; }
	}
	dl, dd { margin: 0; }
	.presskit-info-item {
		display: grid;
		grid-template-columns: min(36%, 8rem) minmax(0,1fr);
		gap: .625rem;
		font-size: .9375rem;
		padding-block: .2rem;
	}
	@media (max-width: 900px) {
		.presskit-grid.with-sidebar { grid-template-columns: minmax(0,1fr); gap: 0; }
	}
	@media (max-height: 440px) { .bar { position: relative; } }
</style>
