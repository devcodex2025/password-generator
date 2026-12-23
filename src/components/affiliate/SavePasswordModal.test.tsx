import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import SavePasswordModal from './SavePasswordModal';

const mocks = vi.hoisted(() => ({
  detectNordPassExtension: vi.fn(),
  prepareNordPassForm: vi.fn(),
}));

vi.mock('@/lib/nordpass-extension', () => ({
  detectNordPassExtension: mocks.detectNordPassExtension,
  prepareNordPassForm: mocks.prepareNordPassForm,
}));

beforeEach(() => {
  mocks.detectNordPassExtension.mockReset();
  mocks.prepareNordPassForm.mockReset();
  mocks.prepareNordPassForm.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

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
    expect(screen.queryByRole('textbox', { name: 'Login or email' })).toBeNull();

    fireEvent.click(link);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('hands the password to NordPass through a classified login form when installed', async () => {
    mocks.detectNordPassExtension.mockResolvedValue(true);
    const onClose = vi.fn();
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(
      <SavePasswordModal locale="en" password="G-Example-Password" open onClose={onClose} />
    );

    const username = await screen.findByRole('textbox', { name: 'Login or email' });
    const password = screen.getByLabelText('Password');
    expect((password as HTMLInputElement).value).toBe('G-Example-Password');

    const cta = screen.getByRole('button', { name: 'Save in NordPass' }) as HTMLButtonElement;
    expect(cta.disabled).toBe(true);
    expect(screen.queryByRole('link', { name: 'Save in NordPass' })).toBeNull();

    fireEvent.change(username, { target: { value: 'alice@example.com' } });
    expect(cta.disabled).toBe(false);

    const form = username.closest('form');
    expect(form).not.toBeNull();
    const submitSpy = vi.fn((event: Event) => event.preventDefault());
    form?.addEventListener('submit', submitSpy);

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

    const username = await screen.findByRole('textbox', { name: 'Login or email' });
    fireEvent.change(username, { target: { value: 'alice@example.com' } });

    const form = username.closest('form');
    const submitSpy = vi.fn((event: Event) => event.preventDefault());
    form?.addEventListener('submit', submitSpy);

    fireEvent.click(screen.getByRole('button', { name: 'Save in NordPass' }));
    await waitFor(() => expect(mocks.prepareNordPassForm).toHaveBeenCalled());
    expect(submitSpy).not.toHaveBeenCalled();

    finishPreparation();
    await waitFor(() => expect(submitSpy).toHaveBeenCalledTimes(1));
  });
});
