/**
 * GA4 measurement ID (`G-…`).
 *
 * `VITE_ANALYTICS_ID` wins when it is defined, but the GitHub Pages workflow
 * only injects the `VITE_FIREBASE_*` variables, so the property that
 * `index.html` loads is used as the fallback. Keep the two in sync — the test
 * suite fails if `index.html` and this constant drift apart.
 */
export const GA_MEASUREMENT_ID = import.meta.env.VITE_ANALYTICS_ID || 'G-86LWCL4FNH';

const IS_DEV = import.meta.env.DEV;

type Gtag = (command: string, ...args: unknown[]) => void;

/**
 * Returns the gtag.js command queue, if the tag in `index.html` has loaded.
 * Read lazily on every call so events fired before the async script resolves
 * are queued by `window.gtag` rather than lost.
 */
const getGtag = (): Gtag | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  const gtag = (window as Window & { gtag?: unknown }).gtag;
  return typeof gtag === 'function' ? (gtag as Gtag) : null;
};

export const trackEvent = (eventName: string, params: Record<string, any> = {}) => {
  if (IS_DEV) {
    console.log(`[Analytics Dev] Event: ${eventName}`, params);
  }

  getGtag()?.('event', eventName, {
    ...params,
    send_to: GA_MEASUREMENT_ID,
  });
};

/**
 * Reports a client-side navigation as a GA4 `page_view`.
 *
 * The `gtag('config')` call in `index.html` already reports the document the
 * visitor landed on, so `RouteAnalytics` skips the first render and only sends
 * the views for subsequent router navigations.
 */
export const trackPageView = (path: string, title?: string) => {
  if (IS_DEV) {
    console.log(`[Analytics Dev] Page view: ${path}`);
  }

  const gtag = getGtag();
  if (!gtag) {
    return;
  }

  // GA4 expects a full URL in `page_location` and silently drops undefined
  // values, so optional fields are only added when they are available.
  const params: Record<string, unknown> = {
    page_path: path,
    send_to: GA_MEASUREMENT_ID,
  };

  const origin = typeof window !== 'undefined' ? window.location?.origin : undefined;
  if (origin) {
    params.page_location = `${origin}${path}`;
  }

  const pageTitle = title ?? (typeof document !== 'undefined' ? document.title : '');
  if (pageTitle) {
    params.page_title = pageTitle;
  }

  gtag('event', 'page_view', params);
};

export const analytics = {
  trackCourseView: (courseId: string) => {
    trackEvent('course_page_viewed', { course_id: courseId });
  },
  trackRegisterClick: (courseId: string) => {
    trackEvent('register_button_clicked', { course_id: courseId });
  },
  trackRegistrationStart: (courseId: string) => {
    trackEvent('registration_started', { course_id: courseId });
  },
  trackRegistrationSubmit: (courseId: string, type: 'individual' | 'company') => {
    trackEvent('registration_submitted', { course_id: courseId, registration_type: type });
  },
  trackEmailVerified: (courseId: string) => {
    trackEvent('email_verified', { course_id: courseId });
  },
  trackRegistrationComplete: (courseId: string) => {
    trackEvent('registration_completed', { course_id: courseId });
  },

  // ---- AI training quote request (the single request funnel at /quote) ----
  /**
   * Fired by every call to action that sends a visitor to the quote form.
   * `source` identifies the placement (navbar, hero, course page, …) and
   * `topic` is the programme the copy promised, when one applied.
   */
  trackQuoteRequestClick: (source: string, topic?: string) => {
    trackEvent('quote_request_clicked', {
      source,
      topic: topic || undefined,
    });
  },
  trackQuoteFormView: () => {
    trackEvent('quote_form_viewed');
  },
  trackQuoteRequestSubmit: (organisationType: string, learners: number, topics: number) => {
    trackEvent('quote_request_submitted', {
      organisation_type: organisationType,
      learners,
      topic_count: topics,
    });
  },

  // ---- Direct contact interactions (phone / WhatsApp / email / downloads) ----
  trackPhoneClick: (source?: string) => {
    trackEvent('phone_clicked', { source: source || undefined });
  },
  trackWhatsAppClick: (source?: string) => {
    trackEvent('whatsapp_clicked', { source: source || undefined });
  },
  trackEmailClick: (source?: string) => {
    trackEvent('email_clicked', { source: source || undefined });
  },
  trackBrochureDownload: (source?: string) => {
    trackEvent('brochure_downloaded', { source: source || undefined });
  },
};
