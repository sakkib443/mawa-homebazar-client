import { useEffect, useRef, useState } from 'react';

/**
 * Tells a thumbnail when its picture is broken so it can show the fallback.
 *
 * The <img> is already in the server's HTML, so it may fail before React is
 * ready and `onError` would be missed — hence the second look on mount.
 */
export function useImageFallback(src?: string) {
    const [failed, setFailed] = useState(false);
    const ref = useRef<HTMLImageElement>(null);

    useEffect(() => {
        const img = ref.current;
        if (!src || !img || !img.complete || img.naturalWidth > 0) return;
        const probe = new Image();
        probe.onerror = () => setFailed(true);
        probe.src = img.currentSrc || src;
        return () => { probe.onerror = null; };
    }, [src]);

    return { ref, failed, onError: () => setFailed(true) };
}
