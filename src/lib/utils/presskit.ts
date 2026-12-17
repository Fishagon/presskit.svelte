import type { AdditionalLink, ContactInfo, MediaItem } from '../types';
import { htmlToPlainText } from './archive.js';

export interface Fact {
	label: string;
	value?: string;
	url?: string;
}

export interface Section {
	id: string;
	title: string;
}

export function sectionsFor(rows: [string, string, unknown][]): Section[] {
	return rows.filter(([, , visible]) => visible).map(([id, title]) => ({ id, title }));
}

export function contactFacts(contact?: ContactInfo): Fact[] {
	if (!contact) return [];
	const email = contact.pressContact || contact.email;
	return [
		{ label: 'Press contact', value: email, url: email && 'mailto:' + email },
		{ label: 'Twitter', value: contact.twitter && '@' + contact.twitter, url: 'https://twitter.com/' + contact.twitter },
		{ label: 'Facebook', value: contact.facebook, url: contact.facebook },
		{ label: 'Instagram', value: contact.instagram, url: contact.instagram },
		{ label: 'Discord', value: contact.discord, url: contact.discord }
	];
}

export function gifLinks(gifs: MediaItem[], zipUrl?: string): AdditionalLink[] {
	const links = gifs.map((item, index) => ({
		title: 'Gameplay GIFs - ' + (item.caption || item.alt || item.filename || (index + 1)),
		url: item.downloadUrl || item.url
	}));
	if (zipUrl) links.push({ title: 'Gameplay GIFs (ZIP)', url: zipUrl });
	return links;
}

// Generate the downloadable text from the same facts shown on the page.
export function factsheetText(facts: Fact[], links: AdditionalLink[], base = typeof document === 'undefined' ? undefined : document.baseURI): string {
	// Links in a downloaded text file need to work outside the press kit's website.
	function absolute(url: string) {
		try {
			return new URL(url, base).href;
		} catch {
			return url;
		}
	}

	return [
		...facts.filter(fact => fact.value).map(({ label, value, url }) => {
			if (!url || url === 'mailto:' + value) return label + ': ' + value;
			return label + ': ' + (url === value ? absolute(url) : value + ' (' + absolute(url) + ')');
		}),
		...links.map(link => link.title + ': ' + absolute(link.url))
	].join('\n');
}

export function descriptionText(rows: [string, string | undefined][], plainText: boolean): string {
	return rows.map(([title, content]) => {
		if (!content) return '';
		const body = plainText ? content : htmlToPlainText(content);
		return title ? title + '\n' + body : body;
	}).filter(Boolean).join('\n\n');
}
