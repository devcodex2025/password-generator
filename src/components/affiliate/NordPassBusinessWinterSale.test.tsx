import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import NordPassBusinessWinterSale from './NordPassBusinessWinterSale';
import { getNordPassBusinessWinterSaleStrings } from './nordpass-business-winter-sale-i18n';

afterEach(cleanup);

describe('nordpass-business-winter-sale-i18n', () => {
  it('returns localized strings for all supported locales', () => {
    for (const locale of ['en', 'uk', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'pl', 'vi']) {
      const t = getNordPassBusinessWinterSaleStrings(locale);
      expect(t.heading.length).toBeGreaterThan(0);
      expect(t.body).toContain('NPWIN-26');
      expect(t.cta.length).toBeGreaterThan(0);
      expect(t.disclosure.length).toBeGreaterThan(0);
    }
  });

  it('falls back to English for unknown locales', () => {
    expect(getNordPassBusinessWinterSaleStrings('xx')).toEqual(getNordPassBusinessWinterSaleStrings('en'));
  });
});

describe('NordPassBusinessWinterSale', () => {
  it('renders a localized CTA with affiliate attributes', () => {
    render(<NordPassBusinessWinterSale locale="en" placement="comparison-page" />);
    expect(screen.getByRole('heading', { name: 'NordPass Business Winter Sale 2026' })).toBeTruthy();
    const cta = screen.getByRole('link', { name: 'Explore NordPass Business' });
    expect(cta.getAttribute('target')).toBe('_blank');
    expect(cta.getAttribute('rel')).toContain('sponsored');
    expect(cta.getAttribute('rel')).toContain('noopener');
    expect(cta.getAttribute('data-affiliate')).toBe('nordpassBusiness');
    expect(cta.getAttribute('data-placement')).toBe('comparison-page');
    expect(cta.getAttribute('href')).toContain('offer_id=754');
    expect(cta.getAttribute('href')).toContain('url_id=32367');
    expect(cta.getAttribute('href')).toContain('utm_source=generatepasswordto.me');
  });

  it('renders the affiliate disclosure', () => {
    render(<NordPassBusinessWinterSale locale="en" placement="comparison-page" />);
    expect(screen.getByText(/affiliate link/i)).toBeTruthy();
  });
});
