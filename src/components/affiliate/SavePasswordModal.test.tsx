import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import SavePasswordModal from './SavePasswordModal';

const mocks = vi.hoisted(() => ({
  detectNordPassExtension: vi.fn(),
  prepareNordPassForm: vi.fn(),
  detectNordPassMobilePlatform: vi.fn(),
  launchNordPassMobileApp: vi.fn(),
}));

vi.mock('@/lib/nordpass-extension', () => ({
  detectNordPassExtension: mocks.detectNordPassExtension,
  prepareNordPassForm: mocks.prepareNordPassForm,
}));

vi.mock('@/lib/nordpass-mobile', () => ({
  detectNordPassMobilePlatform: mocks.detectNordPassMobilePlatform,
  launchNordPassMobileApp: mocks.launchNordPassMobileApp,
}));

beforeEach(() => {
  mocks.detectNordPassExtension.mockReset();
  mocks.prepareNordPassForm.mockReset();
  mocks.prepareNordPassForm.mockResolvedValue(undefined);
  mocks.detectNordPassMobilePlatform.mockReset();
  mocks.detectNordPassMobilePlatform.mockReturnValue(null);
  mocks.launchNordPassMobileApp.mockReset();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function hiddenSaveForm(): HTMLFormElement {
  const form = document.querySelector('form');
  expect(form).not.toBeNull();
  return form as HTMLFormElement;
}

describe('SavePasswordModal', () => {
  it('keeps the CTA disabled while checking and falls back to the affiliate link', async () => {
    let resolveProbe: (installed: boolean) => void = () => {};
    mocks.detectNordPassExtension.mockReturnValue(
      new Promise<boolean>((resolve) => {
        resolveProbe = resolve;
      })
    );
    const onClose = vi.fn();

    render(<SavePasswordModal locale="en" password="G-Example-Password" open onClose={onClose} />);

    const checkingButton = screen.getByRole('button', {
      name: 'Save in NordPass',
    }) as HTMLButtonElement;
    expect(checkingButton.disabled).toBe(true);
    expect(screen.queryByRole('link', { name: 'Save in NordPass' })).toBeNull();

    resolveProbe(false);

    const link = await screen.findByRole('link', { name: 'Save in NordPass' });
    expect(link.getAttribute('href')).toContain('go.nordvpn.net/aff_c');
    expect(link.getAttribute('rel')).toBe('sponsored noopener');
    expect(screen.queryByText('Login or email')).toBeNull();
    expect(document.querySelector('form')).toBeNull();

    fireEvent.click(link);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('submits a hidden classified login form when NordPass is installed', async () => {
    mocks.detectNordPassExtension.mockResolvedValue(true);
    const onClose = vi.fn();
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <SavePasswordModal locale="en" password="G-Example-Password" open onClose={onClose} />
    );

    const cta = (await screen.findByRole('button', {
      name: 'Save in NordPass',
    })) as HTMLButtonElement;
    expect(cta.disabled).toBe(false);
    expect(screen.queryByText('Login or email')).toBeNull();
    expect(screen.queryByLabelText('Password')).toBeNull();
    expect(screen.queryByRole('link', { name: 'Save in NordPass' })).toBeNull();

    const form = hiddenSaveForm();
    expect(form.getAttribute('aria-hidden')).toBe('true');
    const username = form.querySelector('input[name="username"]') as HTMLInputElement;
    const password = form.querySelector('input[name="password"]') as HTMLInputElement;
    expect(username.value).toBe('name@example.com');
    expect(password.value).toBe('G-Example-Password');

    const submitSpy = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submitSpy);

    fireEvent.click(cta);

    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1));
    expect(mocks.prepareNordPassForm).toHaveBeenCalledWith(form);
    expect(openSpy).not.toHaveBeenCalled();
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 1200 });
  });

  it('does not submit until NordPass classification has had time to finish', async () => {
    mocks.detectNordPassExtension.mockResolvedValue(true);
    let finishPreparation: () => void = () => {};
    mocks.prepareNordPassForm.mockReturnValue(
      new Promise<void>((resolve) => {
        finishPreparation = resolve;
      })
    );

    render(
      <SavePasswordModal locale="en" password="G-Example-Password" open onClose={vi.fn()} />
    );

    await screen.findByRole('button', { name: 'Save in NordPass' });
    const form = hiddenSaveForm();
    const submitSpy = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submitSpy);

    fireEvent.click(screen.getByRole('button', { name: 'Save in NordPass' }));
    await waitFor(() => expect(mocks.prepareNordPassForm).toHaveBeenCalled());
    expect(submitSpy).not.toHaveBeenCalled();

    finishPreparation();
    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1));
  });

  it.each(['android', 'ios'] as const)(
    'launches the NordPass %s app without probing for a browser extension',
    async (platform) => {
      mocks.detectNordPassMobilePlatform.mockReturnValue(platform);
      const onClose = vi.fn();

      render(
        <SavePasswordModal locale="en" password="G-Example-Password" open onClose={onClose} />
      );

      const cta = (await screen.findByRole('button', {
        name: 'Save in NordPass',
      })) as HTMLButtonElement;
      await waitFor(() => expect(cta.disabled).toBe(false));
      expect(mocks.detectNordPassExtension).not.toHaveBeenCalled();
      expect(screen.queryByRole('link', { name: 'Save in NordPass' })).toBeNull();
      expect(document.querySelector('form')).toBeNull();

      fireEvent.click(cta);

      expect(mocks.launchNordPassMobileApp).toHaveBeenCalledTimes(1);
      const [calledPlatform, fallbackUrl] = mocks.launchNordPassMobileApp.mock.calls[0];
      expect(calledPlatform).toBe(platform);
      expect(fallbackUrl).toContain('go.nordvpn.net/aff_c');
      expect(fallbackUrl).toContain('offer_id=488');
      await waitFor(() => expect(onClose).toHaveBeenCalled());
    }
  );
});
