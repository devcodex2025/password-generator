import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildNordPassAndroidIntent,
  buildNordPassMobileLaunch,
  detectNordPassMobilePlatform,
  launchNordPassMobileApp,
  NORDPASS_ANDROID_PACKAGE,
} from './nordpass-mobile';

const FALLBACK = 'https://go.nordvpn.net/aff_c?offer_id=488&aff_id=146616&url_id=9356';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const ANDROID_FIREFOX =
  'Mozilla/5.0 (Android 14; Mobile; rv:131.0) Gecko/131.0 Firefox/131.0';
const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const IPAD_DESKTOP_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('detectNordPassMobilePlatform', () => {
  it('detects Android, iPhone, iPad and touch-enabled iPadOS', () => {
    expect(detectNordPassMobilePlatform(ANDROID_CHROME)).toBe('android');
    expect(detectNordPassMobilePlatform(IPHONE)).toBe('ios');
    expect(detectNordPassMobilePlatform('Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X)')).toBe(
      'ios'
    );
    expect(detectNordPassMobilePlatform(IPAD_DESKTOP_UA, 5)).toBe('ios');
  });

  it('returns null on desktop browsers', () => {
    expect(detectNordPassMobilePlatform(IPAD_DESKTOP_UA, 0)).toBeNull();
    expect(
      detectNordPassMobilePlatform(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36'
      )
    ).toBeNull();
  });
});

describe('buildNordPassMobileLaunch', () => {
  it('builds an Android intent URL with the affiliate fallback', () => {
    const launch = buildNordPassMobileLaunch('android', FALLBACK, ANDROID_CHROME);

    expect(launch).toEqual({
      url:
        `intent://nordpass.com/app/#Intent;scheme=https;package=${NORDPASS_ANDROID_PACKAGE};` +
        `S.browser_fallback_url=${encodeURIComponent(FALLBACK)};end`,
      needsFallbackTimer: false,
    });
  });

  it('uses the custom scheme with a fallback timer on iOS and Android Firefox', () => {
    expect(buildNordPassMobileLaunch('ios', FALLBACK, IPHONE)).toEqual({
      url: 'nordpass://',
      needsFallbackTimer: true,
    });
    expect(buildNordPassMobileLaunch('android', FALLBACK, ANDROID_FIREFOX)).toEqual({
      url: 'nordpass://',
      needsFallbackTimer: true,
    });
  });

  it('keeps the intent helper independent from the platform check', () => {
    expect(buildNordPassAndroidIntent(FALLBACK)).toContain(
      `S.browser_fallback_url=${encodeURIComponent(FALLBACK)};end`
    );
  });
});

describe('launchNordPassMobileApp', () => {
  it('navigates straight to the Android intent without a timer fallback', () => {
    vi.useFakeTimers();
    const navigate = vi.fn();

    launchNordPassMobileApp('android', FALLBACK, {
      userAgent: ANDROID_CHROME,
      navigate,
    });

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(
      expect.stringContaining(`package=${NORDPASS_ANDROID_PACKAGE};`)
    );

    vi.advanceTimersByTime(5000);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it('redirects to the fallback when the custom scheme is not handled', () => {
    vi.useFakeTimers();
    const navigate = vi.fn();

    launchNordPassMobileApp('ios', FALLBACK, {
      userAgent: IPHONE,
      navigate,
      timeoutMs: 100,
    });

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenLastCalledWith('nordpass://');

    vi.advanceTimersByTime(99);
    expect(navigate).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(navigate).toHaveBeenLastCalledWith(FALLBACK);
    expect(navigate).toHaveBeenCalledTimes(2);
  });

  it('cancels the fallback when the app takes focus', () => {
    vi.useFakeTimers();
    const navigate = vi.fn();

    launchNordPassMobileApp('ios', FALLBACK, {
      userAgent: IPHONE,
      navigate,
      timeoutMs: 100,
    });
    window.dispatchEvent(new Event('blur'));

    vi.advanceTimersByTime(500);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenLastCalledWith('nordpass://');
  });
});
