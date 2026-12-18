"use client";

import React, { useEffect, useState } from 'react';
import { useStore } from 'react-redux';
import type { AppDispatch, RootState } from './store';
import { siteContentApi } from './api/siteContentApi';
import { categoryApi } from './api/categoryApi';
import { companyServiceApi } from './api/companyServiceApi';

const endpoints = {
    getSiteContent: siteContentApi.endpoints.getSiteContent,
    getCategories: categoryApi.endpoints.getCategories,
    getCompanyServices: companyServiceApi.endpoints.getCompanyServices,
};

export interface SeedEntry {
    endpointName: keyof typeof endpoints;
    arg: any;
    value: any;
}

/**
 * Puts data the server already fetched into the RTK Query cache before the
 * children render, so their `useGet…Query` hooks have it on the very first paint.
 *
 * The server copy can be about a minute old, so once the page is idle the same
 * queries are quietly refreshed — an admin's edit still shows up straight away.
 */
export function StoreSeed({ entries, children }: { entries: SeedEntry[]; children: React.ReactNode }) {
    const store = useStore<RootState>();

    const [seeded] = useState(() => {
        const missing = entries.filter(
            (e) => endpoints[e.endpointName].select(e.arg)(store.getState() as any).isUninitialized,
        );
        if (missing.length) {
            store.dispatch(siteContentApi.util.upsertQueryEntries(missing as any));
        }
        return missing;
    });

    useEffect(() => {
        if (!seeded.length) return;
        const refresh = () => {
            const dispatch = store.dispatch as AppDispatch;
            seeded.forEach((e) => {
                dispatch(endpoints[e.endpointName].initiate(e.arg, { subscribe: false, forceRefetch: true }));
            });
        };
        const timer = setTimeout(refresh, 3000);
        return () => clearTimeout(timer);
    }, [seeded, store]);

    return <>{children}</>;
}
