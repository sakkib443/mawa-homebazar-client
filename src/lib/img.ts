/**
 * Ask for a picture at the size it is actually shown.
 *
 * Uploaded photos are often 1–2 MB straight from a phone. The API can hand back
 * a small WebP copy when `?w=` is added, so a 96px thumbnail no longer downloads
 * a full-size photo. Anything that isn't one of our uploads (or an Unsplash
 * link, which supports the same idea) is returned untouched.
 *
 * `width` is in real pixels — roughly twice the CSS size, for sharp phone screens.
 */
export function imgUrl<T extends string | undefined | null>(src: T, width: number): T {
    if (!src) return src;
    if (/^https?:\/\/[^/]+\/uploads\/[^/?#]+\.(jpe?g|png|webp)$/i.test(src)) {
        return `${src}?w=${width}` as T;
    }
    if (src.startsWith('https://images.unsplash.com/')) {
        try {
            const url = new URL(src);
            url.searchParams.set('w', String(width));
            url.searchParams.set('auto', 'format');
            // A fixed height would change the crop, so leave such links alone.
            return (url.searchParams.has('h') ? src : url.toString()) as T;
        } catch {
            return src;
        }
    }
    return src;
}

/** `srcSet` for full-width banners: the browser picks the size it needs. */
export function imgSrcSet(src: string): string | undefined {
    const widths = [640, 960, 1280, 1920];
    if (imgUrl(src, widths[0]) === src) return undefined;
    return widths.map((w) => `${imgUrl(src, w)} ${w}w`).join(', ');
}
