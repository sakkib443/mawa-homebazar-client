"use client";

import dynamic from 'next/dynamic';

/** The chat / WhatsApp bubbles load after the page itself, never before it. */
const FloatingContactLazy = dynamic(() => import('./FloatingContact'), { ssr: false });

export default FloatingContactLazy;
