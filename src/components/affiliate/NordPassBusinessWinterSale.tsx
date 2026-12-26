'use client';

import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import { getNordPassBusinessWinterSaleStrings } from './nordpass-business-winter-sale-i18n';
import { cn } from '@/lib/utils';
import { resolveAffiliateUrl } from '@/content/affiliate/links';
import { useGeoCountry } from './useGeoCountry';

interface NordPassBusinessWinterSaleProps {
  locale: string;
  className?: string;
  /** Where this block is rendered, used for analytics and sub-id attribution */
  placement?: string;
}

function trackClick(locale: string, placement: string) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'nordpass_affiliate_click', {
        event_category: 'affiliate',
        event_label: 'business_winter_sale',
        placement,
        ui_language: locale,
        offer: 'nordpassBusiness',
      });
    }
    if (typeof window !== 'undefined' && typeof window.va === 'function') {
      window.va('event', {
        name: 'nordpass_affiliate_click',
        data: { label: 'business_winter_sale', placement, locale },
      });
    }
  } catch {
    /* analytics should never break the UI */
  }
}

export default function NordPassBusinessWinterSale({ locale, className = '', placement = 'comparison-page' }: NordPassBusinessWinterSaleProps) {
  const t = getNordPassBusinessWinterSaleStrings(locale);
  const geo = useGeoCountry();
  const link = resolveAffiliateUrl('nordpassBusiness', { locale, placement, geo });

  return (
    <section
      className={cn('mt-8 rounded-3xl border border-[#E5F6FF] dark:border-[#374151] bg-[#f7fbff] dark:bg-[#171717] p-6 md:p-8 shadow-sm', className)}
      aria-label={t.heading}
    >
      <h2 className="flex items-center gap-2 text-xl md:text-2xl font-bold text-[#071016] dark:text-[#e0e0e0]">
        <BusinessOutlinedIcon sx={{ fontSize: 26 }} aria-hidden="true" />
        <span>{t.heading}</span>
      </h2>

      <p className="mt-3 text-[#374151] dark:text-[#c7c7c7] leading-7">{t.body}</p>

      <div className="mt-5">
        <a
          href={link.href}
          target="_blank"
          rel="sponsored noopener"
          onClick={() => trackClick(locale, placement)}
          data-affiliate="nordpassBusiness"
          data-placement={placement}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#05a9ff] hover:bg-[#38beff] !text-[#0a1e2a] font-semibold py-3 px-6 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A4E63] dark:focus-visible:outline-[#38beff]"
        >
          {t.cta}
        </a>
      </div>

      <p className="mt-4 text-xs text-[#6b7280] dark:text-[#9ca3af] italic">{t.disclosure}</p>
    </section>
  );
}
