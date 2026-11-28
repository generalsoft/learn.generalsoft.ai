import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GA_MEASUREMENT_ID, trackEvent, trackPageView } from './analytics';

/**
 * `analytics.ts` reads `window.gtag` lazily on every call, so a minimal fake
 * window is enough to assert what reaches the GA4 dataLayer — no jsdom needed.
 */
const gtag = vi.fn();

const readSource = (relativePath: string): string =>
  readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8');

beforeEach(() => {
  vi.stubGlobal('window', { gtag, location: { origin: 'https://learn.generalsoft.ai' } });
  gtag.mockClear();
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('trackEvent', () => {
  it('forwards conversion events to gtag with the measurement ID', () => {
    trackEvent('quote_request_submitted', { organisation_type: 'business', learners: 12 });

    expect(gtag).toHaveBeenCalledWith('event', 'quote_request_submitted', {
      organisation_type: 'business',
      learners: 12,
      send_to: GA_MEASUREMENT_ID,
    });
  });

  it('is a no-op instead of throwing when gtag has not loaded', () => {
    vi.stubGlobal('window', {});

    expect(() => trackEvent('quote_request_clicked', { source: 'navbar' })).not.toThrow();
    expect(gtag).not.toHaveBeenCalled();
  });
});

describe('trackPageView', () => {
  it('sends a GA4 page_view with the router path and absolute location', () => {
    trackPageView('/quote?topic=AI%20for%20Teachers');

    expect(gtag).toHaveBeenCalledWith('event', 'page_view', {
      page_path: '/quote?topic=AI%20for%20Teachers',
      page_location: 'https://learn.generalsoft.ai/quote?topic=AI%20for%20Teachers',
      send_to: GA_MEASUREMENT_ID,
    });
  });

  it('uses the document title when none is passed', () => {
    vi.stubGlobal('document', { title: 'AI Training UAE' });

    trackPageView('/business');

    expect(gtag).toHaveBeenCalledWith(
      'event',
      'page_view',
      expect.objectContaining({ page_title: 'AI Training UAE' })
    );
  });
});

describe('GA4 configuration', () => {
  it('loads the same measurement ID in index.html and in the event helpers', () => {
    const html = readSource('../../index.html');

    expect(html).toContain(`gtag/js?id=${GA_MEASUREMENT_ID}`);
    expect(html).toContain(`gtag('config', '${GA_MEASUREMENT_ID}'`);
    expect(html, 'use gtag/js for a G- ID, not the GTM container loader').not.toContain('gtm.js?id=G-');
  });

  it('mounts the route tracker inside the router', () => {
    expect(readSource('../App.tsx')).toContain('<RouteAnalytics />');
  });
});
