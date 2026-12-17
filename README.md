# presskit.svelte

Build a static or server-rendered press page for a game or studio using SvelteKit 2 and Svelte 4 or 5. See the [minimal game](src/routes/minimal/+page.svelte), [full game example](src/routes/game/+page.svelte), [studio example](src/routes/studio/+page.svelte) and [shared demo assets](src/routes/demo.ts). The demos use fictional contact details, policies, storefronts and endorsements.

## Getting started

```sh
npm install presskit.svelte
```

Place downloadable files under your site's static directory. Use the correct deployment base path if your site lives in a subdirectory.

```svelte
<script lang="ts">
  import { GamePresskit, type GameInfo } from 'presskit.svelte';

  const game: GameInfo = {
    title: 'Driftlight',
    developer: 'Skyloom',
    description: 'Pilot a balloon from Sunrise Pass to Moon Valley.',
    releaseDate: '12 March 2027',
    platforms: ['Windows', 'macOS'],
    genres: ['Exploration', 'Puzzle'],
    playerCount: 'Single player',
    languages: ['English', 'French'],
    price: '$12.99 USD',
    stores: [{ title: 'Store', url: '/store' }],
    contact: { pressContact: 'press@driftlight.example' }
  };
</script>

<GamePresskit
  {game} plainText
  metadata={{ image: 'https://driftlight.example/cover.jpg' }}
  media={[{ url: '/flight.jpg', thumbnail: '/preview.jpg', alt: 'Balloon over a forest' }]}
  videos={[{ title: 'Official Trailer', platform: 'local', url: '/flight.mp4', captionsUrl: '/flight.vtt' }]}
  gifs={[
    { url: '/daybreak.mp4', poster: '/daybreak.webp', caption: 'Daybreak' },
    { url: '/ridge.webm', thumbnail: '/ridge.webp', caption: 'Copper Ridge' },
    { url: '/night.gif', caption: 'Night flight' }
  ]}
  artwork={[{ type: 'logo', url: '/logo.svg', variant: 'Dark' }]}
/>
```

For multiple titles, create a route per game and link to each from a studio page.

```svelte
<script lang="ts">
  import { StudioPresskit } from 'presskit.svelte';
</script>

<StudioPresskit
  studio={{ name: 'Skyloom', description: 'Quiet games about travel' }}
  projects={[{ title: 'Driftlight', url: '/press/driftlight' }]}
  team={[{ name: 'Alex Chen', role: 'Designer' }]}
  logos={[{ type: 'icon', url: '/icon.png' }]}
/>
```

## Page API

Only `game` or `studio` is required. Arrays default to empty and optional sections appear when populated. The [exported TypeScript interfaces](src/lib/types.ts) define all fields. Import `ContactInfoType` and `VideoEmbedType` for the data types whose component names would otherwise conflict.

### GamePresskit

| Prop | Purpose |
| --- | --- |
| `game: GameInfo` | Required strings are `title`, `developer` and `description`. The description is the short pitch. |
| `game.subtitle`, `game.logo`, `game.logoAlt` | Header text, logo URL and alternative text. The factsheet always includes the title as selectable text. |
| `game.developerUrl`, `game.publisher`, `game.publisherUrl`, `game.website` | Studio, publisher and official site links. |
| `game.releaseDate`, `game.price`, `game.playerCount` | Display strings, including currency and release status when relevant. |
| `game.platforms`, `game.genres`, `game.languages` | Arrays of strings. |
| `game.stores: AdditionalLink[]`, `game.contact: ContactInfoType` | Individual storefronts and press contact details. |
| `features: Feature[]`, `credits: Credit[]`, `awards: Award[]` | Feature titles and descriptions, names and roles, recognition. |
| `developerBio`, `creatorPolicy` | Studio background and optional terms for streaming, monetization, music, attribution and editorial use. No permission is implied by default. |
| `reviewKeyUrl`, `embargo` | A form or mailto link and public timing information. These are public text and links. Keep private keys and confidential information off the page. |
| `artwork: LogoAsset[]`, `steamAssets: SteamAssets`, `artworkZipUrl` | Custom artwork, Steam exports and an optional combined artwork archive. |

