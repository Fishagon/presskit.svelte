<script lang="ts">
	import type { MediaItem } from '../types';
	import { downloadName } from '../utils/media';

	export let title = 'Screenshots';
	export let media: MediaItem[] = [];
	export let filenamePrefix = '';

	const browser = typeof window !== 'undefined';
	let lightbox: HTMLDialogElement;
	let current = -1;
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
		const kind = isVideo(item) ? 'video' : 'screenshot';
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


	$: if (browser) {
		media.forEach((item) => {
			if (isVideo(item) && !item.thumbnail && !item.poster) {
				void requestThumbnail(item);
			}
		});
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<section class="presskit-section">
	<h2 class="presskit-section-title">{title}</h2>
	<div class="media-grid">
		{#each media as item, index}
			{@const preview = item.thumbnail || item.poster || generatedThumbnails[item.url]}
			{@const label = item.alt || item.caption || (isVideo(item) ? 'Video ' : 'Image ') + (index + 1)}
			<div>
				<button class="media-item" on:click={() => openLightbox(index)} type="button"
					aria-haspopup="dialog" aria-label={'View ' + label}>
					{#if isVideo(item)}
						<span class="media-video">
							<video src={item.url} poster={preview} muted playsinline preload="metadata" autoplay={item.autoplay}></video>
							<span class="media-badge">Video</span>
						</span>
					{:else}
						<img src={preview || item.url} alt={label} loading="lazy" />
					{/if}
				</button>
				<div class="media-caption">
					<span>{item.caption || ''}</span>
					<a class="presskit-link" href={item.downloadUrl || item.url} download={getName(item, index)}
						aria-label={'Download ' + label} target="_blank" rel="noopener noreferrer">Download</a>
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
						muted={selectedMedia.autoplay ?? false}
						autoplay={selectedMedia.autoplay}
					>
						{#if selectedMedia.captionsUrl}
							<track kind="captions" src={selectedMedia.captionsUrl}
								srclang={selectedMedia.captionsLanguage || 'en'} label={selectedMedia.captionsLabel || 'Captions'} />
						{/if}
					</video>
				{:else}
					<img src={selectedMedia.url} alt={selectedMedia.alt || selectedMedia.caption || 'Image'} />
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
	.media-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
		gap: 16px;
	}

	.media-item {
		display: block;
		width: 100%;
		background: none;
		border: 1px solid var(--color-border);
		padding: 0;
		cursor: pointer;
		transition: transform 0.2s, box-shadow 0.2s;
		overflow: hidden;
	}

	.media-item:hover {
		transform: translateY(-4px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
	}

	.media-item img {
		width: 100%;
		height: 200px;
		object-fit: cover;
		display: block;
	}

	.media-video {
		display: block;
		position: relative;
		width: 100%;
		height: 200px;
		overflow: hidden;
		background: black;
	}

	.media-video video {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.media-badge {
		position: absolute;
		top: 12px;
		left: 12px;
		padding: 4px 8px;
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: white;
		background: rgba(0, 0, 0, 0.7);
		border-radius: 999px;
		pointer-events: none;
	}


	.media-caption {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		padding-top: 8px;
		font-size: 0.9375rem;
		color: var(--color-secondary);
	}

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

	@media (prefers-reduced-motion: reduce) {
		.media-item:hover {
			transform: none;
			transition: none;
		}
	}
</style>
