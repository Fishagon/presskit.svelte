<script lang="ts">
	import type { LogoAsset, MediaItem, VideoEmbed as Video } from '../types';
	import { mediaItemsToZipSources, videoEmbedsToZipSources } from '../utils/archive';
	import MediaGallery from './MediaGallery.svelte';
	import VideoEmbed from './VideoEmbed.svelte';
	import LogoIcon from './LogoIcon.svelte';
	import ZipDownload from './ZipDownload.svelte';

	export let name: string;
	export let studio = false;
	export let media: MediaItem[];
	export let videos: Video[];
	export let artwork: LogoAsset[];
	export let mediaZipUrl: string | undefined = undefined;
	export let videoZipUrl: string | undefined = undefined;
	export let artworkZipUrl: string | undefined = undefined;

	$: videoSources = videoEmbedsToZipSources(videos);
	$: allVideosAvailable = videos.every(video => video.platform === 'local' || video.downloadUrl);
</script>

{#if videos.length || videoZipUrl}
	<div id={studio ? 'videos' : 'trailers'}>
		{#if videos.length}
			<VideoEmbed title={studio ? 'Videos' : 'Trailers & Gameplay'} {videos} filenamePrefix={name} />
		{/if}
		<ZipDownload
			label={videoZipUrl || allVideosAvailable ? 'Download all videos as ZIP' : 'Download available videos as ZIP'}
			archiveName={name + ' videos'}
			zipUrl={videoZipUrl}
			sources={videoSources}
		/>
	</div>
{/if}

{#if media.length || mediaZipUrl}
	<div id={studio ? 'images' : 'screenshots'}>
		{#if media.length}
			<MediaGallery title={studio ? 'Images' : 'Screenshots'} {media} filenamePrefix={name} />
		{/if}
		<ZipDownload
			label="Download all images as ZIP"
			archiveName={name + (studio ? ' images' : ' screenshots')}
			zipUrl={mediaZipUrl}
			sources={mediaItemsToZipSources(media)}
		/>
	</div>
{/if}

{#if artwork.length || artworkZipUrl}
	<div id={studio ? 'logo' : 'artwork'}>
		<LogoIcon
			title={studio ? 'Logo & Icon' : 'Artwork'}
			assets={artwork}
			zipUrl={artworkZipUrl}
			archiveName={name + (studio ? ' logos' : ' artwork')}
		/>
	</div>
{/if}
