import test from 'node:test';
import assert from 'node:assert/strict';
import { downloadName, embedUrl, externalUrl } from '../dist/utils/media.js';

test('YouTube accepts reordered query parameters, shorts, live, embeds and short links', () => {
	const id = 'abc-_123456';
	for (const path of ['www.youtube.com/watch?list=test&v=', 'youtu.be/', 'youtube.com/shorts/', 'youtube.com/live/', 'youtube.com/embed/']) {
		assert.equal(embedUrl({ platform: 'youtube', url: 'https://' + path + id }, ''),
			'https://www.youtube.com/embed/' + id);
	}
});

test('unrecognized links never produce broken iframe URLs', () => {
	for (const url of ['https://notyoutube.com/watch?v=abc-_123456', 'https://youtube.com/watch', 'not a link']) {
		assert.equal(embedUrl({ platform: 'youtube', url }, ''), undefined);
	}
	assert.equal(externalUrl('javascript:void(0)'), undefined);
	assert.equal(externalUrl('https://example.com/video').hostname, 'example.com');
});

test('Vimeo preserves unlisted hashes and Twitch uses the hosting domain', () => {
	for (const url of ['https://vimeo.com/123456/aaa', 'https://player.vimeo.com/video/123456?h=aaa']) {
		assert.equal(embedUrl({ platform: 'vimeo', url }, ''), 'https://player.vimeo.com/video/123456?h=aaa');
	}
	const video = { platform: 'twitch', url: 'https://www.twitch.tv/videos/4567' };
	assert.equal(embedUrl(video, ''), undefined);
	assert.equal(embedUrl(video, 'press.example.org'), 'https://player.twitch.tv/?video=4567&parent=press.example.org');
});

test('individual download names keep original file extensions and override names', () => {
	const url = 'https://assets.example.com/file.mp4?signature=1234';
	assert.equal(downloadName(url, undefined, 'A/B', 2), 'A-B-3.mp4');
	assert.equal(downloadName(url, 'trailer', 'game', 0), 'trailer.mp4');
	assert.equal(downloadName(url, 'original.mov', 'game', 0), 'original.mov');
	assert.equal(downloadName('https://assets.example.com/video', undefined, 'game', 0), '');
});
