import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

class FakeImage {
  static instances: FakeImage[] = [];
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  src = '';

  constructor() {
    FakeImage.instances.push(this);
  }
}

beforeEach(() => {
  vi.resetModules();
  vi.useRealTimers();
  FakeImage.instances = [];
  vi.stubGlobal('Image', FakeImage);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('detectNordPassExtension', () => {
  it('resolves true when the web-accessible extension icon loads', async () => {
    const { detectNordPassExtension, NORDPASS_EXTENSION_ID } = await import('./nordpass-extension');
    const result = detectNordPassExtension();
    const image = FakeImage.instances[0];

    expect(image.src).toBe(
      `chrome-extension://${NORDPASS_EXTENSION_ID}/assets/manifestIcons/icon.svg`
    );
    image.onload?.();

    await expect(result).resolves.toBe(true);
  });

  it('resolves false when the extension is absent and does not cache the miss', async () => {
    const { detectNordPassExtension } = await import('./nordpass-extension');

    const first = detectNordPassExtension();
    FakeImage.instances[0].onerror?.();
    await expect(first).resolves.toBe(false);
    await Promise.resolve();

    const retry = detectNordPassExtension();
    expect(FakeImage.instances).toHaveLength(2);
    FakeImage.instances[1].onload?.();
    await expect(retry).resolves.toBe(true);
  });

  it('times out as not installed when the probe never settles', async () => {
    vi.useFakeTimers();
    const { detectNordPassExtension } = await import('./nordpass-extension');
    const result = detectNordPassExtension();

    await vi.advanceTimersByTimeAsync(1500);

    await expect(result).resolves.toBe(false);
  });
});

describe('prepareNordPassForm', () => {
  function makeForm() {
    const form = document.createElement('form');
    const username = document.createElement('input');
    username.type = 'text';
    const password = document.createElement('input');
    password.type = 'password';
    form.append(username, password);
    document.body.append(form);
    return { form, username, password };
  }

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('focuses the username field and resolves as soon as the extension adds its icon', async () => {
    vi.useFakeTimers();
    const { prepareNordPassForm } = await import('./nordpass-extension');
    const { form, username } = makeForm();

    const ready = prepareNordPassForm(form, 1200);
    expect(document.activeElement).toBe(username);

    form.append(document.createElement('nordpass-icon'));
    await vi.advanceTimersByTimeAsync(100);
    await expect(ready).resolves.toBeUndefined();
  });

  it('returns after the timeout when the extension leaves no icon', async () => {
    vi.useFakeTimers();
    const { prepareNordPassForm } = await import('./nordpass-extension');
    const { form } = makeForm();

    const ready = prepareNordPassForm(form, 300);
    await vi.advanceTimersByTimeAsync(250);
    let settled = false;
    void ready.then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    await vi.advanceTimersByTimeAsync(100);
    await expect(ready).resolves.toBeUndefined();
  });

  it('returns immediately when the form was already classified', async () => {
    const { prepareNordPassForm } = await import('./nordpass-extension');
    const { form, username } = makeForm();
    form.append(document.createElement('nordpass-icon'));

    await prepareNordPassForm(form, 1200);
    expect(document.activeElement).not.toBe(username);
  });
});
