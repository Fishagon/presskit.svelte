<script lang="ts">
	import { downloadAssetsAsZip, type ZipSource } from '../utils/archive';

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
			<a class="zip-download-button" href={zipUrl} download>{label}</a>
		{:else}
			<button type="button" class="zip-download-button" disabled={busy} on:click={download}>
				{busy ? progress : error ? 'Retry — ' + label : label}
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
		background: var(--color-primary, #2c3e50);
		color: white;
		border: 1px solid currentColor;
		border-radius: 4px;
		font: inherit;
		font-weight: 600;
		padding: 10px 18px;
		cursor: pointer;
		text-align: center;
		text-decoration: none;
	}

	.zip-download-button:hover { text-decoration: underline; }
	.zip-download-button:disabled { cursor: progress; }
	.progress {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
