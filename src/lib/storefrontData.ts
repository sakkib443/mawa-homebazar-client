import type { SeedEntry } from '@/redux/StoreSeed';

// Server-side reads for the storefront. Pages are built with this data already
// in the HTML, so visitors don't wait for JavaScript and then for the API.
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const REVALIDATE = 60; // seconds

/** Never throws: without data the page simply loads it in the browser, as before. */
async function read(path: string): Promise<any | null> {
    try {
        const res = await fetch(`${API_BASE}${path}`, {
            next: { revalidate: REVALIDATE },
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        const json = await res.json();
        return json?.data ? json : null;
    } catch {
        return null;
    }
}

const entry = (endpointName: SeedEntry['endpointName'], arg: unknown, value: any | null): SeedEntry[] =>
    value ? [{ endpointName, arg, value }] : [];

/** Header, footer and every admin-managed text block. */
export async function getLayoutSeed(): Promise<SeedEntry[]> {
    const [site, menu] = await Promise.all([read('/site-content'), read('/categories?menu=true')]);
    if (site?.data) {
        // The long legal texts have their own endpoint; no page reads them from here.
        const { legalPages: _unused, ...rest } = site.data;
        void _unused;
        site.data = rest;
    }
    return [
        ...entry('getSiteContent', undefined, site),
        ...entry('getCategories', { menu: true }, menu),
    ];
}

/** Homepage sections. The args must match the hooks' args in those sections. */
export async function getHomeSeed(): Promise<SeedEntry[]> {
    const [categories, services, companies] = await Promise.all([
        read('/categories'),
        read('/company-services?limit=24&type=service'),
        read('/company-services?limit=24&type=product_company'),
    ]);
    return [
        ...entry('getCategories', {}, categories),
        ...entry('getCompanyServices', { limit: 24, type: 'service' }, services),
        ...entry('getCompanyServices', { limit: 24, type: 'product_company' }, companies),
    ];
}
