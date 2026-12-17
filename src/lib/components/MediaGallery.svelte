<script lang="ts">
	import { onMount } from 'svelte';
	import { extensionFromUrl } from '../utils/archive';
	import type { MediaItem, LogoAsset } from '../types';
	import { downloadName } from '../utils/media';

	export let title = 'Screenshots';
	export let media: MediaItem[] = [];
	export let gameplayGifs = false;
	export let filenamePrefix = '';

	export let branding: LogoAsset[] = [];

	function details(item: MediaItem) {
		const format = item.format || extensionFromUrl(item.downloadUrl || item.url)?.toUpperCase();
		const dimensions = item.width && item.height ? item.width + ' × ' + item.height : '';
		return [format, dimensions, item.size].filter(Boolean).join(' · ');
	}

	const browser = typeof window !== 'undefined';
	let lightbox: HTMLDialogElement;
	let current = -1;
	let motionAllowed = false;
	let paused = false;
	$: animate = motionAllowed && !paused;

	onMount(() => {
		if (!gameplayGifs) return;
		const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
		const sync = () => {
			motionAllowed = !preference.matches;
			if (!motionAllowed) lightbox?.querySelector('video')?.pause();
		};
		sync();
		preference.addEventListener('change', sync);
		return () => preference.removeEventListener('change', sync);
	});

	// Gate autoplay on visibility so offscreen clips never start during hydration.
	function loopPreview(video: HTMLVideoElement, enabled: boolean) {
		let visible = typeof IntersectionObserver === 'undefined';
		function sync() {
			video.autoplay = enabled && visible;
			if (video.autoplay) void video.play().catch(() => { /* Playback can be blocked or interrupted by scrolling. */ });
			else video.pause();
		}
		const observer = visible ? undefined : new IntersectionObserver(entries => {
			visible = entries[entries.length - 1].isIntersecting;
			sync();
		});
		observer?.observe(video);
		sync();
		return {
			update(value: boolean) {
				enabled = value;
				sync();
			},
			destroy() {
				observer?.disconnect();
				video.pause();
			}
		};
	}
	let selectedMedia: MediaItem | undefined;
	$: selectedMedia = media[current];
	$: if (lightbox?.open && !selectedMedia) lightbox.close();

	let generatedThumbnails: Record<string, string> = {};
	const generatingThumbnails = new Set<string>();
	const failedThumbnails = new Set<string>();

	function openLightbox(index: number) {
		current = index;
		lightbox.showModal();
	}

	function navigate(offset: number) {
		current = (current + offset + media.length) % media.length;
	}

	function handleKeydown(event: KeyboardEvent) {
		if (!lightbox?.open || media.length < 2 || event.target instanceof HTMLVideoElement) return;
		if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
			event.preventDefault();
			navigate(event.key === 'ArrowLeft' ? -1 : 1);
		}
	}

	function getName(item: MediaItem, index: number) {
		if (branding.length) return '';
		const kind = gameplayGifs ? 'gif' : isVideo(item) ? 'video' : 'screenshot';
		return downloadName(item.downloadUrl || item.url, item.filename, filenamePrefix + ' ' + kind, index);
	}

	function isVideo(item: MediaItem): boolean {
		if (item.type) {
			return item.type === 'video';
		}
		const [, extension = ''] = /\.([a-z0-9]+)$/i.exec(item.url.split(/[?#]/)[0]) || [];
		return ['mp4', 'webm', 'ogg', 'mov', 'm4v'].includes(extension.toLowerCase());
	}

	async function requestThumbnail(item: MediaItem) {
		const key = item.url;
		if (!browser || generatedThumbnails[key] || generatingThumbnails.has(key) || failedThumbnails.has(key)) {
			return;
		}

		generatingThumbnails.add(key);
		const thumbnail = await generateThumbnail(item);
		generatingThumbnails.delete(key);

		if (thumbnail) {
			generatedThumbnails = { ...generatedThumbnails, [key]: thumbnail };
		} else {
			failedThumbnails.add(key);
		}
	}

	// Capture a random frame to use when videos do not provide a thumbnail/poster.
	async function generateThumbnail(item: MediaItem): Promise<string | null> {
		if (!browser) {
			return null;
		}

		return new Promise((resolve) => {
			const video = document.createElement('video');
			video.crossOrigin = 'anonymous';
			video.preload = 'auto';
			video.muted = true;
			video.playsInline = true;
			video.src = item.url;

			let captured = false;

			const finalize = (dataUrl: string | null) => {
				video.removeEventListener('loadedmetadata', handleLoadedMetadata);
				video.removeEventListener('seeked', handleSeeked);
				video.removeEventListener('loadeddata', handleLoadedData);
				video.removeEventListener('error', handleError);
				video.pause();
				video.removeAttribute('src');
				video.load();
				resolve(dataUrl);
			};

			const attemptCapture = () => {
				if (captured || video.readyState < 2) {
					return;
				}
				captured = true;

				try {
					const canvas = document.createElement('canvas');
					const width = Math.min(640, video.videoWidth);
					const height = Math.round(video.videoHeight * width / video.videoWidth);

					if (!width || !height) {
						finalize(null);
						return;
					}

					canvas.width = width;
					canvas.height = height;

					const context = canvas.getContext('2d');
					if (!context) {
						finalize(null);
						return;
					}

					context.drawImage(video, 0, 0, width, height);
					finalize(canvas.toDataURL('image/jpeg', 0.82));
				} catch (error) {
					console.warn('Unable to capture media thumbnail', error);
					finalize(null);
				}
			};

			const handleLoadedMetadata = () => {
				const duration = video.duration;
				const hasDuration = Number.isFinite(duration) && duration > 0.2;
				if (hasDuration) {
					const randomTime = Math.random() * duration;
					const clamped = Math.min(Math.max(randomTime, 0), Math.max(duration - 0.1, 0));
					if (clamped > 0) {
						video.currentTime = clamped;
						return;
					}
				}
				attemptCapture();
			};

			const handleSeeked = () => {
				attemptCapture();
			};

			const handleLoadedData = () => {
				attemptCapture();
			};

			const handleError = () => {
				finalize(null);
			};

			video.addEventListener('loadedmetadata', handleLoadedMetadata);
			video.addEventListener('seeked', handleSeeked);
			video.addEventListener('loadeddata', handleLoadedData);
			video.addEventListener('error', handleError);
			video.load();
		});
	}


	$: if (browser && !gameplayGifs) {
		media.forEach((item) => {
			if (isVideo(item) && !item.thumbnail && !item.poster) {
				void requestThumbnail(item);
			}
		});
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<section class="presskit-section">
	<div class="presskit-heading">
		<h2 class="presskit-section-title">{title}</h2>
		{#if gameplayGifs && motionAllowed && media.length}
			<button class="presskit-link motion" type="button" on:click={() => paused = !paused}>
				{paused ? 'Play previews' : 'Pause previews'}
			</button>
		{/if}
		<slot />
	</div>
	<div class="media-grid" class:branding={branding.length > 0}>
		{#each media as item, index}
			{@const preview = item.thumbnail || item.poster || generatedThumbnails[item.url]}
			{@const label = item.alt || item.caption || (gameplayGifs ? 'Gameplay GIF ' : isVideo(item) ? 'Video ' : 'Image ') + (index + 1)}
			{@const name = item.caption || label}
			{@const brand = branding[index] && branding[index].type !== 'artwork'}
			<div class="asset" class:brand>
				<button class="media-item" on:click={() => openLightbox(index)} type="button"
					aria-haspopup="dialog" aria-label={'Preview ' + name}>
					{#if gameplayGifs && isVideo(item)}
						{#key item.url}
							<video use:loopPreview={animate && current < 0 && item.autoplay !== false}
								src={item.url} poster={preview} muted loop playsinline preload={preview ? 'none' : 'metadata'}></video>
						{/key}
					{:else if gameplayGifs && animate && item.autoplay !== false}
						<img src={item.url} alt={label} loading="lazy" />
					{:else if gameplayGifs && !preview}
						<span class="presskit-link">View GIF</span>
					{:else if isVideo(item)}
						<span class="media-video">
							<video src={item.url} poster={preview} muted playsinline preload={preview ? "none" : "metadata"} autoplay={item.autoplay}></video>
							<span class="media-badge">Video</span>
						</span>
					{:else}
						<img src={preview || item.url} alt={label} loading="lazy" />
					{/if}
				</button>
				<div class="media-caption">
					<div><strong>{name}</strong><small>{details(item)}</small></div>
					<a class="presskit-link" href={item.downloadUrl || item.url} download={getName(item, index)}
						aria-label={'Download ' + name} target="_blank" rel="noopener noreferrer">Download</a>
				</div>
			</div>
		{/each}
	</div>
</section>

<dialog bind:this={lightbox} aria-label={title} on:close={() => current = -1}>
	<button class="close" type="button" on:click={() => lightbox.close()}>Close</button>
	<button class="backdrop" aria-label="Close preview" tabindex="-1" type="button" on:click={() => lightbox.close()}></button>
	{#if selectedMedia}
		{@const file = selectedMedia.downloadUrl || selectedMedia.url}
		<div class="preview">
			{#key selectedMedia}
				{#if isVideo(selectedMedia)}
					<video
						src={selectedMedia.url}
						aria-label={selectedMedia.alt || selectedMedia.caption || 'Video'}
						controls
						playsinline
						poster={selectedMedia.poster || selectedMedia.thumbnail || generatedThumbnails[selectedMedia.url]}
						loop={gameplayGifs}
						muted={gameplayGifs || (selectedMedia.autoplay ?? false)}
						autoplay={gameplayGifs ? animate && selectedMedia.autoplay !== false : selectedMedia.autoplay}
					>
						{#if selectedMedia.captionsUrl}
							<track kind="captions" src={selectedMedia.captionsUrl}
								srclang={selectedMedia.captionsLanguage || 'en'} label={selectedMedia.captionsLabel || 'Captions'} />
						{/if}
					</video>
				{:else}
					<img src={branding.length ? file : selectedMedia.url} alt={selectedMedia.alt || selectedMedia.caption || 'Image'} />
				{/if}
			{/key}
			<div aria-live="polite" aria-atomic="true">
				{current + 1} / {media.length} {selectedMedia.caption || selectedMedia.alt || ''}
			</div>
			<div class="controls">
				{#if media.length > 1}
					<button type="button" on:click={() => navigate(-1)}>Previous</button>
					<button type="button" on:click={() => navigate(1)}>Next</button>
				{/if}
				<a href={file} target="_blank" rel="noopener noreferrer">Open original</a>
				<a href={file} download={getName(selectedMedia, current)} target="_blank" rel="noopener noreferrer">Download</a>
			</div>
		</div>
	{/if}
</dialog>

<style>
	.motion {
		border: 0;
		background: transparent;
		font: inherit;
		min-height: 44px;
		cursor: pointer;
	}
	.media-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, max(280px, 26%)), 1fr));
		gap: 1.25rem;
	}
	.branding {
		grid-template-columns: repeat(auto-fill, minmax(min(100%, max(135px, 18%)), 1fr));
		gap: clamp(.75rem, 2vw, 1.5rem);
	}
	.asset { display: flex; flex-direction: column; min-width: 0; overflow-wrap: anywhere; }
	.media-item {
		display: block;
		width: 100%;
		background: var(--pk-surface, #f3f5f7);
		border: 0;
		border-radius: var(--pk-radius, 5px);
		aspect-ratio: 16 / 9;
		padding: 0;
		cursor: zoom-in;
		overflow: hidden;
		position: relative;
	}
	.branding .media-item { aspect-ratio: 4 / 3; }
	.brand .media-item {
		background: repeating-conic-gradient(#dfe4ea 0 25%, #f1f3f6 0 50%) 0 0 / 20px 20px;
	}
	.brand .media-item img { padding: 8%; box-sizing: border-box; }
	.media-item img, .media-item video {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.media-badge {
		position: absolute;
		top: .5rem;
		left: .5rem;
		color: white;
		background: #000b;
		padding: .25rem .5rem;
	}
	.media-caption {
		display: flex;
		align-items: start;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: .5rem;
		font-size: .9375rem;
	}
	.media-caption div { padding-top: .5rem; }
	.media-caption small { display: block; font-size: .875rem; color: var(--pk-muted, #526174); }
	.media-caption a, .controls a { min-height: 44px; display: inline-flex; align-items: center; }
	.branding .media-caption { flex: 1; flex-direction: column; gap: 0; }
	.branding .media-caption a { margin-top: auto; }

	dialog {
		padding: 0;
		color: white;
		border: 0;
		background: transparent;
		max-width: 95vw;
		max-height: 95vh;
		text-align: center;
	}

	dialog::backdrop {
		background: rgb(0 0 0 / 92%);
	}

	dialog button {
		min-height: 44px;
		color: inherit;
		background: #263747;
		font: inherit;
		border: 1px solid #90a3b3;
		border-radius: 4px;
		padding: 8px 12px;
		cursor: pointer;
	}

	.close {
		position: relative;
		display: block;
		margin: 5px 5px 10px auto;
	}

	.backdrop {
		position: fixed;
		inset: 0;
		border: 0;
		background: transparent;
		z-index: -1;
	}

	.preview img, .preview video {
		max-width: 100%;
		max-height: 65vh;
		max-height: 65dvh;
		display: block;
		margin: 0 auto 8px;
	}

	.controls {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
		justify-content: center;
		padding: 12px;
	}

	.controls a {
		color: white;
	}
</style>
