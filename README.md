# presskit.svelte

Build a static or server-rendered press page for a game or studio using SvelteKit 2 and Svelte 4 or 5. See the [game example](src/routes/game/+page.svelte), [studio example](src/routes/studio/+page.svelte) and [shared demo assets](src/routes/demo.ts). The demos use fictional contact details, policies, storefronts and endorsements.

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
  {game} plainText showSidebar
  metadata={{ image: 'https://driftlight.example/cover.jpg' }}
  media={[{ url: '/flight.jpg', thumbnail: '/preview.jpg', alt: 'Balloon over a forest' }]}
  videos={[{ platform: 'local', url: '/flight.mp4', captionsUrl: '/flight.vtt' }]}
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
| `mediaZipUrl`, `videoZipUrl`, `pressKitZipUrl` | Override generated category or full archive downloads. |

**Content trust.** By default, `game.description`, page descriptions, history, developer bios and creator policies render trusted HTML through `About`. Use `plainText` for raw text or sanitize incoming HTML before passing it in. The flag does not validate asset URLs, links or CSS settings. Validate those independently. Supply press and general email addresses without a mailto prefix, Twitter handles without @ and other social links as full URLs.

## Assets and downloads

- A gallery item uses `thumbnail` for the grid, `url` for the lightbox and optional `downloadUrl` for the original. Add `caption`, `alt` and an optional `filename`. Use `type: 'video'` for extensionless local clips. The dialog supports Previous, Next, arrow keys and Escape.
- A video needs a URL and a platform of `local`, `youtube`, `vimeo` or `twitch`. For hosted embeds, supply a direct `downloadUrl` if distribution is permitted. Unsupported HTTP(S) embeds fall back to watch links. Twitch uses the browser hostname by default.
- For local playback use `poster`, `autoplay`, `muted`, `loop`, and a WebVTT `captionsUrl` with optional `captionsLanguage` and `captionsLabel`. Provide captions for speech and meaningful sound.
- A logo asset needs `url` and `type` (`logo`, `icon` or `artwork`). Use separate entries with `label`, `alt`, `variant`, `format`, `width` and `height` for light, dark, transparent or vector versions. `downloadUrl` can point to a higher-resolution original.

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
| `MediaGallery` | `media`, `filenamePrefix` |
| `VideoEmbed` | `videos`, `twitchParent`, `filenamePrefix` |
| `LogoIcon` | `assets`, `zipUrl`, `archiveName` |
| `Sidebar` | `sections` with matching page IDs and titles |
| `ContactInfo`, `Team`, `Projects` | `contact`, `members`, `projects` respectively |
| `AdditionalLinks`, `Awards`, `Credits`, `PressQuotes` | `links`, `awards`, `credits`, `quotes` respectively |

Page components load the shared styles. Set CSS variables on a wrapper to customize `--color-primary`, `--color-secondary`, `--color-accent`, `--color-background`, `--color-text`, `--color-border`, `--spacing-section` and `--spacing-content`.

## Development

Use Node 22 or later for the test runner. Run `npm ci`, then `npx playwright install chromium` or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an existing Chromium executable. Run `npm run dev` for the demo and `npm run check` for Svelte diagnostics. `npm test` builds the static site and library, runs package lint and exercises archive generation, media handling and both production pages in headless Chromium. Run tests without a custom BASE_PATH. Set BASE_PATH for a subdirectory deployment build.

## License

MIT
