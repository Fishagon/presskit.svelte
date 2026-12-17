<script lang="ts">
	import type { Project } from '../types';

	export let title: string = 'Projects';
	export let projects: Project[] = [];
</script>

<section class="presskit-section">
	<h2 class="presskit-section-title">{title}</h2>
	<ul class="projects-list">
		{#each projects as project}
			{@const key = project.steamAssets?.smallCapsule ? 'smallCapsule' : project.steamAssets?.headerCapsule ? 'headerCapsule' : 'mainCapsule'}
			{@const capsule = project.steamAssetDetails?.[key]?.thumbnail || project.steamAssets?.[key]}
			<li class="project-item">
				<a href={project.url} class="project-link">
					{#if capsule}
						<img src={capsule} alt="" loading="lazy" />
					{/if}
					{project.title}
				</a>
				{#if project.description}
					<p class="project-description">{project.description}</p>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.projects-list {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.project-item {
		padding: 12px 0;
		border-bottom: 1px solid var(--pk-border, var(--color-border));
	}

	.project-item:last-child {
		border-bottom: none;
	}

	.project-link {
		color: var(--pk-link, var(--color-accent));
		text-decoration: none;
		font-size: 1.125rem;
		font-weight: 600;
	}

	.project-link img {
		display: block;
		width: min(100%, 231px);
		aspect-ratio: 2 / 1;
		object-fit: contain;
		object-position: left;
		margin-bottom: 8px;
	}

	.project-link:hover {
		text-decoration: underline;
	}

	.project-description {
		margin: 8px 0 0 0;
		color: var(--pk-muted, var(--color-secondary));
		font-size: 0.875rem;
	}
</style>
