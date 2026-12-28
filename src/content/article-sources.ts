export interface ArticleSource {
  title: string;
  url: string;
}

type LocalizedSources = {
  en: ArticleSource[];
  uk: ArticleSource[];
};

/**
 * Authoritative external references for each guide.
 *
 * Minimum coverage is English and Ukrainian, matching the audit requirement.
 * Other locales fall back to the English source titles because the links and
 * standards themselves are language-neutral. Only stable, public URLs that
 * return HTTP 200 belong here.
 */
export const ARTICLE_SOURCES: Record<string, LocalizedSources> = {
  'how-to-create-strong-passwords': {
    en: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'EFF Surveillance Self-Defense: Creating Strong Passwords',
        url: 'https://ssd.eff.org/module/creating-strong-passwords',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords (використовуйте надійні паролі)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'EFF Surveillance Self-Defense: Creating Strong Passwords (створення надійних паролів)',
        url: 'https://ssd.eff.org/module/creating-strong-passwords',
      },
    ],
  },
  'password-manager-vs-manual-storage': {
    en: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'OWASP Password Storage Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'OWASP Password Storage Cheat Sheet (зберігання паролів)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords (використовуйте надійні паролі)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
    ],
  },
  'passphrase-vs-password-entropy': {
    en: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'EFF: Deep Dive into Diceware Passphrase Wordlists',
        url: 'https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases',
      },
      {
        title: 'EFF Surveillance Self-Defense: Creating Strong Passwords',
        url: 'https://ssd.eff.org/module/creating-strong-passwords',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'EFF: Deep Dive into Diceware Passphrase Wordlists (словники Diceware)',
        url: 'https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases',
      },
      {
        title: 'EFF Surveillance Self-Defense: Creating Strong Passwords (створення надійних паролів)',
        url: 'https://ssd.eff.org/module/creating-strong-passwords',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
    ],
  },
  'nist-800-63b-password-rules': {
    en: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'OWASP Credential Stuffing Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords (використовуйте надійні паролі)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'OWASP Credential Stuffing Prevention Cheat Sheet (захист від credential stuffing)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html',
      },
    ],
  },
  'pci-dss-password-requirements': {
    en: [
      {
        title: 'PCI Security Standards Council — Document Library (PCI DSS v4.0)',
        url: 'https://www.pcisecuritystandards.org/document_library/?category=pcidss&document=pci_dss',
      },
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'OWASP Password Storage Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      },
    ],
    uk: [
      {
        title: 'PCI Security Standards Council — бібліотека документів (PCI DSS v4.0)',
        url: 'https://www.pcisecuritystandards.org/document_library/?category=pcidss&document=pci_dss',
      },
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'OWASP Password Storage Cheat Sheet (зберігання паролів)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      },
    ],
  },
  'what-to-do-after-password-breach': {
    en: [
      {
        title: 'Have I Been Pwned — Pwned Passwords',
        url: 'https://haveibeenpwned.com/Passwords',
      },
      {
        title: 'OWASP Credential Stuffing Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Multifactor Authentication',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/mfa',
      },
      {
        title: 'IdentityTheft.gov — Report identity theft and get a recovery plan',
        url: 'https://www.identitytheft.gov/',
      },
    ],
    uk: [
      {
        title: 'Have I Been Pwned — Pwned Passwords (перевірка скомпрометованих паролів)',
        url: 'https://haveibeenpwned.com/Passwords',
      },
      {
        title: 'OWASP Credential Stuffing Prevention Cheat Sheet (захист від credential stuffing)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Multifactor Authentication (багатофакторна автентифікація)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/mfa',
      },
      {
        title: 'IdentityTheft.gov — повідомлення про викрадення особистих даних і план відновлення',
        url: 'https://www.identitytheft.gov/',
      },
    ],
  },
  'two-factor-authentication-basics': {
    en: [
      {
        title: 'CISA: Multifactor Authentication',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/mfa',
      },
      {
        title: 'OWASP Multifactor Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html',
      },
      {
        title: 'FIDO Alliance: Passkeys',
        url: 'https://fidoalliance.org/passkeys/',
      },
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
    ],
    uk: [
      {
        title: 'CISA: Multifactor Authentication (багатофакторна автентифікація)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/mfa',
      },
      {
        title: 'OWASP Multifactor Authentication Cheat Sheet (багатофакторна автентифікація)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html',
      },
      {
        title: 'FIDO Alliance: Passkeys (ключі доступу)',
        url: 'https://fidoalliance.org/passkeys/',
      },
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
    ],
  },
  'common-password-mistakes': {
    en: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'Have I Been Pwned — Pwned Passwords',
        url: 'https://haveibeenpwned.com/Passwords',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'CISA: Use Strong Passwords (використовуйте надійні паролі)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'Have I Been Pwned — Pwned Passwords (перевірка скомпрометованих паролів)',
        url: 'https://haveibeenpwned.com/Passwords',
      },
    ],
  },
  'team-password-policy-template': {
    en: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'OWASP Credential Stuffing Prevention Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html',
      },
      {
        title: 'PCI Security Standards Council — Document Library (PCI DSS v4.0)',
        url: 'https://www.pcisecuritystandards.org/document_library/?category=pcidss&document=pci_dss',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
      {
        title: 'OWASP Credential Stuffing Prevention Cheat Sheet (захист від credential stuffing)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html',
      },
      {
        title: 'PCI Security Standards Council — бібліотека документів (PCI DSS v4.0)',
        url: 'https://www.pcisecuritystandards.org/document_library/?category=pcidss&document=pci_dss',
      },
    ],
  },
  'secure-password-generator-guide': {
    en: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Password Storage Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      },
      {
        title: 'MDN Web Docs: Crypto.getRandomValues()',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues',
      },
      {
        title: 'Have I Been Pwned — Pwned Passwords',
        url: 'https://haveibeenpwned.com/Passwords',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-63B: Digital Identity Guidelines — автентифікація та керування автентифікаторами',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        title: 'OWASP Password Storage Cheat Sheet (зберігання паролів)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html',
      },
      {
        title: 'MDN Web Docs: Crypto.getRandomValues() (криптографічно стійке джерело випадковості)',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues',
      },
      {
        title: 'Have I Been Pwned — Pwned Passwords (перевірка скомпрометованих паролів)',
        url: 'https://haveibeenpwned.com/Passwords',
      },
    ],
  },
  'vpn-security-privacy-guide': {
    en: [
      {
        title: 'NIST SP 800-77 Rev. 1: Guide to IPsec VPNs',
        url: 'https://csrc.nist.gov/pubs/sp/800/77/r1/final',
      },
      {
        title: "EFF Surveillance Self-Defense: Choosing a VPN That's Right for You",
        url: 'https://ssd.eff.org/module/choosing-vpn-thats-right-you',
      },
      {
        title: 'EFF Surveillance Self-Defense: Creating Strong Passwords',
        url: 'https://ssd.eff.org/module/creating-strong-passwords',
      },
      {
        title: 'CISA: Recognize and Report Phishing',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/recognize-and-report-phishing',
      },
    ],
    uk: [
      {
        title: 'NIST SP 800-77 Rev. 1: Guide to IPsec VPNs (посібник з IPsec VPN)',
        url: 'https://csrc.nist.gov/pubs/sp/800/77/r1/final',
      },
      {
        title: "EFF Surveillance Self-Defense: Choosing a VPN That's Right for You (вибір VPN)",
        url: 'https://ssd.eff.org/module/choosing-vpn-thats-right-you',
      },
      {
        title: 'EFF Surveillance Self-Defense: Creating Strong Passwords (створення надійних паролів)',
        url: 'https://ssd.eff.org/module/creating-strong-passwords',
      },
      {
        title: 'CISA: Recognize and Report Phishing (розпізнавання фішингу)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/recognize-and-report-phishing',
      },
    ],
  },
  'wifi-password-guide': {
    en: [
      {
        title: 'Wi-Fi Alliance: Security',
        url: 'https://www.wi-fi.org/security',
      },
      {
        title: 'NIST SP 800-97: Establishing Wireless Robust Security Networks',
        url: 'https://csrc.nist.gov/pubs/sp/800/97/final',
      },
      {
        title: 'CISA: Use Strong Passwords',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'OWASP Authentication Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
    ],
    uk: [
      {
        title: 'Wi-Fi Alliance: Security (безпека Wi-Fi)',
        url: 'https://www.wi-fi.org/security',
      },
      {
        title: 'NIST SP 800-97: Establishing Wireless Robust Security Networks (захист бездротових мереж)',
        url: 'https://csrc.nist.gov/pubs/sp/800/97/final',
      },
      {
        title: 'CISA: Use Strong Passwords (використовуйте надійні паролі)',
        url: 'https://www.cisa.gov/audiences/individuals-and-families/use-strong-passwords',
      },
      {
        title: 'OWASP Authentication Cheat Sheet (довідник з автентифікації)',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html',
      },
    ],
  },
};

export function getArticleSources(slug: string, locale: string): ArticleSource[] {
  const entry = ARTICLE_SOURCES[slug];
  if (!entry) return [];
  const normalized = String(locale || 'en').toLowerCase().split(/[-_]/)[0];
  const mapped = normalized === 'ua' ? 'uk' : normalized;
  if (mapped === 'uk') return entry.uk;
  return entry.en;
}
