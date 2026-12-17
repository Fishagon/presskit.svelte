import type { VideoEmbed } from '../types';

/** Keep original extensions when adding game/studio names to individual downloads. */
export function downloadName(url: string, filename: string | undefined, prefix: string, index: number) {
	const ext = url.split(/[?#]/)[0].split('/').pop()?.match(/\.[a-z0-9]{1,8}$/i)?.[0];
	if (filename) return filename + (ext && !/\.[a-z0-9]{1,8}$/i.test(filename) ? ext : '');
	if (!prefix || !ext) return '';
	const stem = prefix.replace(/[\\/:*?"<>|]+/g, '-').trim();
	return stem + '-' + (index + 1) + ext;
}

/** Accept only HTTP(S) links when falling back to an external video page. */
export function externalUrl(value: string): URL | undefined {
	try {
		const url = new URL(value);
		return ['https:', 'http:'].includes(url.protocol) ? url : undefined;
	} catch {
		return undefined;
	}
}

export function embedUrl(video: VideoEmbed, twitchParent: string): string | undefined {
	const url = externalUrl(video.url);
	if (!url) return;
	const host = url.hostname.replace(/^(www|m|music)\./, '');
	const parts = url.pathname.split('/').filter(Boolean);

	if (video.platform === 'youtube') {
		let id: string | null | undefined;
		if (host === 'youtu.be') id = parts[0];
		if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
			if (parts[0] === 'watch') id = url.searchParams.get('v');
			if (['live', 'shorts', 'embed'].includes(parts[0])) id = parts[1];
		}
		if (id && /^[\w-]{11}$/.test(id)) {
			const domain = host === 'youtube-nocookie.com' ? host : 'www.youtube.com';
			return 'https://' + domain + '/embed/' + id;
		}
	}

	if (video.platform === 'vimeo' && ['vimeo.com', 'player.vimeo.com'].includes(host)) {
		const match = url.pathname.match(/\/(\d+)(?:\/([a-z0-9]+))?\/?$/i);
		if (match) {
			const player = new URL('https://player.vimeo.com/video/' + match[1]);
			const hash = url.searchParams.get('h') || match[2];
			if (hash) player.searchParams.set('h', hash);
			return player.href;
		}
	}

	if (video.platform === 'twitch' && twitchParent) {
		const id = host === 'player.twitch.tv'
			? url.searchParams.get('video')
			: host === 'twitch.tv' && parts[0] === 'videos' ? parts[1] : undefined;
		if (id && /^v?\d+$/.test(id)) {
			return 'https://player.twitch.tv/?video=' + id + '&parent=' + encodeURIComponent(twitchParent);
		}
	}
}
