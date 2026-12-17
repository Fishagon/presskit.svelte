<script lang="ts">
	import { downloadAssetsAsZip, type ZipSource } from '../utils/archive';

	export let size = '';
	export let label: string;
	export let archiveName: string;
	export let sources: ZipSource[] = [];
	export let zipUrl: string | undefined = undefined;
	export let filenamePrefix: string | undefined = undefined;

	let busy = false;
	let error = '';
	let progress = '';

	async function download() {
		if (busy || !sources.length) return;
		busy = true;
		error = '';
		progress = 'Preparing ZIP…';
		try {
			const { failed } = await downloadAssetsAsZip(sources, {
				archiveName,
				filenamePrefix,
				onProgress: (status) => progress = status
			});
			if (failed.length) {
				const names = failed.slice(0, 3).join(', ');
				const rest = failed.length > 3 ? ' and ' + (failed.length - 3) + ' more' : '';
				error = 'ZIP unavailable. Could not retrieve ' + names + rest + '.';
			}
		} catch {
			error = 'Unable to prepare the ZIP. Try again or download individual files.';
		} finally {
			busy = false;
			progress = '';
		}
	}
</script>

{#if zipUrl || sources.length}
	<div class="zip-control">
		{#if zipUrl}
			<a class="zip-download-button" href={zipUrl} download>{label} <small>ZIP{size ? ' · ' + size : ''}</small></a>
		{:else}
			<button type="button" class="zip-download-button" aria-disabled={busy} on:click={download}>
				{busy ? progress : error ? 'Retry — ' + label : label}
				{#if !busy} <small>ZIP{size ? ' · ' + size : ''}</small>{/if}
			</button>
			<span role="status" class="progress">{progress}</span>
			{#if error}<span role="alert">{error}</span>{/if}
		{/if}
	</div>
{/if}

<style>
	.zip-control {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		overflow-wrap: anywhere;
	}

	.zip-download-button {
		display: inline-block;
		background: var(--pk-primary, #203952);
		color: var(--presskit-on-primary, white);
		border: none;
		border-radius: var(--pk-radius, 5px);
		font: inherit;
		font-weight: 600;
		font-size: .9375rem;
		min-height: 44px;
		padding: 10px 14px;
		cursor: pointer;
		text-align: center;
		text-decoration: none;
	}

	.zip-download-button:hover { background: var(--presskit-primary-hover, #12273c); }
	.zip-download-button[aria-disabled=true] { cursor: progress; }
	small { font-size: .875rem; font-weight: 400; }
	[role=alert] { max-width: 28rem; max-height: 6rem; overflow: auto; }
	@media (max-width: 480px) {
		.zip-download-button { font-size: .875rem; padding-inline: .5rem; }
	}
	.progress {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
