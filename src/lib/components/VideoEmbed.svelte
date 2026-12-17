<script lang="ts">
	import { onMount } from 'svelte';
	import type { VideoEmbed as VideoEmbedType } from '../types';
	import { downloadName, embedUrl, externalUrl } from '../utils/media';

	export let title = 'Videos';
	export let videos: VideoEmbedType[] = [];
	export let twitchParent = '';
	export let filenamePrefix = '';

	let hostname = '';
	let loaded: Record<string, boolean> = {};
	onMount(() => { hostname = window.location.hostname; });
</script>

<section class="presskit-section">
	<div class="presskit-heading"><h2 class="presskit-section-title">{title}</h2><slot /></div>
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
				{:else if player && !loaded[video.url] && !video.autoplay}
					<button type="button" aria-label={'Load ' + video.platform + ' video: ' + label} on:click={() => loaded[video.url] = true}>
						{#if video.poster}<img src={video.poster} alt="" loading="lazy" />{/if}
						<span>▶ Load {video.platform === 'youtube' ? 'YouTube' : video.platform === 'vimeo' ? 'Vimeo' : 'Twitch'} video</span>
					</button>
				{:else if player}
					<iframe
						src={player}
						title={label}
						loading="lazy"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
					></iframe>
				{:else}
					<p>{externalUrl(video.url) ? "Watch on the provider’s site" : "Video unavailable"}</p>
				{/if}
				<div class="video-actions">
					{#if video.platform !== 'local' && externalUrl(video.url)}
						<a class="presskit-link" href={video.url} target="_blank" rel="noopener noreferrer">
							{label} ↗
						</a>
					{:else}
						<span>{label}</span>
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
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(285px, 26%)), 1fr));
		gap: 24px;
	}

	button, iframe, video, p {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border: 0;
		background: #111;
		color: white;
		margin: 0;
		padding: 0;
		border-radius: var(--pk-radius);
	}
	button, p { display: grid; place-items: center; position: relative; font: inherit; }
	button { cursor: pointer; }
	button img { position: absolute; width: 100%; height: 100%; object-fit: contain; }
	button span { position: relative; background: #000c; padding: .5rem 1rem; }
	a { display: inline-flex; align-items: center; min-height: 44px; }

	.video-actions {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		min-height: 44px;
		align-items: center;
		gap: 8px;
		font-size: 0.9375rem;
	}
</style>
