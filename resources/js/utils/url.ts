/**
 * Extract a short human-readable label for common asset domains.
 */
export function getAssetDomainLabel(rawUrl: string): string {
    try {
        const hostname = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, '');

        if (hostname === 'drive.google.com') {
            return 'Drive';
        }
        if (hostname === 'canva.com' || hostname.endsWith('.canva.com')) {
            return 'Canva';
        }
        if (hostname === 'figma.com' || hostname.endsWith('.figma.com')) {
            return 'Figma';
        }
        if (hostname === 'notion.so' || hostname.endsWith('.notion.so')) {
            return 'Notion';
        }

        return hostname;
    } catch {
        return 'Tautan';
    }
}
