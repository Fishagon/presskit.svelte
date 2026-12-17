import type { SteamAssets, LogoAsset, SteamAssetDetails } from './types';

/** Prefix includes the public directory and filename stem, without the trailing underscore. */
export function steamAssetsFromPrefix(prefix: string): SteamAssets {
        return {
                headerCapsule: `${prefix}_HeaderCapsule.png`,
                mainCapsule: `${prefix}_Main_Capsule.png`,
                smallCapsule: `${prefix}_Small_Capsule.png`,
                verticalCapsule: `${prefix}_Vertical_Capsule.png`,
                libraryCapsule: `${prefix}_Library_Capsule.png`,
                libraryHero: `${prefix}_Library_Hero.png`,
                logo: `${prefix}_Logo.png`,
                icon: `${prefix}_Icon.png`
        };
}

const labels: Record<keyof SteamAssets, string> = {
        logo: 'Logo',
        icon: 'Icon',
        headerCapsule: 'Header capsule',
        smallCapsule: 'Small capsule',
        mainCapsule: 'Main capsule',
        verticalCapsule: 'Vertical capsule',
        libraryCapsule: 'Library capsule',
        libraryHero: 'Library hero',
        keyArt: 'Key art'
};

export function steamArtwork(assets: SteamAssets, details: SteamAssetDetails = {}): LogoAsset[] {
        const items: LogoAsset[] = [];
        for (const key of Object.keys(labels) as (keyof SteamAssets)[]) {
                const url = assets[key];
                if (url) {
                        items.push({
                                ...details[key],
                                url,
                                type: key === 'logo' || key === 'icon' ? key : 'artwork',
                                label: labels[key]
                        });
                }
        }
        return items;
}
