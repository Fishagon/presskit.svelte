<script lang="ts">
	import { base } from '$app/paths';
	import { StudioPresskit, type StudioInfo, type LogoAsset } from '$lib';
	import { assets, gameUrl, contact, bio, media, gifs, videos, steamAssets, team, metadata, lastUpdated, pressReleases } from '../demo';

	const studio: StudioInfo = {
		name: 'Skyloom', description: 'Quiet games about travel',
		founded: '2023', basedIn: 'Portland, Oregon', contact
	};
	const logos: LogoAsset[] = [
		{ type: 'icon', label: 'Skyloom balloon', url: `${assets}/icon.svg`, format: 'SVG' }
	];
</script>

<StudioPresskit
	{studio} {logos} {videos} {gifs} {media} {lastUpdated} {pressReleases}
	metadata={metadata(studio.name)} showSidebar
	banner={{ url: `${assets}/hero.jpg`, alt: 'A balloon crossing the mountains', minHeight: '240px' }}
	description={bio}
	history="<p>Alex and Emma founded Skyloom after building a tabletop balloon simulator together in 2023. Their first digital game, <em>Driftlight</em>, grew from that experiment.</p>"
	projects={[{ title: 'Driftlight', url: gameUrl, description: 'A balloon voyage through three mountain passes.', steamAssets }]}
	additionalLinks={[{ title: 'Driftlight store listing (demo)', url: `${assets}/listing.txt` }]}
	team={[...team]}
/>
<footer><a href="{base}/">← All demos</a> · Fictional studio and sample contact details</footer>

<style>
	footer { padding: 2rem; text-align: center; }
</style>
