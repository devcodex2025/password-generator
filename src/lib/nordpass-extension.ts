'use client';

/**
 * NordPass has no public save API for websites. Its browser extension does
 * autosave any login form it classifies, so a detected extension lets the
 * modal submit a local form and hand the password to NordPass directly.
 *
 * The extension exposes `assets/manifestIcons/icon.svg` as a web-accessible
 * resource, which is how the page can tell it is installed.
 */
export const NORDPASS_EXTENSION_ID = 'eiaeiblijfjekdanodkjadfinkhbfgcd';

const PROBE_URL = `chrome-extension://${NORDPASS_EXTENSION_ID}/assets/manifestIcons/icon.svg`;
const PROBE_TIMEOUT_MS = 1500;
const PREPARE_TIMEOUT_MS = 1200;
const ICON_SELECTOR = 'nordpass-icon';

let probePromise: Promise<boolean> | null = null;

export function detectNordPassExtension(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(false);
  }
  if (probePromise) return probePromise;

  const pending = new Promise<boolean>((resolve) => {
    const image = new Image();
    let settled = false;
    const finish = (installed: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
      resolve(installed);
    };
    const timer = window.setTimeout(() => finish(false), PROBE_TIMEOUT_MS);
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = PROBE_URL;
  });
  probePromise = pending;
  // Do not cache a miss: the user may install the extension without reloading.
  void pending.then((installed) => {
    if (!installed && probePromise === pending) probePromise = null;
  });

  return pending;
}

/**
 * NordPass classifies a login form asynchronously once one of its fields gets
 * focus, then inserts its `nordpass-icon` into the form. Focus the username
 * input to start classification and wait for that icon (or a short timeout)
 * so the synthetic submit is not dispatched before the autosave listener is
 * attached. The timeout also covers users who hide autofill icons.
 */
export async function prepareNordPassForm(
  form: HTMLFormElement,
  timeoutMs = PREPARE_TIMEOUT_MS
): Promise<void> {
  if (form.querySelector(ICON_SELECTOR)) return;

  const field =
    form.querySelector<HTMLInputElement>(
      'input[autocomplete="username"], input[name="username"], input[type="text"]'
    ) ?? form.querySelector<HTMLInputElement>('input[type="password"]');
  field?.focus();

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (form.querySelector(ICON_SELECTOR)) return;
    await new Promise((resolve) => window.setTimeout(resolve, 50));
  }
}
