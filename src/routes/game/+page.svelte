<script lang="ts">
	import { base } from '$app/paths';
	import { GamePresskit, type GameInfo } from '$lib';
	import { assets, studioUrl, contact, artwork, bio, media, gifs, videos, steamAssets, team, metadata, lastUpdated, pressReleases } from '../demo';

	const game: GameInfo = {
		title: 'Driftlight',
		subtitle: 'A balloon voyage through three mountain passes',
		developer: 'Skyloom', developerUrl: studioUrl, publisher: 'Skyloom',
		genres: ['Exploration', 'Puzzle'], platforms: ['Windows', 'macOS'],
		playerCount: 'Single player', languages: ['English', 'French'],
		price: '$12.99 USD', releaseDate: '12 March 2027',
		stores: [{ title: 'Demo store listing', url: `${assets}/listing.txt` }],
		contact,
		description: 'Pilot a striped balloon from Sunrise Pass to Moon Valley. Read the clouds and change altitude to catch a wind that carries you home.'
	};
</script>

<GamePresskit
	{game} steamAssets={{ ...steamAssets, keyArt: assets + '/2.jpg' }} {artwork} {videos} {gifs} {media} {lastUpdated} {pressReleases}
	metadata={metadata(game.title)} plainText
	backLink={{ title: 'Skyloom press kit', url: studioUrl }}
	steamAssetDetails={{ keyArt: { thumbnail: assets + '/2-small.jpg', size: '137 kB' } }}
	description="The burner controls height. Everything else depends on the weather. Dip below the treetops to slow down or climb above the ridge to slip into a fast current. Each valley has a new set of winds to learn."
	history="Driftlight began as a paper map and a stack of cards marked with wind directions. The first digital prototype kept the cards visible until playtesters started reading the movement of the clouds."
	developerBio={bio}
	features={[
		{ title: 'Read the wind', description: 'Follow the clouds to discover which way the air moves at each height.' },
		{ title: 'Chart a route', description: 'Choose a slow drift along the valley floor or a quick crossing above the peaks.' },
		{ title: 'Fly by moonlight', description: 'Use the glow of the burner to find a safe landing after sunset.' }
	]}
	creatorPolicy="Sample policy for this fictional game. Streams, monetized gameplay videos and editorial use of screenshots are welcome with credit to Skyloom. The soundtrack may not be distributed separately."
	embargo="Sample review embargo ends 10 March 2027 at 16:00 UTC."
	reviewKeyUrl="mailto:press@driftlight.example?subject=Driftlight%20review%20key"
	additionalLinks={[{ title: 'Skyloom studio press kit', url: studioUrl }]}
	quotes={[{ quote: 'A single burner makes the entire valley a puzzle.', author: 'A. Rivera', source: 'Sample review' }]}
	awards={[{ title: 'Best Flight', description: 'Fictional Festival • Demo award', date: '2026' }]}
	credits={[...team]}
/>
<footer><a href="{base}/">← All demos</a> · Fictional game and sample contact details</footer>

<style>
	footer { padding: 2rem; text-align: center; }
</style>
