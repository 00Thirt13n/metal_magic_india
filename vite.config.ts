import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'resources/js'),
            'ziggy-js': path.resolve(__dirname, 'vendor/tightenco/ziggy'),
        },
    },
    build: {
        target: 'es2022',
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules/gsap/') || id.includes('node_modules/lenis/')) {
                        return 'motion-engine';
                    }
                    if (
                        id.includes('node_modules/three/') ||
                        id.includes('node_modules/@react-three/')
                    ) {
                        return 'three-vendor';
                    }
                    if (
                        id.includes('node_modules/react-hook-form/') ||
                        id.includes('node_modules/zod/') ||
                        id.includes('node_modules/@hookform/')
                    ) {
                        return 'form-validation';
                    }
                },
            },
        },
    },
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
