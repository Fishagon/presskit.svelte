<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';

	export let sections: { id: string; title: string }[] = [];

	let activeSection = '';
	let collapsible = false;
	let expanded = false;
	onMount(() => { collapsible = true; });

	let observer: IntersectionObserver | undefined;
	let destroyed = false;

	async function observeSections(items: typeof sections) {
		if (typeof IntersectionObserver === 'undefined') return;
		await tick();
		if (destroyed) return;
		observer?.disconnect();
		observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						activeSection = entry.target.id;
					}
				});
			},
			{ rootMargin: '0px 0px -50% 0px' }
		);

		items.forEach(({ id }) => {
			const element = document.getElementById(id);
			if (element) observer?.observe(element);
		});
	}

	$: observeSections(sections);
	onDestroy(() => {
		destroyed = true;
		observer?.disconnect();
	});
</script>

<aside class="sidebar">
	<nav class="sidebar-nav" class:collapsible aria-label="Contents">
		<p class="sidebar-title">Contents</p>
		<button type="button" aria-expanded={expanded} on:click={() => expanded = !expanded}>
			Contents <span aria-hidden="true">{expanded ? '−' : '+'}</span>
		</button>
		<ul class="sidebar-links" class:expanded>
			{#each sections as section}
				<li>
					<a
						class="sidebar-link"
						class:active={activeSection === section.id}
						href={'#' + section.id}
						aria-current={activeSection === section.id ? 'location' : undefined}
					>
						{section.title}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</aside>

<style>
	.sidebar {
		box-sizing: border-box;
		position: sticky;
		top: calc(var(--pk-bar, 60px) + 16px);
		height: fit-content;
		max-height: calc(100vh - var(--pk-bar, 60px) - 32px);
		overflow-y: auto;
		background: var(--pk-surface, #f3f5f7);
		border: 1px solid var(--pk-border, var(--color-border));
		border-radius: 4px;
		padding: 20px;
	}

	button { display: none; }

	.sidebar-title {
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--pk-muted, var(--color-secondary));
		margin: 0 0 16px 0;
	}

	.sidebar-links {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.sidebar-links li {
		margin-bottom: 4px;
	}

	.sidebar-link {
		box-sizing: border-box;
		display: block;
		min-height: 44px;
		width: 100%;
		text-align: left;
		padding: 8px 12px;
		background: none;
		border: none;
		color: var(--pk-text, var(--color-text));
		text-decoration: none;
		font-size: 0.875rem;
		cursor: pointer;
		border-left: 2px solid transparent;
	}

	.sidebar-link:hover {
		background: var(--pk-bg, white);
		border-left-color: var(--pk-border, var(--color-border));
	}

	.sidebar-link.active {
		color: var(--pk-link, var(--color-accent));
		border-left-color: var(--pk-link, var(--color-accent));
		background: var(--pk-bg, white);
		font-weight: 500;
	}

	@media (max-width: 900px) {
		.collapsible button {
			display: flex;
			justify-content: space-between;
			width: 100%;
			padding: 8px;
			border: 0;
			background: transparent;
			font: inherit;
			font-weight: 600;
			color: inherit;
			cursor: pointer;
		}

		.collapsible .sidebar-title, .collapsible .sidebar-links:not(.expanded) {
			display: none;
		}

		.sidebar {
			position: static;
			max-height: none;
			padding: 12px;
		}

		.sidebar-links {
			display: flex;
			flex-wrap: wrap;
			gap: 4px;
		}

		.sidebar-link {
			padding: 8px;
		}
	}
</style>
