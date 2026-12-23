'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import { localeFontClass } from '@/lib/locale-font';
import { resolveAffiliateUrl } from '@/content/affiliate/links';
import { announceModalOpen, subscribeModalOpen } from '@/lib/modal-coordination';
import { detectNordPassExtension, prepareNordPassForm } from '@/lib/nordpass-extension';
import { useGeoCountry } from './useGeoCountry';

/* Copy (kept local to avoid touching the shared lang.json). */

type Copy = {
  title: string;
  body: string;
  cta: string;
  dismiss: string;
  ad: string;
  login: string;
  password: string;
  hint: string;
};

const COPY: Record<string, Copy> = {
  en: {
    title: 'Password copied. Where will you keep it?',
    body: 'A password manager stores it encrypted and fills it in next time. A text file or your browser does not.',
    cta: 'Save in NordPass',
    dismiss: 'I already have a manager',
    ad: 'Ad · affiliate link',
    login: 'Login or email',
    password: 'Password',
    hint: 'NordPass will ask you to confirm the save.',
  },
  ua: {
    title: 'Пароль скопійовано. Де ви його збережете?',
    body: 'Менеджер паролів збереже його зашифрованим і підставить наступного разу. Текстовий файл чи браузер: ні.',
    cta: 'Зберегти в NordPass',
    dismiss: 'У мене вже є менеджер',
    ad: 'Реклама · партнерське посилання',
    login: 'Логін або email',
    password: 'Пароль',
    hint: 'NordPass попросить підтвердити збереження.',
  },
  es: {
    title: 'Contraseña copiada. ¿Dónde la vas a guardar?',
    body: 'Un gestor de contraseñas la guarda cifrada y la rellena la próxima vez. Un archivo de texto o el navegador, no.',
    cta: 'Guardar en NordPass',
    dismiss: 'Ya tengo un gestor',
    ad: 'Anuncio · enlace de afiliado',
    login: 'Usuario o correo electrónico',
    password: 'Contraseña',
    hint: 'NordPass te pedirá que confirmes el guardado.',
  },
  fr: {
    title: 'Mot de passe copié. Où allez-vous le garder ?',
    body: 'Un gestionnaire le stocke chiffré et le remplit la prochaine fois. Un fichier texte ou le navigateur, non.',
    cta: 'Enregistrer dans NordPass',
    dismiss: "J'ai déjà un gestionnaire",
    ad: 'Publicité · lien affilié',
    login: 'Identifiant ou e-mail',
    password: 'Mot de passe',
    hint: "NordPass vous demandera de confirmer l'enregistrement.",
  },
  de: {
    title: 'Passwort kopiert. Wo bewahren Sie es auf?',
    body: 'Ein Passwort-Manager speichert es verschlüsselt und füllt es beim nächsten Mal aus. Eine Textdatei oder der Browser nicht.',
    cta: 'In NordPass speichern',
    dismiss: 'Ich habe schon einen Manager',
    ad: 'Anzeige · Affiliate-Link',
    login: 'Login oder E-Mail',
    password: 'Passwort',
    hint: 'NordPass bittet Sie, das Speichern zu bestätigen.',
  },
  it: {
    title: 'Password copiata. Dove la conservi?',
    body: 'Un gestore di password la salva cifrata e la compila la prossima volta. Un file di testo o il browser no.',
    cta: 'Salva in NordPass',
    dismiss: 'Ho già un gestore',
    ad: 'Annuncio · link affiliato',
    login: 'Nome utente o email',
    password: 'Password',
    hint: 'NordPass ti chiederà di confermare il salvataggio.',
  },
  pt: {
    title: 'Senha copiada. Onde vai guardá-la?',
    body: 'Um gerenciador guarda a senha criptografada e preenche na próxima vez. Um arquivo de texto ou o navegador, não.',
    cta: 'Salvar no NordPass',
    dismiss: 'Já tenho um gerenciador',
    ad: 'Anúncio · link de afiliado',
    login: 'Usuário ou e-mail',
    password: 'Senha',
    hint: 'O NordPass vai pedir para você confirmar o salvamento.',
  },
  ru: {
    title: 'Пароль скопирован. Где вы его сохраните?',
    body: 'Менеджер паролей сохранит его зашифрованным и подставит в следующий раз. Текстовый файл или браузер: нет.',
    cta: 'Сохранить в NordPass',
    dismiss: 'У меня уже есть менеджер',
    ad: 'Реклама · партнёрская ссылка',
    login: 'Логин или email',
    password: 'Пароль',
    hint: 'NordPass попросит подтвердить сохранение.',
  },
  zh: {
    title: '密码已复制。你要保存在哪里？',
    body: '密码管理器会加密保存并自动填充。文本文件或浏览器不会。',
    cta: '保存到 NordPass',
    dismiss: '我已经有管理器了',
    ad: '广告 · 联盟链接',
    login: '用户名或邮箱',
    password: '密码',
    hint: 'NordPass 会请你确认保存。',
  },
  ja: {
    title: 'パスワードをコピーしました。どこに保存しますか？',
    body: 'パスワードマネージャーなら暗号化して保存し、次回自動入力できます。テキストファイルやブラウザではできません。',
    cta: 'NordPassに保存',
    dismiss: 'すでにマネージャーを使っています',
    ad: '広告 · アフィリエイトリンク',
    login: 'ユーザー名またはメール',
    password: 'パスワード',
    hint: 'NordPassで保存を確認します。',
  },
  pl: {
    title: 'Hasło skopiowane. Gdzie je zapiszesz?',
    body: 'Menedżer haseł zapisze je zaszyfrowane i uzupełni następnym razem. Plik tekstowy czy przeglądarka: nie.',
    cta: 'Zapisz w NordPass',
    dismiss: 'Mam już menedżera',
    ad: 'Reklama · link afiliacyjny',
    login: 'Login lub e-mail',
    password: 'Hasło',
    hint: 'NordPass poprosi o potwierdzenie zapisu.',
  },
};

