import type { MediaItem, LogoAsset, VideoEmbed, SteamAssets } from '../types';
import { steamArtwork } from '../steam.js';

type Folder = 'GIFs' | 'Screenshots' | 'Images' | 'Trailers' | 'Videos' | 'Logos' | 'KeyArt' | 'Steam';
type AssetSource = { url: string; name?: string; folder?: Folder };
export type ZipSource = AssetSource | { name: string; text: string };

export interface ZipDownloadOptions {
        archiveName: string;
        filenamePrefix?: string;
        onProgress?: (status: string) => void;
}

interface ZipResult {
        successful: string[];
        failed: string[];
}

const MIME_EXTENSION_MAP: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'image/webp': 'webp',
        'image/svg+xml': 'svg',
        'image/avif': 'avif',
        'image/bmp': 'bmp',
        'image/tiff': 'tiff',
        'image/x-icon': 'ico',
        'image/vnd.microsoft.icon': 'ico',
        'application/pdf': 'pdf',
        'application/zip': 'zip',
        'video/mp4': 'mp4',
        'text/vtt': 'vtt',
        'video/webm': 'webm',
        'video/quicktime': 'mov',
        'video/ogg': 'ogv'
};

export function extensionFromUrl(url: string): string | undefined {
        return url.split(/[?#]/)[0].match(/\.([a-z0-9]{1,8})$/i)?.[1].toLowerCase();
}

export function slugifyForFilename(input: string, fallback = 'download'): string {
        const slug = Array.from(input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
                .toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, '-'))
                .slice(0, 80).join('').replace(/^-+|-+$/g, '');
        return /^(con|prn|aux|nul|com\d|lpt\d)$/.test(slug) ? '_' + slug : slug || fallback;
}

function triggerBrowserDownload(blob: Blob, filename: string) {
        const anchor = document.createElement('a');
        const href = URL.createObjectURL(blob);
        anchor.href = href;
        anchor.download = filename;
        document.body.appendChild(anchor);
        try {
                anchor.click();
        } finally {
                anchor.remove();
                setTimeout(() => URL.revokeObjectURL(href), 1000);
        }
}

async function fetchAsset(url: string) {
        const response = await fetch(url);
        const mime = response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() ?? '';
        // Static hosts sometimes return the site's HTML fallback for a missing asset.
        if (!response.ok || mime === 'text/html') throw new Error('Asset unavailable');
        const bytes = await response.arrayBuffer();
        if (!bytes.byteLength) throw new Error('Empty asset');
        return { bytes, extension: MIME_EXTENSION_MAP[mime] || extensionFromUrl(url) };
}

// Only produce a download when every requested file was retrieved.
export async function buildArchive(sources: ZipSource[], options: ZipDownloadOptions) {
        const { default: JSZip } = await import('jszip');
        const zip = new JSZip();
        const prefix = slugifyForFilename(options.filenamePrefix || options.archiveName, 'asset');
        const successful: string[] = [];
        const failed: string[] = [];
        const files: Array<Awaited<ReturnType<typeof fetchAsset>>> = [];
        let next = 0;
        let completed = 0;
        const report = () => options.onProgress?.('Preparing ' + completed + ' of ' + sources.length + ' files…');
        report();

        async function worker() {
                while (next < sources.length) {
                        const index = next++;
                        const source = sources[index];
                        if ('url' in source) {
                                try {
                                        files[index] = await fetchAsset(source.url);
                                } catch {
                                        failed.push(source.name || source.url);
                                }
                        }
                        completed++;
                        report();
                }
        }
        await Promise.all(Array.from({ length: Math.min(4, sources.length) }, worker));

        // Allocate filenames in input order, independent of network completion order.
        const names = new Set<string>();
        sources.forEach((source, index) => {
                const file = files[index];
                if ('url' in source && !file) return;
                const ext = 'text' in source ? 'txt' : file.extension || extensionFromUrl(source.name || '') || 'bin';
                const folder = 'folder' in source && source.folder ? source.folder + '/' : '';
                const original = source.name || '';
                const stem = original.toLowerCase().endsWith('.' + ext)
                        ? original.slice(0, -(ext.length + 1)) : original;
                const base = folder + slugifyForFilename(stem, prefix + '-' + (index + 1));
                let path = base + '.' + ext;
                for (let n = 2; names.has(path); n++) path = base + '-' + n + '.' + ext;
                names.add(path);
                successful.push(path);
                zip.file(path, 'text' in source ? source.text : file.bytes);
        });

        if (failed.length || !successful.length) return { successful, failed, archive: undefined };
        const archive = await zip.generateAsync({ type: 'blob' }, ({ percent }) =>
                options.onProgress?.('Packing ZIP ' + Math.round(percent) + '%…'));
        return { successful, failed, archive };
}

export async function downloadAssetsAsZip(sources: ZipSource[], options: ZipDownloadOptions): Promise<ZipResult> {
        const { archive, successful, failed } = await buildArchive(sources, options);
        if (archive) {
                const name = slugifyForFilename(options.archiveName.replace(/\.zip$/i, ''), 'archive');
                triggerBrowserDownload(archive, name + '.zip');
        }
        return { successful, failed };
}

export function mediaItemsToZipSources(items: MediaItem[]): AssetSource[] {
        return withCaptions(items.map((item, index) => ({
                url: item.downloadUrl || item.url,
                name: item.filename || item.caption || item.alt || 'media-' + (index + 1)
        })), items);
}

function withCaptions(files: AssetSource[], items: { captionsUrl?: string }[]): AssetSource[] {
        const sources = [...files];
        items.forEach(({ captionsUrl }, index) => {
                if (captionsUrl) {
                        const name = files[index].name?.replace(/\.(mp4|m4v|webm|ogv|ogg|mov)$/i, '');
                        sources.push({ url: captionsUrl, name: name + '.vtt' });
                }
        });
        return sources;
}

export function videoEmbedsToZipSources(items: VideoEmbed[]): AssetSource[] {
        const downloadable = items.filter(item => item.platform === 'local' || item.downloadUrl);
        return withCaptions(downloadable.map((item, index) => ({
                url: item.downloadUrl || item.url,
                name: item.filename || item.title || 'video-' + (index + 1)
        })), downloadable);
}

export function logoAssetsToZipSources(assets: LogoAsset[]): AssetSource[] {
        return assets.map((asset) => ({
                url: asset.downloadUrl || asset.url,
                name: [asset.label || asset.type, asset.variant].filter(Boolean).join(' ')
        }));
}

export function pressKitSources(options: {
        factsheet: string;
        description: string;
        gifs?: MediaItem[];
        media?: MediaItem[];
        mediaFolder?: 'Screenshots' | 'Images';
        videos?: VideoEmbed[];
        videoFolder?: 'Trailers' | 'Videos';
        artwork?: LogoAsset[];
        steamAssets?: SteamAssets;
}): ZipSource[] {
        const steam = logoAssetsToZipSources(steamArtwork(options.steamAssets ?? {}));
        const artwork = options.artwork ?? [];
        const sources: ZipSource[] = [
                { name: 'factsheet', text: options.factsheet },
                { name: 'description', text: options.description }
        ];
        for (const item of mediaItemsToZipSources(options.media ?? [])) {
                sources.push({ ...item, folder: options.mediaFolder ?? 'Screenshots' });
        }
        for (const item of mediaItemsToZipSources(options.gifs ?? [])) {
                sources.push({ ...item, folder: 'GIFs' });
        }
        for (const item of videoEmbedsToZipSources(options.videos ?? [])) {
                sources.push({ ...item, folder: options.videoFolder ?? 'Trailers' });
        }
        logoAssetsToZipSources(artwork).forEach((item, index) => {
                if (!steam.some((asset) => asset.url === item.url)) {
                        sources.push({ ...item, folder: artwork[index].type === 'artwork' ? 'KeyArt' : 'Logos' });
                }
        });
        for (const item of steam) sources.push({ ...item, folder: 'Steam' });
        return sources;
}

// Text export of trusted rich descriptions. Plain text inputs should bypass this entirely.
export function htmlToPlainText(html: string): string {
        const entities: Record<string, string> = {
                nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
                ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”'
        };
        return html.replace(/<(?:br\b|\/(?:p|li|h[1-6]|div)\b)[^>]*>/gi, '\n')
                .replace(/<[^>]*>/g, '')
                .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (match, token: string) => {
                        if (token.startsWith('#')) {
                                const code = token[1].toLowerCase() === 'x'
                                        ? parseInt(token.slice(2), 16) : Number(token.slice(1));
                                return code <= 0x10ffff ? String.fromCodePoint(code) : match;
                        }
                        return Object.prototype.hasOwnProperty.call(entities, token) ? entities[token] : match;
                })
                .replace(/\n\s*\n/g, '\n\n').trim();
}
