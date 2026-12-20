import { useEffect } from 'react';
import { useMotionContext } from '@/components/LenisProvider';
import { startBrandPreloader } from '@/lib/brandPreloader';

/**
 * Hands the server-rendered brand splash (app.blade.php) over to the Motion-driven
 * controller once React has mounted. Renders nothing itself: the splash DOM already
 * exists, which is what lets the emblem appear before the JS bundle has downloaded.
 *
 * Mounted from SiteLayout; the controller is idempotent, so Inertia page visits
 * (which remount the layout) never replay it.
 */
export const LogoSplashPreloader: React.FC = () => {
    const { reducedMotion, setScrollLocked } = useMotionContext();

    useEffect(() => {
        startBrandPreloader({ reducedMotion, setScrollLocked });
        // Intentionally once per mount: the controller owns the rest of the lifecycle.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return null;
};
