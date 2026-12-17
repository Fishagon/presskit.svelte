<script lang="ts">
	import type { BannerImage, PresskitMetadata } from '../types';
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

<div class="presskit-container">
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

	<div class="presskit-grid" class:with-sidebar={showSidebar}>
		{#if showSidebar}<Sidebar {sections} />{/if}
		<div class="presskit-main-content">
			<div class="two-column-layout">
				<section class="presskit-section" id="factsheet">
					<h2 class="presskit-section-title">Factsheet</h2>
					<ZipDownload
						label="Download press kit"
						archiveName={name + ' press kit'}
						zipUrl={pressKitZipUrl}
						{sources}
					/>
					<dl class="presskit-info-grid">
						{#each facts as fact}
							{#if fact.value}
								<div class="presskit-info-item">
									<dt class="presskit-info-label">{fact.label}</dt>
									<dd class="presskit-info-value">
										{#if fact.url}
											<a href={fact.url} class="presskit-link">{fact.value}</a>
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
	.presskit-grid.with-sidebar {
		grid-template-columns: 250px minmax(0, 1fr);
		gap: 32px;
		align-items: start;
	}

	.presskit-main-content, .presskit-grid, .two-column-layout > * {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.two-column-layout {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(360px, 100%), 1fr));
		gap: 24px;
	}

	.presskit-info-grid {
		grid-template-columns: repeat(auto-fit, minmax(min(158px, 100%), 1fr));
	}

	.presskit-info-item {
		padding: 0;
	}

	.presskit-info-value {
		margin: 0;
	}

	.presskit-logo {
		max-width: 100%;
		height: auto;
		display: block;
	}

	.presskit-header.has-banner {
		text-shadow: 0 1px 6px #000;
	}

	.presskit-banner::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, rgb(0 0 0 / 60%), transparent);
	}

	.steam-hero {
		box-sizing: border-box;
		width: 100%;
		grid-template-columns: minmax(0, 1fr);
		aspect-ratio: 3840 / 1240;
		min-height: 200px;
		display: grid;
		align-items: center;
		padding: 24px;
	}

	.steam-hero .presskit-grid {
		width: 100%;
	}

	.presskit-logo.steam-logo {
		width: clamp(240px, 42vw, 540px);
	}

	@media (max-width: 1024px) {
		.presskit-grid.with-sidebar {
			grid-template-columns: 200px minmax(0, 1fr);
			gap: 24px;
		}
	}

	@media (max-width: 768px) {
		.presskit-grid.with-sidebar {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
