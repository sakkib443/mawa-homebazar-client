import React from 'react';

/**
 * Safwan · Mawa Homebazar BD brand logo.
 *
 * The round emblem ships with a transparent surround (WebP), so it sits flush
 * on any surface — the maroon header, the navy footer or a white page — with
 * no chip or box around it. The original artwork is kept alongside it as
 * `public/logo/mawa-logo.jpeg`.
 *
 *  • default        — the emblem on its own; works on any bg.
 *  • `light`        — same, kept for API compatibility with old call sites.
 *  • `boxed`        — same, kept for API compatibility.
 *  • `iconOnly`     — logo image with no chip and no padding.
 */
interface LogoProps {
    /** Logo height in px (used when `imgClassName` is not set). */
    size?: number;
    /** Kept for API compatibility. */
    light?: boolean;
    /** Kept for API compatibility. */
    boxed?: boolean;
    /** No-op — kept so old call sites don't break. */
    showTagline?: boolean;
    /** Skip the surrounding chip (raw image). */
    iconOnly?: boolean;
    className?: string;
    /** Tailwind height utilities for the mark (e.g. "h-[40px] md:h-[50px]"). Overrides `size`. */
    imgClassName?: string;
}

const LOGO_SRC = '/logo/mawa-homebazar-logo.webp';
const ALT = 'Safwan · Mawa Homebazar BD';

const Logo: React.FC<LogoProps> = ({
    size = 44,
    iconOnly = false,
    className,
    imgClassName,
}) => {
    const imgClass = imgClassName ? `${imgClassName} w-auto` : undefined;
    const imgStyle: React.CSSProperties = imgClassName
        ? { display: 'block', aspectRatio: '1 / 1', objectFit: 'contain', borderRadius: 10 }
        : { height: size, width: size, display: 'block', objectFit: 'contain', borderRadius: 10 };

    /* eslint-disable @next/next/no-img-element */
    const img = (
        <img
            src={LOGO_SRC}
            alt={ALT}
            className={imgClass}
            style={imgStyle}
            draggable={false}
        />
    );
    /* eslint-enable @next/next/no-img-element */

    if (iconOnly) {
        return (
            <span
                className={className}
                style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 0 }}
            >
                {img}
            </span>
        );
    }

    return (
        <span
            className={className}
            style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 0 }}
        >
            {img}
        </span>
    );
};

/** Compact brand mark — same logo API, used where space is tight. */
export const LogoMark: React.FC<LogoProps> = (props) => <Logo {...props} />;

export default Logo;
