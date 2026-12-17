<script lang="ts">
	export let title: string = 'About';
	export let content: string;
	/** Render untrusted text literally. HTML mode requires trusted or sanitized content. */
	export let plainText = false;
</script>

<section class="presskit-section">
	<h2 class="presskit-section-title">{title}</h2>
	<div class="about-content" class:literal={plainText}>
		{#if plainText}{content}{:else}{@html content}{/if}
	</div>
</section>

<style>
	.literal {
		white-space: pre-wrap;
	}

	.about-content {
		max-width: 800px;
		line-height: 1.8;
		font-size: 1.125rem;
	}

	.about-content :global(p) {
		margin-bottom: 1rem;
	}

	.about-content :global(ul),
	.about-content :global(ol) {
		margin-left: 1.5rem;
		margin-bottom: 1rem;
	}
</style>
