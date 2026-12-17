import { base } from '$app/paths';
import type { MediaItem, VideoEmbedType, LogoAsset, SteamAssets } from '$lib';

export const assets = `${base}/demo`;
export const studioUrl = `${base}/studio`;
export const gameUrl = `${base}/game`;
export const contact = { pressContact: 'press@driftlight.example' };
export const lastUpdated = '17 December 2026';
export const pressReleases = [{ title: 'Driftlight takes flight in March', url: `${assets}/announcement.txt` }];
export const steamAssets: SteamAssets = {
	libraryHero: `${assets}/hero.jpg`,
	logo: `${assets}/wordmark.svg`,
	icon: `${assets}/icon.svg`,
	headerCapsule: `${assets}/capsule.jpg`
};
export const artwork: LogoAsset[] = [
	{ type: 'logo', url: `${assets}/ink.svg`, label: 'Driftlight', variant: 'Dark ink', format: 'SVG' },
	{ type: 'artwork', label: 'Sunrise Pass', url: `${assets}/0-small.jpg`, downloadUrl: `${assets}/0.jpg`, width: 1920, height: 1080, format: 'JPEG' }
];
export const media: MediaItem[] = [
	'Daybreak over Sunrise Pass',
	'Crossing Copper Ridge at sunset',
	'Flying through Moon Valley after dark'
].map((caption, i) => ({
	url: `${assets}/${i}.jpg`,
	thumbnail: `${assets}/${i}-small.jpg`,
	caption, alt: `A striped red balloon over a forested valley. ${caption}.`
}));
export const gifs: MediaItem[] = [
	{ url: assets + '/daybreak.mp4', poster: assets + '/0-small.jpg', caption: 'Daybreak', width: 480, height: 270, size: '49 KB' },
	{ url: assets + '/ridge.webm', thumbnail: assets + '/1-small.jpg', caption: 'Copper Ridge', width: 480, height: 270, size: '45 KB' },
	{ url: assets + '/night.gif', caption: 'Night flight', width: 320, height: 180 }
];
export const videos: VideoEmbedType[] = [{
	title: 'Driftlight • Flight preview', platform: 'local', url: `${assets}/flight.mp4`,
	poster: `${assets}/0.jpg`, captionsUrl: `${assets}/flight.vtt`, captionsLabel: 'English'
}];
export const bio = 'Based in Portland, Skyloom is a two-person studio making quiet games about travel. Driftlight is its first release.';
export const team = [
	{ name: 'Alex Chen', role: 'Design and programming', type: 'developer' },
	{ name: 'Emma Wilson', role: 'Art direction', type: 'artist' }
] as const;
export const metadata = (name: string) => ({
	title: `${name} | Press kit demo`,
	description: `Download screenshots, gameplay GIFs, artwork and a captioned trailer from the fictional ${name} press kit.`,
	image: 'https://fishagon.github.io/presskit.svelte/demo/hero.jpg'
});