function copyFor(locale: string): Copy {
  return COPY[locale] ?? COPY.en;
}

/**
 * The prompt is shown on every copy action. It only appears after an explicit
 * user gesture, so it stays intentional rather than interrupting the page.
 */
export function shouldShowSavePrompt(): boolean {
  return typeof window !== 'undefined';
}

function track(event: string, locale: string) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', event, {
        event_category: 'affiliate',
        placement: 'save-modal',
        ui_language: locale,
        offer: 'nordpass',
      });
    }
    if (typeof window !== 'undefined' && typeof window.va === 'function') {
      window.va('event', { name: event, data: { placement: 'save-modal', locale } });
    }
  } catch {
    /* analytics must never break the UI */
  }
}

interface SavePasswordModalProps {
  locale: string;
  password: string;
  open: boolean;
  onClose: () => void;
}

export default function SavePasswordModal({ locale, password, open, onClose }: SavePasswordModalProps) {
  const c = copyFor(locale);
  const geo = useGeoCountry();
  const target = resolveAffiliateUrl('nordpass', { locale, placement: 'save-modal', geo });
  const [nordpass, setNordpass] = useState<'checking' | 'installed' | 'absent'>('checking');
  const [username, setUsername] = useState('');
  const [savedPassword, setSavedPassword] = useState(password);
  const [saving, setSaving] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setUsername('');
    setSavedPassword(password);
    setSaving(false);
    setNordpass('checking');
    let cancelled = false;
    detectNordPassExtension().then((installed) => {
      if (!cancelled) setNordpass(installed ? 'installed' : 'absent');
    });
    return () => {
      cancelled = true;
    };
  }, [open, password]);

  useEffect(() => {
    if (!open) return;
    track('save_modal_view', locale);

    // Only one dialog at a time: announce this one and step aside if the
    // bookmark instructions open on top of it.
    announceModalOpen('save-password');
    const unsubscribe = subscribeModalOpen((id) => {
      if (id === 'save-password') return;
      track('save_modal_dismiss', locale);
      onClose();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        track('save_modal_dismiss', locale);
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      unsubscribe();
      document.removeEventListener('keydown', onKey);
    };
  }, [open, locale, onClose]);

  if (!open) return null;

  const dismiss = () => {
    track('save_modal_dismiss', locale);
    onClose();
  };

  const useNativeSave = nordpass === 'installed' && Boolean(password);

  const handleNativeSave = async () => {
    const form = formRef.current;
    if (!form || !username.trim() || !savedPassword || saving) return;
    setSaving(true);
    await prepareNordPassForm(form);
    if (!form.isConnected) return;
    track('save_modal_cta', locale);
    // Synthetic submit reaches the extension's autosave listener without
    // letting the browser submit the password anywhere.
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    window.setTimeout(onClose, 300);
  };

  const ctaClass = cn(
    'mt-5 flex w-full cursor-pointer items-center justify-center rounded-full bg-[#05a9ff] px-6 py-3.5',
    'text-[16px] font-semibold !text-[#0a1e2a] shadow-md transition hover:bg-[#38beff]',
    'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#05a9ff]/30',
    'disabled:cursor-not-allowed disabled:opacity-60'
  );
  const inputClass =
    'w-full rounded-lg border border-[#E5F6FF] bg-white px-3 py-2.5 text-[15px] text-[#071016] outline-none transition placeholder:text-[#9ca3af] focus:border-[#05a9ff] focus:ring-2 focus:ring-[#05a9ff]/30 dark:border-[#374151] dark:bg-[#121212] dark:text-[#e0e0e0]';

  // Render in a body portal: the generator card uses a CSS filter for its
  // shadow, which otherwise makes `position: fixed` cover only that card.
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-end justify-center bg-[#071016]/45 p-3 backdrop-blur-[2px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-password-modal-title"
      onClick={dismiss}
    >
      <div
        className={cn(
          localeFontClass(locale),
          'max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#E5F6FF] bg-white p-6 shadow-2xl ring-1 ring-[#2A4E63]/5 dark:border-[#374151] dark:bg-[#1c1c1c] dark:ring-white/10'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF8FF] text-[#2A4E63] dark:bg-[#05a9ff]/15 dark:text-[#38beff]">
              <ShieldOutlinedIcon sx={{ fontSize: 24 }} aria-hidden="true" />
            </span>
            <h2
              id="save-password-modal-title"
              className="mt-1 text-[19px] font-bold leading-snug text-[#071016] dark:text-[#e0e0e0]"
            >
              {c.title}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={dismiss}
            aria-label={c.dismiss}
            className="shrink-0"
          >
            <CloseOutlinedIcon sx={{ fontSize: 20 }} aria-hidden="true" />
          </Button>
        </div>

        <p className="mt-4 text-[15px] leading-6 text-[#374151] dark:text-[#c7c7c7]">{c.body}</p>

        {nordpass === 'checking' ? (
          <button type="button" disabled className={ctaClass}>
            {c.cta}
          </button>
        ) : useNativeSave ? (
          <form ref={formRef} onSubmit={(e) => e.preventDefault()} noValidate className="mt-5 text-left">
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#374151] dark:text-[#c7c7c7]">
                {c.login}
              </span>
              <input
                name="username"
                type="text"
                autoComplete="username"
                maxLength={340}
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="name@example.com"
                className={inputClass}
              />
            </label>
            <label className="mt-3 block">
              <span className="mb-1.5 block text-[13px] font-semibold text-[#374151] dark:text-[#c7c7c7]">
                {c.password}
              </span>
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                value={savedPassword}
                onChange={(e) => setSavedPassword(e.target.value)}
                className={inputClass}
              />
            </label>
            <p className="mt-2 text-[12px] leading-5 text-[#6b7280] dark:text-[#9ca3af]">{c.hint}</p>
            <button
              type="button"
              onClick={handleNativeSave}
              disabled={!username.trim() || !savedPassword || saving}
              className={ctaClass}
            >
              {c.cta}
            </button>
          </form>
        ) : (
          <a
            href={target.href}
            target="_blank"
            rel="sponsored noopener"
            onClick={() => {
              track('save_modal_cta', locale);
              onClose();
            }}
            data-affiliate="nordpass"
            data-placement="save-modal"
            className={ctaClass}
          >
            {c.cta}
          </a>
        )}

        <Button
          variant="ghost"
          size="md"
          onClick={dismiss}
          className="mt-2 w-full"
        >
          {c.dismiss}
        </Button>

        <p className="mt-2 text-center text-[12px] italic text-[#6b7280] dark:text-[#9ca3af]">{c.ad}</p>
      </div>
    </div>,
    document.body
  );
}
