import '../css/app.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';

createInertiaApp({
    title: (title) =>
        title ? `${title} | Metal Magic (India)` : 'Metal Magic (India) | Slim Wall-Mounted Steel Shoe Racks',
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.tsx', { eager: false });
        const page = pages[`./Pages/${name}.tsx`];
        if (!page) {
            throw new Error(`Inertia page not found: ./Pages/${name}.tsx`);
        }
        return page() as Promise<{ default: React.ComponentType }>;
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
    progress: {
        color: '#A85428',
        showSpinner: false,
    },
});
