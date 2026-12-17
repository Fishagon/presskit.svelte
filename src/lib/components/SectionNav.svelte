<script lang="ts">
	import { onMount } from 'svelte';
	import type { Section } from '../utils/presskit';

	export let sections: Section[];
	const shortcuts: Record<string, string> = {
		factsheet: 'Overview', trailers: 'Videos', videos: 'Videos', images: 'Images',
		screenshots: 'Images', gifs: 'Gameplay GIFs', artwork: 'Artwork', logo: 'Artwork', contact: 'Contact', projects: 'Projects'
	};
	$: hasGifs = sections.some(section => section.id === 'gifs');
	let menu: HTMLDetailsElement;
	let active = '';
	let toggle: HTMLElement;
	let nav: HTMLElement;

	function update() {
		const edge = nav.getBoundingClientRect().bottom;
		let current = sections[0]?.id;
		for (const { id } of sections) {
			const node = document.getElementById(id);
			if (!node || node.getBoundingClientRect().top > edge + 32) continue;
			// The desktop introduction has two anchors on the same row.
			if (id === 'description' && node.getBoundingClientRect().top ===
				document.getElementById('factsheet')?.getBoundingClientRect().top) continue;
			current = id;
		}
		active = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1
			? sections[sections.length - 1]?.id : current;
	}

	onMount(() => {
		update();
		window.addEventListener('scroll', update, { passive: true });
		return () => window.removeEventListener('scroll', update);
	});

	function close(event: Event) {
		if (!nav.contains(event.target as Node)) menu.open = false;
	}
</script>

<svelte:window on:click={close} on:focusin={close} on:keydown={event => {
	if (menu.open && event.key === 'Escape') {
		menu.open = false;
		toggle.focus();
	}
}} />

<nav bind:this={nav} aria-label="Contents">
	{#each sections.filter(section => shortcuts[section.id]) as section}
		<a class="shortcut" href={'#' + section.id} aria-current={active === section.id ? 'location' : undefined}
			on:click={() => menu.open = false}>
			{hasGifs && ['videos', 'images', 'trailers', 'screenshots'].includes(section.id) ? section.title : shortcuts[section.id]}
		</a>
	{/each}
	<details bind:this={menu} class:limited={sections.every(section => shortcuts[section.id])}>
		<summary bind:this={toggle}>Contents <span aria-hidden="true"></span></summary>
		<div class="links">
			{#each sections as section}
				<a href={'#' + section.id} class:primary={!!shortcuts[section.id]}
					aria-current={active === section.id ? 'location' : undefined}
					on:click={() => menu.open = false}>{section.title}</a>
			{/each}
		</div>
	</details>
</nav>

<style>
	nav, .links { display: flex; align-items: center; flex-wrap: wrap; gap: 0 clamp(.75rem, 2vw, 2rem); }
	nav { position: relative; }
	a, summary {
		display: inline-flex;
		align-items: center;
		gap: .35rem;
		color: var(--pk-text);
		text-decoration: none;
		background: transparent;
		border: 0;
		padding: 0;
		min-height: 44px;
		font: inherit;
		font-size: .9375rem;
		font-weight: 600;
		cursor: pointer;
	}
	summary span::after { content: '+'; }
	details[open] summary span::after { content: '−'; }
	a:hover, summary:hover, a[aria-current] { color: var(--pk-link); text-decoration: underline; text-underline-offset: 5px; }
	.limited, .primary { display: none; }
	.links {
		position: absolute;
		top: 100%;
		right: 0;
		width: min(18rem, 85vw);
		padding: .5rem 1rem;
		max-height: 60vh;
		overflow: auto;
		background: var(--pk-bg);
		border: 1px solid var(--pk-border);
	}
	.links a { width: 100%; }
	@media (max-width: 960px) {
		.shortcut { display: none; }
		.limited { display: block; }
		.primary { display: inline-flex; }
		.links { left: 0; right: auto; }
	}
</style>
