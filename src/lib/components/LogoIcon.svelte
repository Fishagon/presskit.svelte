<script lang="ts">
	import type { LogoAsset } from '../types';
	import { extensionFromUrl, logoAssetsToZipSources } from '../utils/archive';
	import ZipDownload from './ZipDownload.svelte';

	export let title: string = 'Logo & Icon';
	export let assets: LogoAsset[] = [];
	export let zipUrl: string | undefined = undefined;
	export let archiveName: string | undefined = undefined;

	function metadata(asset: LogoAsset) {
		const format = asset.format || extensionFromUrl(asset.downloadUrl || asset.url)?.toUpperCase();
		const size = asset.width && asset.height ? asset.width + ' × ' + asset.height : '';
		return [asset.variant, format, size].filter(Boolean).join(' · ');
	}
</script>

<section class="presskit-section">
	<h2 class="presskit-section-title">{title}</h2>
	<div class="logo-grid">
		{#each assets as asset}
			{@const original = asset.downloadUrl || asset.url}
			{@const label = asset.label || (asset.type === 'logo' ? 'Logo' : asset.type === 'icon' ? 'Icon' : 'Artwork')}
			<a href={original} target="_blank" rel="noopener noreferrer" download class="logo-item">
				<img src={asset.url} alt={asset.alt ?? ''} class="logo-image" class:artwork={asset.type === 'artwork'} loading="lazy" />
				<strong>{label}</strong>
				{#if metadata(asset)}<span>{metadata(asset)}</span>{/if}
				<span class="presskit-link">Download original</span>
			</a>
		{/each}
	</div>
	<ZipDownload
		label={'Download ' + title + ' as ZIP'}
		archiveName={archiveName || title + ' assets'}
		sources={logoAssetsToZipSources(assets)}
		{zipUrl}
	/>
</section>

<style>
	.logo-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr));
		gap: 24px;
		margin-bottom: 24px;
	}

	.logo-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
		text-align: center;
		color: var(--color-secondary);
		text-decoration: none;
		overflow-wrap: anywhere;
	}

	.logo-image {
		width: 100%;
		box-sizing: border-box;
		height: 150px;
		object-fit: contain;
		border: 1px solid var(--color-border);
		padding: 16px;
		margin-bottom: 4px;
		background: repeating-conic-gradient(#d8dce0 0 25%, #eef1f3 0 50%) 0 0 / 24px 24px;
	}

	.logo-image.artwork {
		padding: 0;
		background: var(--color-primary);
	}

	.logo-item span { font-size: 0.875rem; }
	.logo-item:hover .presskit-link { text-decoration: underline; }
</style>