### StudioPresskit

| Prop | Purpose |
| --- | --- |
| `studio: StudioInfo` | Required strings are `name` and `description` (the header tagline). Optional fields are `logo`, `logoAlt`, `founded`, `basedIn`, `website`, `address`, `phone` and `contact`. |
| `projects: Project[]` | Each entry takes `title`, `url`, optional `description` and optional `steamAssets`. |
| `logos: LogoAsset[]`, `logoZipUrl` | Brand assets and an optional prebuilt archive. |
| `team: TeamMember[]` | Names, roles, optional websites and member types. |

### Shared props

| Prop | Purpose |
| --- | --- |
| `banner: BannerImage` | URL and optional alt text, height, minHeight, maxHeight, objectFit and objectPosition. Height acts as a minimum to accommodate header text. |
| `description`, `history` | Full description and development or studio history. |
| `plainText: boolean` | Defaults to false for compatibility. Set true to display rich text fields literally. |
| `lastUpdated`, `showSidebar` | Date string and optional linked navigation with active section tracking. |
| `metadata: PresskitMetadata` | Opt in with `{}` for generated title and summary. Override `title` and `description`, add an absolute `image` for link previews and an absolute `url` for canonical and Open Graph links. Omit when your host manages the page head. |
| `pressReleases`, `additionalLinks` | Arrays of `{ title, url, description? }`. |
| `quotes: PressQuote[]` | Quote, author, source and optional score and URL. |
| `media: MediaItem[]`, `videos: VideoEmbedType[]` | Gallery and trailers. |
| `gifs: MediaItem[]` | Gameplay GIFs between trailers and screenshots. |
| `gifsZipUrl`, `gifsZipSize` | Optional prebuilt GIF archive URL and display size, e.g. `"8 MB"`. |
| `mediaZipUrl`, `videoZipUrl`, `pressKitZipUrl` | Override generated category or full archive downloads. |

**Content trust.** By default, `game.description`, page descriptions, history, developer bios and creator policies render trusted HTML through `About`. Use `plainText` for raw text or sanitize incoming HTML before passing it in. The flag does not validate asset URLs, links or CSS settings. Validate those independently. Supply press and general email addresses without a mailto prefix, Twitter handles without @ and other social links as full URLs.

## Assets and downloads

- A gallery item uses `thumbnail` for the grid, `url` for the lightbox and optional `downloadUrl` for the original. Add `caption`, `alt` and an optional `filename`. Use `type: 'video'` for extensionless local clips. The dialog supports Previous, Next, arrow keys and Escape.
- A video needs a URL and a platform of `local`, `youtube`, `vimeo` or `twitch`. For hosted embeds, supply a direct `downloadUrl` if distribution is permitted. Unsupported HTTP(S) embeds fall back to watch links. Twitch uses the browser hostname by default.
- For local playback use `poster`, `autoplay`, `muted`, `loop`, and a WebVTT `captionsUrl` with optional `captionsLanguage` and `captionsLabel`. Provide captions for speech and meaningful sound.
- A logo asset needs `url` and `type` (`logo`, `icon` or `artwork`). Use separate entries with `label`, `alt`, `variant`, `format`, `width` and `height` for light, dark, transparent or vector versions. `downloadUrl` can point to a higher-resolution original.

### Gameplay GIFs

Pass `gifs` to either kit for **Trailers**, **Gameplay GIFs** and **Screenshots**, in that order. Empty sections stay hidden. The gallery links to `#gifs` and existing section IDs stay intact. Without GIFs or a GIF ZIP, games retain **Trailers & Gameplay** and studios retain **Videos** and **Images**.

MP4 and WebM previews loop silently inline while visible. Use `poster` or `thumbnail` for a still preview, and `format`, `width`, `height` and `size` for file details. The lightbox supports video controls and `captionsUrl` for WebVTT. Animated GIFs play as images using the loop count encoded in the file. Provide a static thumbnail for reduced motion. Without one, the gallery offers a View GIF button. Reduced motion or `autoplay: false` disables automatic previews and video autoplay in the dialog.

