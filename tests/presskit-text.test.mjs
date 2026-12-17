import test from 'node:test';
import assert from 'node:assert/strict';
import { contactFacts, descriptionText, factsheetText, gifLinks } from '../dist/utils/presskit.js';

test('factsheets export usable links and prefer the press address', () => {
	const text = factsheetText([
		{ label: 'Title', value: 'Sky' },
		{ label: 'Publisher', value: undefined },
		{ label: 'Website', value: '/game', url: '/game' },
		{ label: 'Store', value: 'Demo', url: './demo' },
		...contactFacts({ email: 'hello@example.org', pressContact: 'press@example.org' })
	], [{ title: 'Announcement', url: '../announcement' }], 'https://studio.example/press/');
	assert.equal(text, [
		'Title: Sky',
		'Website: https://studio.example/game',
		'Store: Demo (https://studio.example/press/demo)',
		'Press contact: press@example.org',
		'Announcement: https://studio.example/announcement'
	].join('\n'));
});

test('description downloads preserve literal markup in plain-text mode', () => {
	const entries = [['', 'A &amp; B'], ['History', ''], ['Creator Policy', '<p>Credit the studio.</p>']];
	assert.equal(descriptionText(entries, true), 'A &amp; B\n\nCreator Policy\n<p>Credit the studio.</p>');
	assert.equal(descriptionText(entries, false), 'A & B\n\nCreator Policy\nCredit the studio.');
});

test('GIF factsheet links use downloadable originals and optional bundles', () => {
	const links = gifLinks([{ caption: 'Flight', url: 'preview.mp4', downloadUrl: 'original.webm' }], 'loops.zip');
	assert.equal(factsheetText([], links, 'https://example.org/'), [
		'Gameplay GIFs - Flight: https://example.org/original.webm',
		'Gameplay GIFs (ZIP): https://example.org/loops.zip'
	].join('\n'));
});
