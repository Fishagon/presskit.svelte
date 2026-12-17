import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { preview } from 'vite';
import JSZip from 'jszip';

async function download(page, link) {
	const [file] = await Promise.all([page.waitForEvent('download'), link.click()]);
	assert.equal(await file.failure(), null);
	return readFile(await file.path());
}

test('production press kits', async t => {
	const server = await preview({
		configFile: false, build: { outDir: 'build' },
		preview: { host: '127.0.0.1', port: 0 }
	});
	t.after(() => server.httpServer.close());
	const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
	t.after(() => browser.close());
	const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
	await t.test('minimal prerender without navigation', async () => {
		const html = await readFile('build/minimal.html', 'utf8');
		assert.match(html, /Pilot a striped balloon/);
		assert.doesNotMatch(html, /<nav|id="gifs"|id="features"|id="artwork"|id="contact"/);
		assert.match(html, /Download Press Kit/);
	});
	for (const route of ['game', 'studio']) {
		await t.test(route, async t => {
			const page = await browser.newPage({ viewport: {width: 1366, height: 900} });
			t.after(() => page.close());
			const errors = [];
			const requests = [];
			page.on('request', req => requests.push(new URL(req.url()).pathname));
			page.on('pageerror', e => errors.push(e.message));
			page.setDefaultTimeout(8000);
			assert.equal((await page.goto(origin + '/' + route)).status(), 200);
			await page.waitForLoadState('networkidle');
			const game = route === 'game';
			const name = game ? 'Driftlight' : 'Skyloom';
			assert.match(await page.title(), new RegExp(name));
			assert.equal(await page.locator('meta[property="og:title"]').getAttribute('content'), await page.title());
			assert.equal(await page.locator('#factsheet a[href^="mailto:"]').count(), game ? 2 : 1);
			assert.equal(await page.locator('video track[kind="captions"]').count(), 1);
			assert.equal(await page.locator('video').first().evaluate(v => v.error?.message || null), null);
			const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id));
			assert.equal(new Set(ids).size, ids.length);
			const hashes = await page.locator('nav a').evaluateAll(nodes => nodes.map(n => n.hash.slice(1)));
			assert.ok(hashes.length > 4 && hashes.every(id => ids.includes(id)));
			if (process.env.PRESSKIT_SCREENSHOTS) await page.screenshot({path: 'build/' + route + '-desktop.png'});
			if (game) {
				const preview = page.getByRole('button', {name: 'Preview Key art'});
				await preview.scrollIntoViewIfNeeded();
				await preview.locator('img').evaluate(img => img.decode());
				assert.ok(!requests.includes('/demo/2.jpg'));
				await preview.focus();
				await page.keyboard.press('Enter');
				await page.locator('dialog[open] img[src$="/2.jpg"]').waitFor();
				await page.keyboard.press('ArrowLeft');
				await page.locator('dialog[open] img[src$="/hero.jpg"]').waitFor();
				await page.keyboard.press('Escape');
				assert.ok(await preview.evaluate(el => el === document.activeElement));
				const original = await download(page, page.getByRole('link', {name: 'Download Key art'}));
				assert.deepEqual(original, await readFile('static/demo/2.jpg'));
			}
			const gallery = page.locator('#gifs');
			assert.deepEqual(await page.locator('#videos h2, #trailers h2, #gifs h2, #images h2, #screenshots h2').allTextContents(),
				['Trailers', 'Gameplay GIFs', 'Screenshots']);
			await page.locator('nav a[href="#gifs"]:visible').click();
			await page.waitForFunction(() => [...document.querySelectorAll('#gifs video')].every(v =>
				v.autoplay && v.loop && v.muted && v.playsInline && !v.paused && v.currentTime > 0));
			assert.equal(await gallery.locator('video').count(), 2);
			assert.match(await gallery.innerText(), /MP4.*480.*270.*49 KB/);
			await gallery.getByRole('button', {name: 'Pause previews'}).click();
			assert.ok(await gallery.locator('video').evaluateAll(nodes => nodes.every(v => v.paused)));
			await gallery.getByRole('button', {name: 'Play previews'}).click();
			await gallery.getByRole('button', {name: 'Preview Copper Ridge'}).click();
			await page.waitForFunction(() => {
				const video = document.querySelector('#gifs dialog[open] video');
				return video?.loop && video.muted && video.playsInline && !video.paused;
			});
			await page.keyboard.press('ArrowRight');
			await gallery.locator('dialog img[src$="night.gif"]').waitFor();
			await page.keyboard.press('Escape');
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await gallery.locator('.media-grid img[src$="night.gif"]').waitFor({state: 'detached'});
			assert.ok(await gallery.locator('video').evaluateAll(nodes => nodes.every(v => v.paused && !v.autoplay)));
			await gallery.getByRole('button', {name: 'Preview Daybreak'}).click();
			assert.ok(await gallery.locator('dialog video').evaluate(v => v.paused && v.controls && v.loop));
			await page.keyboard.press('Escape');
			await page.emulateMedia({ reducedMotion: 'no-preference' });
			await page.waitForFunction(() => !document.querySelector('#gifs video').paused);
			await page.evaluate(() => scrollTo(0, 0));
			await page.waitForFunction(() => [...document.querySelectorAll('#gifs video')].every(v => v.paused));
			const clip = await download(page, gallery.getByRole('link', {name: 'Download Copper Ridge'}));
			assert.deepEqual(clip, await readFile('static/demo/ridge.webm'));
			const loops = await JSZip.loadAsync(await download(page, gallery.getByRole('button', {name: /Download GIFs/})));
			assert.equal(Object.keys(loops.files).length, 3);
			const button = page.getByRole('button', { name: 'Download press kit' });
			const zip = await JSZip.loadAsync(await download(page, button));
			const files = Object.keys(zip.files);
			assert.match(await zip.file('factsheet.txt').async('string'), /Gameplay GIFs - Daybreak: https?:.*daybreak.mp4/);
			for (const [file, original] of [['daybreak.mp4', 'daybreak.mp4'], ['copper-ridge.webm', 'ridge.webm'], ['night-flight.gif', 'night.gif']]) {
				const bytes = await readFile('static/demo/' + original);
				assert.deepEqual(await loops.file(file).async('nodebuffer'), bytes);
				assert.deepEqual(await zip.file('GIFs/' + file).async('nodebuffer'), bytes);
			}
			assert.match(await zip.file(/factsheet\.txt$/i)[0].async('string'), /press@driftlight.example/);
			assert.match(await zip.file(/description\.txt$/i)[0].async('string'), /balloon/i);
			assert.equal(files.filter(f => /^(Screenshots|Images)\/.*jpg$/i.test(f)).length, 3);
			assert.ok(files.some(f => f.endsWith('.mp4')));
			assert.ok(files.some(f => f.endsWith('.vtt')));
			if (game) {
				const keyArt = zip.file(/^Steam\/.*key.*art.*jpg$/i)[0];
				assert.deepEqual(await keyArt.async('nodebuffer'), await readFile('static/demo/2.jpg'));
			}
			const trailer = await download(page, page.getByRole('button', {name: 'Download Videos'}));
			const videoFiles = Object.keys((await JSZip.loadAsync(trailer)).files);
			assert.ok(videoFiles.includes(videoFiles.find(f => f.endsWith('.mp4')).replace(/\.mp4$/, '.vtt')));
			const branding = await download(page, page.locator((game ? '#artwork' : '#logo') + ' .zip-download-button'));
			assert.ok((await JSZip.loadAsync(branding)).file(/\.svg$/i).length > 0);
			const section = game ? '#screenshots' : '#images';
			await page.locator('nav a[href="' + section + '"]:visible').click();
			await page.waitForURL('**/' + route + section);
			const first = page.locator(section + ' button[aria-haspopup="dialog"]').first();
			await first.click();
			const dialog = page.getByRole('dialog');
			await dialog.waitFor();
			await page.keyboard.press('ArrowRight');
			await dialog.locator('img[src$="/1.jpg"]').waitFor();
			await page.keyboard.press('ArrowLeft');
			await dialog.locator('img[src$="/0.jpg"]').waitFor();
			await page.keyboard.press('Escape');
			await dialog.waitFor({state: 'hidden'});
			assert.ok(await first.evaluate(el => el === document.activeElement));
			const original = await download(page, page.locator(section + ' a[download]').first());
			assert.deepEqual(original, await readFile('static/demo/0.jpg'));
			await page.route('**/demo/1.jpg', route => route.fulfill({status: 404}), {times: 1});
			await page.locator(section + ' .zip-download-button').click();
			await page.getByRole('alert').waitFor();
			const retry = await download(page, page.getByRole('button', {name: /Retry/}));
			assert.equal((await JSZip.loadAsync(retry)).file(/\.jpg$/i).length, 3);
			for (const width of [320, 375, 390, 430, 768, 820, 900, 1024, 1440, 1920]) {
				await page.setViewportSize({width, height: 800});
				assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow at ' + width);
				if (width === 390 && process.env.PRESSKIT_SCREENSHOTS) {
					await page.evaluate(() => scrollTo(0, 0));
					await page.screenshot({path: 'build/' + route + '-mobile.png'});
				}
				if (width === 390) {
					const toggle = game ? page.locator('nav summary') : page.getByRole('button', {name: 'Contents'});
					const link = page.locator('nav a[href="#factsheet"]:not(.shortcut)');
					assert.equal(await link.isVisible(), false);
					await toggle.click();
					assert.equal(await link.isVisible(), true);
					if (game) {
						await page.keyboard.press('Escape');
						await link.waitFor({state:'hidden'});
						assert.ok(await toggle.evaluate(el => el === document.activeElement));
						await page.keyboard.press('Enter');
						await link.waitFor();
						await page.keyboard.press('Tab');
						assert.ok(await link.evaluate(el => el === document.activeElement));
						await page.keyboard.press('Enter');
						await page.waitForURL('**/game#factsheet');
						await page.waitForFunction(() => document.querySelector('#factsheet').getBoundingClientRect().top >=
							document.querySelector('.bar').getBoundingClientRect().bottom);
					} else {
						await toggle.click();
					}
				}
			}
			assert.deepEqual(errors, []);
		});
	}
});