**Download GIFs** packages the originals in the browser unless you supply `gifsZipUrl`. You can also supply just the ZIP URL to show a download-only section. The generated full kit places individual originals and caption tracks in `GIFs/` and lists links in `factsheet.txt`. Downloads use `downloadUrl` when present, otherwise `url`. No files are converted.

For a standalone gallery, use `<MediaGallery title="Gameplay GIFs" media={gifs} gameplayGifs />`.

### ZIP downloads

Full archives include factsheet.txt and description.txt plus the supplied originals grouped by category. Register header-only graphics as artwork or logos to include them. A category ZIP override supplies a direct link. The generated complete kit does not unpack separate ZIPs or download streaming embeds. Provide a complete `pressKitZipUrl` when files are available only in bundles or when large trailers would consume too much browser memory.

Generated ZIPs use JSZip on demand. Files must be same-origin or allow cross-origin fetches. Retrieval failures show a retry control and stop the incomplete download. For reliable single-file downloads from external hosts, configure the host to return Content-Disposition attachment. Otherwise browsers may open the file in a tab.

## Reuse Steam artwork

Serve your PNG exports from a static directory. Pass the shared URL prefix, including the filename stem, to load the eight files listed below. Add any custom key art separately.

```svelte
<script lang="ts">
  import { GamePresskit, steamAssetsFromPrefix } from 'presskit.svelte';

  const prefix = '/images/Zyndeck/SteamStoreAssets/Zyndeck';
  const steamAssets = {
    ...steamAssetsFromPrefix(prefix),
    keyArt: `${prefix}_Eva_Keyart.png`
  };
  const game = { title: 'Zyndeck', developer: 'Fishagon', description: '…' };
</script>

<GamePresskit {game} {steamAssets} />
```

| Field | Filename suffix | Zyndeck reference size |
| --- | --- | --- |
| `libraryHero` | `_Library_Hero.png` | 3840 × 1240 |
| `logo` | `_Logo.png` | 1280 × 720 |
| `headerCapsule` | `_HeaderCapsule.png` | 920 × 430 |
| `mainCapsule` | `_Main_Capsule.png` | 1232 × 706 |
| `smallCapsule` | `_Small_Capsule.png` | 462 × 174 |
| `verticalCapsule` | `_Vertical_Capsule.png` | 748 × 896 |
| `libraryCapsule` | `_Library_Capsule.png` | 600 × 900 |
| `icon` | `_Icon.png` | 184 × 184 |

For a partial set or different filenames, pass just the URLs you have, e.g. `steamAssets={{ headerCapsule: '/game/header.jpg' }}`. The prefix helper assumes all eight files exist. The header uses the library hero as a responsive background and displays the logo over it. Explicit `banner` and `game.logo` values take precedence. With neither hero nor logo, the header uses the first available header, main or small capsule.

The Artwork section offers each original image individually and as a ZIP. Screenshots stay in `media`. To reuse a capsule on a studio page, set `steamAssets` on the corresponding `projects` entry. The project list prefers the small capsule, then header, then main.

## Standalone components and styling

All section components accept an optional `title` except `Sidebar`. Their data props are listed below.

| Component | Props |
| --- | --- |
| `About` | `content`, `plainText` |
| `MediaGallery` | `media`, `filenamePrefix`, `gameplayGifs` |
| `VideoEmbed` | `videos`, `twitchParent`, `filenamePrefix` |
| `LogoIcon` | `assets`, `zipUrl`, `zipSize`, `archiveName` |
| `Sidebar` | `sections` with matching page IDs and titles |
| `ContactInfo`, `Team`, `Projects` | `contact`, `members`, `projects` respectively |
| `AdditionalLinks`, `Awards`, `Credits`, `PressQuotes` | `links`, `awards`, `credits`, `quotes` respectively |

## Navigation and downloads

