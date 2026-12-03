import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { syncInitialPageView, trackPageView } from '../utils/metaPixel';

export default function MetaPixelTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    syncInitialPageView();
  }, []);

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  return null;
}
