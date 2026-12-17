<script lang="ts">
	import { onMount } from 'svelte';
	import type { VideoEmbed as VideoEmbedType } from '../types';
	import { downloadName, embedUrl, externalUrl } from '../utils/media';

	export let title = 'Videos';
	export let videos: VideoEmbedType[] = [];
	export let twitchParent = '';
	export let filenamePrefix = '';

	let hostname = '';
	onMount(() => { hostname = window.location.hostname; });
</script>

<section class="presskit-section">
	<h2 class="presskit-section-title">{title}</h2>
	<div class="video-grid">
		{#each videos as video, index}
			{@const label = video.title || 'Video ' + (index + 1)}
			{@const player = embedUrl(video, twitchParent || hostname)}
			{@const file = video.downloadUrl || (video.platform === 'local' ? video.url : undefined)}
			<div>
				{#if video.platform === 'local'}
					<video
						src={video.url}
						aria-label={label}
						poster={video.poster}
						controls
						preload="metadata"
						playsinline
						muted={video.muted ?? video.autoplay ?? false}
						autoplay={video.autoplay}
						loop={video.loop}
					>
						{#if video.captionsUrl}
							<track kind="captions" src={video.captionsUrl}
								srclang={video.captionsLanguage || 'en'} label={video.captionsLabel || 'Captions'} />
						{/if}
					</video>
				{:else if player}
					<iframe
						src={player}
						title={label}
						loading="lazy"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
					></iframe>
				{:else if !externalUrl(video.url)}
					<p>Video unavailable</p>
				{/if}
				<div class="video-actions">
					{#if video.platform !== 'local' && externalUrl(video.url)}
						<a class="presskit-link" href={video.url} target="_blank" rel="noopener noreferrer">
							{video.title || 'Watch video'} ↗
						</a>
					{:else if video.title}
						<span>{video.title}</span>
					{/if}
					{#if file}
						<a href={file} class="presskit-link" download={downloadName(file, video.filename, filenamePrefix + ' video', index)}
							aria-label={'Download ' + label} target="_blank" rel="noopener noreferrer">Download</a>
					{/if}
				</div>
			</div>
		{/each}
	</div>
</section>

<style>
	.video-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
		gap: 24px;
	}

	iframe, video {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border: 0;
		background: #000;
	}

	.video-actions {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		padding-top: 8px;
		gap: 8px;
		font-size: 0.9375rem;
	}
</style>
