export interface StudioInfo {
        name: string;
        description: string;
        founded?: string;
        website?: string;
        basedIn?: string;
        address?: string;
        phone?: string;
        contact?: ContactInfo;
        logo?: string;
        logoAlt?: string;
}

export interface GameInfo {
        title: string;
        subtitle?: string;
        developer: string;
        developerUrl?: string;
        publisher?: string;
        publisherUrl?: string;
        genres?: string[];
        languages?: string[];
        playerCount?: string;
        stores?: AdditionalLink[];
        contact?: ContactInfo;
        releaseDate?: string;
        website?: string;
        platforms?: string[];
        price?: string;
        description: string;
        logo?: string;
        logoAlt?: string;
}

export interface ContactInfo {
        email?: string;
        phone?: string;
        twitter?: string;
        facebook?: string;
        instagram?: string;
        discord?: string;
        pressContact?: string;
}

export interface PresskitMetadata {
        title?: string;
        description?: string;
        image?: string;
        url?: string;
}

export interface AssetDetails {
        thumbnail?: string;
        width?: number;
        height?: number;
        format?: string;
        size?: string;
}

export type SteamAssetDetails = Partial<Record<keyof SteamAssets, AssetDetails>>;

export interface MediaItem extends AssetDetails {
        url: string;
        downloadUrl?: string;
        filename?: string;
        captionsUrl?: string;
        captionsLanguage?: string;
        captionsLabel?: string;
        type?: 'image' | 'video';
        poster?: string;
        caption?: string;
        alt?: string;
        autoplay?: boolean;
}

export type VideoPlatform = 'youtube' | 'vimeo' | 'twitch' | 'local';

export interface VideoEmbed {
        url: string;
        captionsUrl?: string;
        captionsLanguage?: string;
        captionsLabel?: string;
        platform: VideoPlatform;
        title?: string;
        poster?: string;
        /** Optional override for downloadable/alternate file location. */
        downloadUrl?: string;
        /** Optional override for the filename used when zipping. */
        filename?: string;
        /** Hint for local files; not required for embeds. */
        mimeType?: string;
        autoplay?: boolean;
        loop?: boolean;
        muted?: boolean;
}

export interface PressQuote {
        quote: string;
        author: string;
        source: string;
        url?: string;
        score?: string;
}

export interface Feature {
        image?: string;
        alt?: string;
        title: string;
        description: string;
}

export interface TeamMember {
        name: string;
        role: string;
        website?: string;
        type?: 'founder' | 'developer' | 'artist' | 'collaborator' | 'other';
}

export interface Project {
        steamAssetDetails?: SteamAssetDetails;
        title: string;
        url: string;
        description?: string;
        steamAssets?: SteamAssets;
}

export interface SteamAssets {
        headerCapsule?: string;
        mainCapsule?: string;
        smallCapsule?: string;
        verticalCapsule?: string;
        libraryCapsule?: string;
        libraryHero?: string;
        logo?: string;
        icon?: string;
        keyArt?: string;
}

export interface AdditionalLink {
        title: string;
        url: string;
        description?: string;
}

export interface LogoAsset extends AssetDetails {
        url: string;
        alt?: string;
        variant?: string;
        type: 'logo' | 'icon' | 'artwork';
        label?: string;
        downloadUrl?: string;
}

export interface Credit {
        name: string;
        role: string;
        website?: string;
}

export interface Award {
        title: string;
        description: string;
        url?: string;
        date?: string;
}

export interface BannerImage {
        url: string;
        alt?: string;
        /** Optional explicit height for the banner wrapper (e.g. "320px", "40vh"). */
        height?: string;
        /** Overrides the default max-height on the banner wrapper. */
        maxHeight?: string;
        /** Sets a minimum height for the banner wrapper. */
        minHeight?: string;
        /** Controls how the image scales within the banner wrapper. */
        objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
        /** Adjusts the anchor point when the image is cropped. */
        objectPosition?: string;
}