Both pages show a sticky toolbar by default. Desktop shortcuts go to the overview, media, projects and contact when available. Contents lists the other sections and becomes the full menu on small screens. Use a URL such as `/press/game#trailers` or `/press/studio#images` to link directly. Existing section IDs still work.

- Set `showNavigation={false}` to hide the horizontal links. The primary download stays available. `showSidebar` replaces the horizontal links with the sidebar.
- Pass `backLink={{ title: 'Studio press kit', url: '/press' }}` for a parent link.
- Supply display strings such as `pressKitZipSize="18 MB"`, `mediaZipSize`, `gifsZipSize`, `videoZipSize`, `artworkZipSize` (game) or `logoZipSize` (studio). Standalone `LogoIcon` uses `zipSize`. Sizes are never estimated by fetching assets.
- Features accept optional `image` and `alt`. Provide descriptive alt text for informative images.
- External videos use a load button and optional `poster` unless `autoplay` is requested. The title links to the provider even if the player is blocked.

### Lightweight galleries

`MediaItem` and `LogoAsset` accept optional `AssetDetails` fields. Use `thumbnail` for a smaller preview, numeric `width` and `height` for the original pixel dimensions, `format` to override the extension, and `size` for a display string. Artwork previews open `downloadUrl` when supplied, otherwise `url`. Use a browser-readable image for the original.

Keep Steam URLs as strings. Pass a separate `steamAssetDetails` map on a game or studio project. Each key matches a `SteamAssets` field. Gallery thumbnails leave the hero, logo and original files unchanged. Provide an optimized `banner` and `game.logo` separately to reduce header transfer.

```svelte
<script lang="ts">
  import { GamePresskit, type SteamAssetDetails } from 'presskit.svelte';

  const steamAssetDetails: SteamAssetDetails = {
    keyArt: { thumbnail: '/art/preview.webp', width: 3840, height: 2160, size: '4 MB' }
  };
</script>

<div class="game-press">
  <GamePresskit
    game={{ title: 'Driftlight', developer: 'Skyloom', description: 'Explore the valleys by balloon.' }}
    steamAssets={{ keyArt: '/art/original.png' }}
    {steamAssetDetails}
    backLink={{ title: 'Skyloom press kit', url: '/press' }}
  />
</div>

<style>
  .game-press {
    --presskit-heading: #17213a;
    --presskit-text: #334155;
    --presskit-primary: #4338ca;
    --presskit-primary-hover: #3730a3;
    --presskit-accent: #be185d;
    --presskit-border: #cbd5e1;
  }
</style>
```

### Theme variables

Set these on a wrapper around either page. Defaults are scoped to `.presskit-container`. Verify contrast and focus visibility when changing colors.

| Variables | Defaults |
| --- | --- |
| `--presskit-background`, `--presskit-surface` | White, #f3f5f7 |
| `--presskit-text`, `--presskit-text-muted`, `--presskit-heading` | #29394a, #526174, #172333 |
| `--presskit-primary`, `--presskit-primary-hover`, `--presskit-on-primary` | #203952, #12273c, white |
| `--presskit-accent`, `--presskit-link`, `--presskit-focus`, `--presskit-border` | #115d91, accent, #0967bb, #d9dfe5 |
| `--presskit-font-family`, `--presskit-heading-font-family` | System sans serif, inherited |
| `--presskit-content-width`, `--presskit-section-spacing`, `--presskit-border-radius` | 1200px, responsive 1.25–2.5rem, 5px |

The older `--color-primary`, `--color-secondary`, `--color-accent`, `--color-background`, `--color-text`, `--color-border`, `--spacing-section` and `--spacing-content` remain supported. The library no longer defines variables on `:root`.

## Development

Use Node 22 or later for the test runner. Run `npm ci`, then `npx playwright install chromium` or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an existing Chromium executable. Run `npm run dev` for the demo and `npm run check` for Svelte diagnostics. `npm test` builds the static site and library, runs package lint and exercises archive generation, media handling and both production pages in headless Chromium. Run tests without a custom BASE_PATH. Set BASE_PATH for a subdirectory deployment build.

## License

MIT
