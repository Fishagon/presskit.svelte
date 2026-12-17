import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {
	buildArchive, pressKitSources, htmlToPlainText, mediaItemsToZipSources,
	slugifyForFilename, extensionFromUrl
} from '../dist/utils/archive.js';

const options = { archiveName: 'Game screenshots' };
const png = (content) => 'data:image/png,' + encodeURIComponent(content);

test('identical labels and normalized filenames cannot overwrite files', async () => {
	const sources = mediaItemsToZipSources([
		{ url: png('first'), caption: 'Game play' },
		{ url: png('second'), caption: 'Game play' },
		{ url: png('third'), filename: 'game-play-2.png' },
		{ url: png('fourth'), caption: '../Game play' }
	]);
	const progress = [];
	const result = await buildArchive(sources, { ...options, onProgress: step => progress.push(step) });
	assert.deepEqual(result.successful, ['game-play.png', 'game-play-2.png', 'game-play-2-2.png', 'game-play-3.png']);
	const zip = await JSZip.loadAsync(await result.archive.arrayBuffer());
	assert.deepEqual(await Promise.all(result.successful.map(path => zip.file(path).async('string'))),
		['first', 'second', 'third', 'fourth']);
	assert.match(progress.at(-1), /100%/);
});

test('one failed request prevents a misleading partial download', async (t) => {
	t.mock.method(globalThis, 'fetch', async (url) =>
		url === 'missing' ? new Response(null, { status: 404 }) : new Response('ok'));
	const result = await buildArchive([{url: 'ok', name: 'Good'}, {url: 'missing', name: 'Missing'}], options);
	assert.deepEqual(result.failed, ['Missing']);
	assert.deepEqual(result.successful, ['good.bin']);
	assert.equal(result.archive, undefined);
});

test('empty, inaccessible and HTML fallback assets fail explicitly', async () => {
	const result = await buildArchive([{url: png('')}, {url: 'data:text/html,Oops'}, {url: 'invalid:'}], options);
	assert.equal(result.failed.length, 3);
	assert.equal(result.archive, undefined);
	assert.equal((await buildArchive([], options)).archive, undefined);
});

test('explicit filenames keep their extension for binary download endpoints', async () => {
	const { successful } = await buildArchive([
		{ url: 'data:application/octet-stream,vector', name: 'Game Logo.SVG' }
	], options);
	assert.deepEqual(successful, ['game-logo.svg']);
});

test('full kit contains text, originals and only downloadable videos with separate Steam artwork', async () => {
	const sources = pressKitSources({
		factsheet: 'Studio — Game',
		description: htmlToPlainText('<p>A &amp; B</p><p>It&#39;s fun!</p>'),
		media: [{url: 'thumbnail', downloadUrl: png('original'), alt: 'Gameplay'}],
		artwork: [
			{type:'logo', variant: 'Dark', url: 'preview', downloadUrl: 'data:image/svg+xml,%3Csvg%2F%3E'},
			{type:'artwork', label: 'Poster', url: png('poster')},
			{type:'icon', url: png('icon')}
		],
		steamAssets: {icon: png('icon')},
		videos: [
			{platform: 'youtube', url: 'embed'},
			{platform: 'vimeo', url: 'embed', downloadUrl: 'data:video/mp4,trailer', filename: 'Launch.mp4'}
		]
	});
	const { successful, archive } = await buildArchive(sources, options);
	assert.deepEqual(successful, [
		'factsheet.txt', 'description.txt', 'Screenshots/gameplay.png', 'Trailers/launch.mp4',
		'Logos/logo-dark.svg', 'KeyArt/poster.png', 'Steam/icon.png'
	]);
	const zip = await JSZip.loadAsync(await archive.arrayBuffer());
	assert.equal(await zip.file('description.txt').async('string'), "A & B\nIt's fun!");
	assert.equal(await zip.file('Screenshots/gameplay.png').async('string'), 'original');
});

test('preserves non-Latin names and avoids reserved paths and extension confusion', () => {
	assert.equal(slugifyForFilename('日本語'), '日本語');
	assert.equal(slugifyForFilename('../con'), '_con');
	assert.equal(extensionFromUrl('https://cdn.example.com/logos/get?name=logo.png'), undefined);
	assert.equal(extensionFromUrl('/logo.PNG#thumbnail'), 'png');
});
