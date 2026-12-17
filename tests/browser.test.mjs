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
	for (const route of ['game', 'studio']) {
		await t.test(route, async t => {
			const page = await browser.newPage({ viewport: {width: 1366, height: 900} });
			t.after(() => page.close());
			const errors = [];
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
			assert.equal(await page.locator('video').evaluate(v => v.error?.message || null), null);
			const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(n => n.id));
			assert.equal(new Set(ids).size, ids.length);
			const hashes = await page.locator('nav a').evaluateAll(nodes => nodes.map(n => n.hash.slice(1)));
			assert.ok(hashes.length > 4 && hashes.every(id => ids.includes(id)));
			if (process.env.PRESSKIT_SCREENSHOTS) await page.screenshot({path: 'build/' + route + '-desktop.png'});
			const button = page.getByRole('button', { name: 'Download press kit' });
			const zip = await JSZip.loadAsync(await download(page, button));
			const files = Object.keys(zip.files);
			assert.match(await zip.file(/factsheet\.txt$/i)[0].async('string'), /press@driftlight.example/);
			assert.match(await zip.file(/description\.txt$/i)[0].async('string'), /balloon/i);
			assert.equal(files.filter(f => /^(Screenshots|Images)\/.*jpg$/i.test(f)).length, 3);
			assert.ok(files.some(f => f.endsWith('.mp4')));
			assert.ok(files.some(f => f.endsWith('.vtt')));
			if (game) assert.ok(files.some(f => f.startsWith('Steam/')));
			const trailer = await download(page, page.getByRole('button', {name: 'Download all videos as ZIP'}));
			const videoFiles = Object.keys((await JSZip.loadAsync(trailer)).files);
			assert.ok(videoFiles.includes(videoFiles.find(f => f.endsWith('.mp4')).replace(/\.mp4$/, '.vtt')));
			const branding = await download(page, page.locator((game ? '#artwork' : '#logo') + ' .zip-download-button'));
			assert.ok((await JSZip.loadAsync(branding)).file(/\.svg$/i).length > 0);
			const section = game ? '#screenshots' : '#images';
			await page.locator('nav a[href="' + section + '"]').click();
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
			for (const width of [320, 390, 768, 820, 1024, 1440]) {
				await page.setViewportSize({width, height: 800});
				assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow at ' + width);
				if (width === 390 && process.env.PRESSKIT_SCREENSHOTS) {
					await page.evaluate(() => scrollTo(0, 0));
					await page.screenshot({path: 'build/' + route + '-mobile.png'});
				}
				if (width === 390) {
					const toggle = page.getByRole('button', {name: 'Contents'});
					const link = page.locator('nav a[href="#factsheet"]');
					assert.equal(await link.isVisible(), false);
					await toggle.click();
					assert.equal(await link.isVisible(), true);
					await toggle.click();
				}
			}
			assert.deepEqual(errors, []);
		});
	}
});
