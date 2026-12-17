<script lang="ts">
	import type { TeamMember } from '../types';

	export let title: string = 'Team & Collaborators';
	export let members: TeamMember[] = [];
</script>

<section class="presskit-section">
	<h2 class="presskit-section-title">{title}</h2>
	<div class="team-grid">
		{#each members as member}
			<div class="team-member">
				<div class="member-name">
					{#if member.website}
						<a href={member.website} target="_blank" rel="noopener noreferrer" class="presskit-link">
							{member.name}
						</a>
					{:else}
						{member.name}
					{/if}
				</div>
				<div class="member-role">{member.role}</div>
				{#if member.type}
					<div class="member-type">{member.type}</div>
				{/if}
			</div>
		{/each}
	</div>
</section>

<style>
	.team-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(250px, 100%), 1fr));
		gap: 16px;
	}

	.team-member {
		padding: 16px;
		border: 1px solid var(--pk-border, var(--color-border));
		background: var(--pk-surface, #f3f5f7);
	}

	.member-name {
		font-weight: 600;
		font-size: 1.125rem;
		color: var(--pk-heading, var(--color-primary));
		margin-bottom: 4px;
	}

	.member-role {
		color: var(--pk-muted, var(--color-secondary));
		font-size: 0.875rem;
		margin-bottom: 4px;
	}

	.member-type {
		color: var(--pk-link, var(--color-accent));
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}
</style>
