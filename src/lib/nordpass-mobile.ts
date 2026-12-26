/**
 * NordPass mobile apps register `https://nordpass.com/app/*` (Android App
 * Link and iOS Universal Link) and the `nordpass://` scheme. Deep links do not
 * accept a password, so the CTA opens the app and the user pastes the password
 * that was just copied.
 *
 * Browsers cannot query installed apps. Android Chromium routes through an
 * `intent://` URL with a native fallback URL; other mobile browsers launch the
 * custom scheme and redirect to the fallback link if the app never takes focus.
 */
export type NordPassMobilePlatform = 'android' | 'ios';

export const NORDPASS_ANDROID_PACKAGE = 'com.nordpass.android.app.password.manager';
const NORDPASS_APP_SCHEME_URL = 'nordpass://';
const MOBILE_FALLBACK_MS = 1800;

export function detectNordPassMobilePlatform(
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '',
  maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0
): NordPassMobilePlatform | null {
  if (/Android/i.test(userAgent)) return 'android';
  if (/iPhone|iPad|iPod/i.test(userAgent)) return 'ios';
  // iPadOS requests desktop sites with a Macintosh user agent.
  if (/Macintosh/i.test(userAgent) && maxTouchPoints > 1) return 'ios';
  return null;
}

function isAndroidFirefox(userAgent: string): boolean {
  return /Android/i.test(userAgent) && /Firefox\//i.test(userAgent);
}

export function buildNordPassAndroidIntent(fallbackUrl: string): string {
  return (
    `intent://nordpass.com/app/#Intent;scheme=https;` +
    `package=${NORDPASS_ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};end`
  );
}

export function buildNordPassMobileLaunch(
  platform: NordPassMobilePlatform,
  fallbackUrl: string,
  userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : ''
): { url: string; needsFallbackTimer: boolean } {
  if (platform === 'android' && !isAndroidFirefox(userAgent)) {
    return { url: buildNordPassAndroidIntent(fallbackUrl), needsFallbackTimer: false };
  }
  return { url: NORDPASS_APP_SCHEME_URL, needsFallbackTimer: true };
}

export interface LaunchNordPassMobileOptions {
  userAgent?: string;
  timeoutMs?: number;
  /** Injectable for tests. */
  navigate?: (url: string) => void;
}

export function launchNordPassMobileApp(
  platform: NordPassMobilePlatform,
  fallbackUrl: string,
  options: LaunchNordPassMobileOptions = {}
): void {
  if (typeof window === 'undefined') return;
  const userAgent = options.userAgent ?? navigator.userAgent;
  const plan = buildNordPassMobileLaunch(platform, fallbackUrl, userAgent);
  const navigate =
    options.navigate ??
    ((url: string) => {
      window.location.href = url;
    });

  if (!plan.needsFallbackTimer) {
    navigate(plan.url);
    return;
  }

  let timer: number | undefined;
  const cleanup = () => {
    if (timer === undefined) return;
    window.clearTimeout(timer);
    timer = undefined;
    window.removeEventListener('blur', cancel);
    window.removeEventListener('pagehide', cancel);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };
  const cancel = () => cleanup();
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') cleanup();
  };

  timer = window.setTimeout(() => {
    cleanup();
    if (document.visibilityState !== 'hidden') navigate(fallbackUrl);
  }, options.timeoutMs ?? MOBILE_FALLBACK_MS);

  window.addEventListener('blur', cancel);
  window.addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', onVisibilityChange);

  navigate(plan.url);
}
