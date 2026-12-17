<script lang="ts">
	import type { LogoAsset } from '../types';
	import MediaGallery from './MediaGallery.svelte';
	import { logoAssetsToZipSources } from '../utils/archive';
	import ZipDownload from './ZipDownload.svelte';

	export let title: string = 'Logo & Icon';
	export let assets: LogoAsset[] = [];
	export let zipUrl: string | undefined = undefined;
	export let archiveName: string | undefined = undefined;

	export let zipSize = '';

	$: sorted = [...assets.filter(a => a.type !== 'artwork'), ...assets.filter(a => a.type === 'artwork')];
	$: media = sorted.map(asset => ({
		...asset,
		type: 'image' as const,
		caption: [asset.label || asset.type[0].toUpperCase() + asset.type.slice(1), asset.variant].filter(Boolean).join(' · ')
	}));
</script>

<MediaGallery {title} {media} branding={sorted}>
	<ZipDownload
		label={assets.some(asset => asset.type === 'artwork') ? 'Download Artwork' : 'Download Logos'}
		archiveName={archiveName || title + ' assets'}
		sources={logoAssetsToZipSources(assets)}
		size={zipSize}
		{zipUrl}
	/>
</MediaGallery>
