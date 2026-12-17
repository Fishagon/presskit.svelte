import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

test('packaged kits preserve legacy labels and accept a ZIP-only GIF section', async t => {
	const server = await createServer({
		configFile: false,
		plugins: [svelte({ configFile: false })],
		server: { middlewareMode: true, hmr: false, watch: null },
		optimizeDeps: { noDiscovery: true }
	});
	t.after(() => server.close());
	const { GamePresskit, StudioPresskit } = await server.ssrLoadModule('/dist/index.js');
	const props = { videoZipUrl: '/videos.zip', mediaZipUrl: '/images.zip' };
	for (const [Kit, info, title] of [
		[GamePresskit, { game: { title: 'Sky', developer: 'Studio' } }, /Trailers &amp; Gameplay/],
		[StudioPresskit, { studio: { name: 'Studio' } }, />Videos</]
	]) {
		const legacy = Kit.render({ ...info, ...props }).html;
		assert.match(legacy, title);
		assert.doesNotMatch(legacy, /Gameplay GIFs|#gifs|Download GIFs/);
		const bundled = Kit.render({ ...info, ...props, gifsZipUrl: '/loops.zip', gifsZipSize: '8 MB' }).html;
		assert.match(bundled, /href="#gifs"[^>]*>\s*Gameplay GIFs/);
		assert.match(bundled, /href="\/loops.zip"[^>]*download[^>]*>Download GIFs.*8 MB/);
		assert.doesNotMatch(bundled, /Trailers &amp; Gameplay/);
	}
});
