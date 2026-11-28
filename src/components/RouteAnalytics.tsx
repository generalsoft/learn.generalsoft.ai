import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../services/analytics';

/**
 * Sends a GA4 `page_view` for every client-side navigation.
 *
 * A single-page app only reports the automatic page view from `gtag('config')`
 * once, on the initial document load — without this, every visit would be
 * attributed to the landing page. The first render is skipped because the tag
 * in `index.html` has already reported it.
 */
export default function RouteAnalytics() {
  const { pathname, search } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // Hash changes (e.g. /courses/:slug#registration) are not new pages, and
    // they do not re-run this effect because only pathname/search are tracked.
    trackPageView(`${pathname}${search}`);
  }, [pathname, search]);

  return null;
}
